import { NextResponse } from "next/server";
import { stampToggleSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = stampToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "درخواست تمبر نامعتبر است." }, { status: 400 });
    }

    const service = getBloomyService();
    const toggle = service.toggleStamp(
      session.tasterId,
      parsed.data.targetKind,
      parsed.data.targetId,
    );
    return jsonWithSession(
      {
        stamped: toggle.stamped,
        snapshot: service.getBootstrapSnapshot(session.tasterId),
      },
      session,
    );
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
