import { z } from "zod";
import { drinkLogSchema } from "@/server/api-schemas";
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
      drinkLogSchema,
      "اطلاعات نوشیدنی نامعتبر است.",
    );
    if (!parsed.ok) return parsed.response;

    const service = getBloomyService();
    service.logDrink(session.tasterId, parsed.data);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session, 201);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await resolveTasterSession();
    const parsed = await parseValidatedBody(
      request,
      z.object({ logId: z.string().min(1) }),
      "شناسه نوشیدنی مشخص نشده است.",
    );
    if (!parsed.ok) return parsed.response;

    const service = getBloomyService();
    service.removeDrinkLog(session.tasterId, parsed.data.logId);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
