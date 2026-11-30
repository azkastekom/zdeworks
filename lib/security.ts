import crypto from "node:crypto";

/** Rate limiter sederhana in-memory (per proses). Untuk multi-instance, ganti dengan Redis. */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count++;
  if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  return b.count <= limit;
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

// ===== Sesi admin (cookie bertanda tangan HMAC) =====
export const ADMIN_COOKIE = "zde_admin";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const sessionSecret = () => process.env.SESSION_SECRET || "";

export function createSession() {
  const exp = Date.now() + SESSION_TTL_MS;
  const sig = crypto.createHmac("sha256", sessionSecret()).update(String(exp)).digest("base64url");
  return `${exp}.${sig}`;
}

export function verifySession(token: string | undefined) {
  if (!token || !sessionSecret()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = crypto.createHmac("sha256", sessionSecret()).update(exp).digest("base64url");
  return expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

export function checkAdminPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD || "";
  if (pw.length < 12 || !sessionSecret()) return false;
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(pw).digest();
  return crypto.timingSafeEqual(a, b);
}
