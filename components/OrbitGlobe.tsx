"use client";

import { useEffect, useRef } from "react";

type Vec = [number, number, number];

const CITIES: { name: string; lat: number; lon: number; hub?: boolean }[] = [
  { name: "Semarang", lat: -6.97, lon: 110.42, hub: true },
  { name: "Jakarta", lat: -6.2, lon: 106.82 },
  { name: "Surabaya", lat: -7.25, lon: 112.75 },
  { name: "Medan", lat: 3.59, lon: 98.67 },
  { name: "Makassar", lat: -5.14, lon: 119.42 },
  { name: "Singapura", lat: 1.35, lon: 103.82 },
  { name: "Kuala Lumpur", lat: 3.14, lon: 101.69 },
  { name: "Tokyo", lat: 35.68, lon: 139.69 },
  { name: "Sydney", lat: -33.87, lon: 151.21 },
  { name: "Jayapura", lat: -2.53, lon: 140.72 },
];

const toVec = (lat: number, lon: number): Vec => {
  const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
};

const slerp = (a: Vec, b: Vec, t: number): Vec => {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const th = Math.acos(dot);
  if (th < 1e-4) return a;
  const s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
};

/** Globe titik interaktif (canvas) — dapat diseret, mengikuti kursor, menghormati prefers-reduced-motion. */
export function OrbitGlobe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // titik permukaan (fibonacci sphere)
    const N = 1100;
    const pts: Vec[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    const cities = CITIES.map((c) => ({ ...c, v: toVec(c.lat, c.lon) }));
    const hub = cities.find((c) => c.hub)!;
    const arcs = cities.filter((c) => !c.hub).map((c, i) => ({ from: hub.v, to: c.v, offset: i * 0.37 }));

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // mulai menghadap Indonesia
    let yaw = (-110 * Math.PI) / 180;
    let tilt = 0.12;
    let targetTilt = 0.12;
    let vel = 0.0022;
    let dragging = false, lastX = 0, lastY = 0;

    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        yaw += dx * 0.006; targetTilt = Math.max(-0.6, Math.min(0.6, targetTilt + dy * 0.004));
        vel = dx * 0.0006; lastX = e.clientX; lastY = e.clientY;
      } else {
        const rect = canvas.getBoundingClientRect();
        targetTilt = 0.12 + ((e.clientY - rect.top) / rect.height - 0.5) * 0.25;
      }
    };
    const onUp = () => { dragging = false; };
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const rotate = (p: Vec): Vec => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      return [x, p[1] * ct - z * st, p[1] * st + z * ct];
    };

    let raf = 0, t0 = performance.now(), visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
    io.observe(canvas);

    const drawOrbit = (cx: number, cy: number, R: number, front: boolean, color: string, rot: number, scaleX: number, scaleY: number, width: number, phase: number) => {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
      ctx.beginPath();
      // front half = bawah elips (sin > 0)
      const start = front ? 0 : Math.PI, end = front ? Math.PI : Math.PI * 2;
      for (let a = start; a <= end + 0.001; a += 0.04) {
        const x = Math.cos(a) * R * scaleX, y = Math.sin(a) * R * scaleY;
        if (a === start) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // satelit
      const sa = phase % (Math.PI * 2);
      if ((sa < Math.PI) === front) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(Math.cos(sa) * R * scaleX, Math.sin(sa) * R * scaleY, width * 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const time = (now - t0) / 1000;
      if (!dragging && !reduce) { yaw += vel; vel += (0.0022 - vel) * 0.02; }
      tilt += (targetTilt - tilt) * 0.06;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.3;

      drawOrbit(cx, cy, R, false, "rgba(30,95,216,0.35)", -0.42, 1.45, 0.42, 3, time * 0.6);
      drawOrbit(cx, cy, R, false, "rgba(247,147,30,0.45)", -0.28, 1.6, 0.5, 4, time * 0.45 + 2);

      // halo
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
      g.addColorStop(0, "#2f74ef"); g.addColorStop(0.55, "#12398a"); g.addColorStop(1, "#061a40");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      const glow = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.25);
      glow.addColorStop(0, "rgba(47,116,239,0.35)"); glow.addColorStop(1, "rgba(47,116,239,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();

      // titik
      for (const p of pts) {
        const r = rotate(p);
        if (r[2] < 0) continue;
        const a = 0.15 + r[2] * 0.75;
        ctx.fillStyle = `rgba(219,232,253,${a})`;
        ctx.fillRect(cx + r[0] * R - 0.9, cy - r[1] * R - 0.9, 1.8, 1.8);
      }

      // busur koneksi dari Semarang
      for (const arc of arcs) {
        const prog = ((time * 0.35 + arc.offset) % 1.6) / 1.6;
        const steps = 40;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          if (t > prog * 1.3) break;
          const lift = 1 + 0.22 * Math.sin(Math.PI * t);
          const v = slerp(arc.from, arc.to, t);
          const r = rotate([v[0] * lift, v[1] * lift, v[2] * lift]);
          if (r[2] < -0.05) { started = false; continue; }
          const x = cx + r[0] * R, y = cy - r[1] * R;
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(247,147,30,0.85)"; ctx.lineWidth = 1.6; ctx.stroke();
      }

      // kota
      for (const c of cities) {
        const r = rotate(c.v);
        if (r[2] < 0) continue;
        const x = cx + r[0] * R, y = cy - r[1] * R;
        const pulse = (time * (c.hub ? 1.2 : 0.8) + c.lon) % 1;
        ctx.strokeStyle = c.hub ? `rgba(247,147,30,${1 - pulse})` : `rgba(255,255,255,${0.6 - pulse * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, (c.hub ? 5 : 3) + pulse * (c.hub ? 14 : 8), 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = c.hub ? "#f7931e" : "#ffffff";
        ctx.beginPath(); ctx.arc(x, y, c.hub ? 4.5 : 2.6, 0, Math.PI * 2); ctx.fill();
        if (c.hub && r[2] > 0.3) {
          ctx.font = "600 12px var(--font-poppins), sans-serif";
          ctx.fillStyle = "#ffffff"; ctx.fillText("Semarang", x + 10, y - 8);
        }
      }

      // kilau
      const shine = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, 0, cx - R * 0.45, cy - R * 0.5, R * 0.9);
      shine.addColorStop(0, "rgba(255,255,255,0.18)"); shine.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = shine; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      drawOrbit(cx, cy, R, true, "rgba(30,95,216,0.9)", -0.42, 1.45, 0.42, 3, time * 0.6);
      drawOrbit(cx, cy, R, true, "#f7931e", -0.28, 1.6, 0.5, 4, time * 0.45 + 2);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className={`absolute inset-0 block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing ${className}`}
      role="img"
      aria-label="Ilustrasi globe interaktif ZDE yang menghubungkan Semarang dengan kota-kota lain"
    />
  );
}
