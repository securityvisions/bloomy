import { NextResponse } from "next/server";
import { quickReviewSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = quickReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "فرم ارزیابی معتبر نیست." }, { status: 400 });
    }

    const service = getBloomyService();
    service.submitQuickReview(session.tasterId, parsed.data);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session, 201);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
