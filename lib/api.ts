import { NextResponse } from "next/server";

/** Respons error JSON seragam: { error: { code, message } } */
export const apiError = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });
