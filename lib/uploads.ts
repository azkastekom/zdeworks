import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** Unggahan gambar promo — disimpan di samping database (volume data), bukan di folder publik. */
export const uploadDir = () => {
  const dbPath = process.env.DATABASE_PATH || "./data/zde.db";
  const base = dbPath === ":memory:" ? os.tmpdir() : path.dirname(path.resolve(dbPath));
  return path.join(base, "uploads");
};

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

const SIGNATURES: { ext: string; mime: string; test: (b: Buffer) => boolean }[] = [
  { ext: "png", mime: "image/png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: "jpg", mime: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "gif", mime: "image/gif", test: (b) => b.subarray(0, 6).toString("ascii").startsWith("GIF8") },
  { ext: "webp", mime: "image/webp", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
];

export const NAME_RE = /^[a-f0-9]{24}\.(png|jpg|gif|webp)$/;
export const mimeFor = (name: string) => SIGNATURES.find((s) => name.endsWith("." + s.ext))?.mime ?? "application/octet-stream";

/** Validasi isi file (bukan sekadar ekstensi), simpan dengan nama acak. Mengembalikan nama file. */
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Ukuran gambar maksimal 2 MB");
  const buf = Buffer.from(await file.arrayBuffer());
  const sig = SIGNATURES.find((s) => s.test(buf));
  if (!sig) throw new Error("Format gambar harus PNG, JPG, WEBP, atau GIF");
  const name = `${crypto.randomBytes(12).toString("hex")}.${sig.ext}`;
  fs.mkdirSync(uploadDir(), { recursive: true });
  fs.writeFileSync(path.join(uploadDir(), name), buf);
  return name;
}

export function removeImage(name: string | null | undefined) {
  if (!name || !NAME_RE.test(name)) return;
  try { fs.unlinkSync(path.join(uploadDir(), name)); } catch { /* sudah tidak ada */ }
}
