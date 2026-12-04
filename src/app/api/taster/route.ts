import { NextResponse } from "next/server";
import { tasterPatchSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function PATCH(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = tasterPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "ورودی تنظیمات نامعتبر است." }, { status: 400 });
    }

    const service = getBloomyService();
    if (parsed.data.onboardingCompleted) {
      service.completeOnboarding(session.tasterId);
    }
    if (parsed.data.advancedModeEnabled !== undefined) {
      service.setAdvancedMode(session.tasterId, parsed.data.advancedModeEnabled);
    }
    service.updateTasterSettings(session.tasterId, {
      displayName: parsed.data.displayName,
      caffeineHalfLifeHours: parsed.data.caffeineHalfLifeHours,
      bedtimeHour: parsed.data.bedtimeHour,
      sleepThresholdMg: parsed.data.sleepThresholdMg,
    });

    const snapshot = service.getBootstrapSnapshot(session.tasterId);
    return jsonWithSession(snapshot, session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
