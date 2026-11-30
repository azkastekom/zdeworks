import fs from "node:fs";
import path from "node:path";
import { NAME_RE, mimeFor, uploadDir } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!NAME_RE.test(name)) return new Response("Not found", { status: 404 });
  try {
    const buf = fs.readFileSync(path.join(uploadDir(), name));
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": mimeFor(name),
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Security-Policy": "default-src 'none'",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
