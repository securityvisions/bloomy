import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { BloomyDomainError } from "../service/bloomy-service";

export const TASTER_COOKIE_NAME = "bloomy_taster_id";

const COOKIE_SECRET =
  process.env.BLOOMY_SESSION_SECRET ?? "bloomy-local-dev-session-hmac-secret-v1";

function computeSignature(tasterId: string): string {
  return crypto.createHmac("sha256", COOKIE_SECRET).update(tasterId).digest("base64url");
}

export function signTasterCookie(tasterId: string): string {
  return `${tasterId}.${computeSignature(tasterId)}`;
}

export function verifyTasterCookie(rawValue: string | undefined): string | null {
  if (!rawValue) return null;
  const dotIdx = rawValue.indexOf(".");
  if (dotIdx <= 0) return null;
  const tasterId = rawValue.slice(0, dotIdx);
  const sig = rawValue.slice(dotIdx + 1);
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(tasterId)) return null;
  const expected = computeSignature(tasterId);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length) return null;
  return crypto.timingSafeEqual(sigBuf, expectedBuf) ? tasterId : null;
}

export async function resolveTasterSession(): Promise<{
  readonly tasterId: string;
  readonly isNew: boolean;
}> {
  const cookieStore = await cookies();
  const verified = verifyTasterCookie(cookieStore.get(TASTER_COOKIE_NAME)?.value);
  if (verified) {
    return { tasterId: verified, isNew: false };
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
    res.cookies.set(TASTER_COOKIE_NAME, signTasterCookie(session.tasterId), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

export async function parseValidatedBody<T>(
  request: Request,
  schema: ZodType<T>,
  errorMessageFa: string,
): Promise<{ readonly ok: true; readonly data: T } | { readonly ok: false; readonly response: NextResponse }> {
  try {
    const raw: unknown = await request.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return {
        ok: false,
        response: NextResponse.json({ error: errorMessageFa }, { status: 400 }),
      };
    }
    return { ok: true, data: parsed.data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "بدنه JSON درخواست نامعتبر است." }, { status: 400 }),
    };
  }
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
