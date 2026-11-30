import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { getServices } from "@/lib/catalog";

export const GET = () =>
  NextResponse.json({
    data: getServices().map(({ slug, name, type, estimate, packages, contactOnly }) => ({ slug, name, type, estimate, packages, contactOnly: !!contactOnly })),
  });
