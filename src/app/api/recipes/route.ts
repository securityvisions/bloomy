import { NextResponse } from "next/server";
import { brewRecipeSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = brewRecipeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "اطلاعات رسپی دم‌آوری ناقص است." }, { status: 400 });
    }

    const service = getBloomyService();
    service.saveBrewRecipe(session.tasterId, parsed.data);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session, 201);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
