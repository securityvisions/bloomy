import { NextResponse } from "next/server";
import { tasteQuizSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = tasteQuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "پاسخ‌های آزمون ذائقه کامل نیست." }, { status: 400 });
    }

    const service = getBloomyService();
    service.submitTasteQuiz(session.tasterId, parsed.data);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
