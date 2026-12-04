import { loyaltyActionSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import {
  jsonErrorResponse,
  jsonWithSession,
  parseValidatedBody,
  resolveTasterSession,
} from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const parsed = await parseValidatedBody(
      request,
      loyaltyActionSchema,
      "درخواست کارت مهر معتبر نیست.",
    );
    if (!parsed.ok) return parsed.response;

    const service = getBloomyService();
    let newlyUnlocked: readonly (3 | 5 | 10)[] = [];
    if (parsed.data.action === "stamp") {
      const outcome = service.awardLoyaltyStamp(
        session.tasterId,
        parsed.data.cafeId,
        parsed.data.source,
        parsed.data.codeInput,
      );
      newlyUnlocked = outcome.newlyUnlocked;
    } else {
      service.redeemLoyaltyReward(session.tasterId, parsed.data.cafeId, parsed.data.threshold);
    }

    return jsonWithSession(
      {
        newlyUnlocked,
        snapshot: service.getBootstrapSnapshot(session.tasterId),
      },
      session,
    );
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
