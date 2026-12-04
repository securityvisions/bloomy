import { NextResponse } from "next/server";
import { b2bActionSchema } from "@/server/api-schemas";
import { getBloomyService } from "@/server/runtime";
import { jsonErrorResponse, jsonWithSession, resolveTasterSession } from "@/server/session";

export async function POST(request: Request) {
  try {
    const session = await resolveTasterSession();
    const body = await request.json();
    const parsed = b2bActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "اطلاعات حالت پیشرفته معتبر نیست." }, { status: 400 });
    }

    const service = getBloomyService();
    if (parsed.data.action === "roast_proposal") {
      service.submitRoastProfileProposal(session.tasterId, {
        roasteryId: parsed.data.roasteryId,
        coffeeNameFa: parsed.data.coffeeNameFa,
        targetDropTempC: parsed.data.targetDropTempC,
        developmentPercent: parsed.data.developmentPercent,
        points: parsed.data.points,
        notesFa: parsed.data.notesFa,
      });
    } else if (parsed.data.action === "create_restock") {
      service.createRestockOrder(session.tasterId, {
        buyerNameFa: parsed.data.buyerNameFa,
        lotTitleFa: parsed.data.lotTitleFa,
        lotKind: parsed.data.lotKind,
        quantityKg: parsed.data.quantityKg,
        requestedDateFa: parsed.data.requestedDateFa,
      });
    } else {
      service.updateRestockOrderStatus(session.tasterId, parsed.data.orderId, parsed.data.status);
    }

    return jsonWithSession(service.getBootstrapSnapshot(session.tasterId), session, 201);
  } catch (error) {
    return jsonErrorResponse(error);
  }
}
