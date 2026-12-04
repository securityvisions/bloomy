import { NextResponse } from "next/server";
import { z } from "zod";
import { drinkLogSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = drinkLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "اطلاعات نوشیدنی نامعتبر است." }, { status: 400 });
    }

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
    const body = await request.json();
    const parsed = z.object({ logId: z.string().min(1) }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "شناسه نوشیدنی مشخص نشده است." }, { status: 400 });
    }

    const service = getBloomyService();
    service.removeDrinkLog(session.tasterId, parsed.data.logId);
    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
