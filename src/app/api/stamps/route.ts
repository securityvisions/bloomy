import { stampToggleSchema } from "@/server/api-schemas";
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
      stampToggleSchema,
      "درخواست تمبر نامعتبر است.",
    );
    if (!parsed.ok) return parsed.response;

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
