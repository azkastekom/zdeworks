import { NextResponse } from "next/server";
import { services } from "@/lib/services";

export const GET = () =>
  NextResponse.json({
    data: services.map(({ slug, name, type, estimate, packages, contactOnly }) => ({ slug, name, type, estimate, packages, contactOnly: !!contactOnly })),
  });
