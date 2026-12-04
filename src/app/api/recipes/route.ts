import { brewRecipeSchema, brewRecipeUpdateSchema } from "@/server/api-schemas";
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
      brewRecipeSchema,
      "اطلاعات رسپی دم‌آوری ناقص است.",
    );
    if (!parsed.ok) return parsed.response;

    const service = getBloomyService();
    service.saveBrewRecipe(session.tasterId, parsed.data);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session, 201);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await resolveTasterSession();
    const parsed = await parseValidatedBody(
      request,
      brewRecipeUpdateSchema,
      "اطلاعات ویرایش رسپی ناقص است.",
    );
    if (!parsed.ok) return parsed.response;

    const { recipeId, ...recipeInput } = parsed.data;
    const service = getBloomyService();
    service.updateBrewRecipe(session.tasterId, recipeId, recipeInput);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
