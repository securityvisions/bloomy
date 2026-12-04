import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await resolveTasterSession();
    const snapshot = getBloomyService().getBootstrapSnapshot(session.tasterId);
    return jsonWithSession(snapshot, session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
