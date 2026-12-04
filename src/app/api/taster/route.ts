import { tasterPatchSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import {
  jsonErrorResponse,
  jsonWithSession,
  parseValidatedBody,
  resolveTasterSession,
} from "@/server/session";

export async function PATCH(request: Request) {
  try {
    const session = await resolveTasterSession();
    const parsed = await parseValidatedBody(
      request,
      tasterPatchSchema,
      "ورودی تنظیمات نامعتبر است.",
    );
    if (!parsed.ok) return parsed.response;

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

    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
