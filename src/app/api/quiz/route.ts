import { tasteQuizSchema } from "@/server/api-schemas";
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
      tasteQuizSchema,
      "پاسخ‌های آزمون ذائقه کامل نیست.",
    );
    if (!parsed.ok) return parsed.response;

    const service = getBloomyService();
    service.submitTasteQuiz(session.tasterId, parsed.data);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
