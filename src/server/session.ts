import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BloomyDomainError } from "../service/bloomy-service";

export const TASTER_COOKIE_NAME = "bloomy_taster_id";

export async function resolveTasterSession(): Promise<{
  readonly tasterId: string;
  readonly isNew: boolean;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(TASTER_COOKIE_NAME)?.value;
  if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
    return { tasterId: existing, isNew: false };
  }
  return { tasterId: `tst_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`, isNew: true };
}

export function jsonWithSession<T>(
  payload: T,
  session: { readonly tasterId: string; readonly isNew: boolean },
  status = 200,
): NextResponse {
  const res = NextResponse.json(payload, { status });
  if (session.isNew) {
    res.cookies.set(TASTER_COOKIE_NAME, session.tasterId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

export function jsonErrorResponse(error: unknown): NextResponse {
  if (error instanceof BloomyDomainError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }
  return NextResponse.json(
    { error: "خطای غیرمنتظره در پردازش درخواست رخ داد." },
    { status: 500 },
  );
}
