import { describe, expect, it } from "vitest";
import { BloomyDomainError } from "../service/bloomy-service";
import {
  b2bActionSchema,
  brewRecipeSchema,
  brewRecipeUpdateSchema,
  drinkLogSchema,
  loyaltyActionSchema,
  quickReviewSchema,
  stampToggleSchema,
  tasterPatchSchema,
  tasteQuizSchema,
} from "./api-schemas";
import {
  jsonErrorResponse,
  parseValidatedBody,
  signTasterCookie,
  verifyTasterCookie,
} from "./session";

describe("API Boundary Seam (Signed Cookies, Zod Schemas & Error Envelopes)", () => {
  it("signs and verifies bloomy_taster_id cookies while rejecting forged or unsigned values", () => {
    const signed = signTasterCookie("tst_abc123456789");
    expect(verifyTasterCookie(signed)).toBe("tst_abc123456789");

    // Unsigned raw ID must be rejected
    expect(verifyTasterCookie("tst_abc123456789")).toBeNull();
    // Tampered payload with original signature must be rejected
    const forged = `tst_other9999999.${signed.split(".")[1]}`;
    expect(verifyTasterCookie(forged)).toBeNull();
    expect(verifyTasterCookie(undefined)).toBeNull();
  });

  it("returns structured Persian 400 error envelopes on invalid JSON or Zod failures", async () => {
    const badJsonReq = new Request("http://localhost/api/quiz", {
      method: "POST",
      body: "{broken-json",
    });
    const badJsonResult = await parseValidatedBody(badJsonReq, tasteQuizSchema, "نامعتبر");
    expect(badJsonResult.ok).toBe(false);
    if (!badJsonResult.ok) {
      expect(badJsonResult.response.status).toBe(400);
      const body = (await badJsonResult.response.json()) as { error: string };
      expect(body.error).toContain("JSON");
    }

    const badPayloadReq = new Request("http://localhost/api/quiz", {
      method: "POST",
      body: JSON.stringify({ preferredBrewMethod: "v60", acidityPreference: 9 }),
    });
    const badSchemaResult = await parseValidatedBody(
      badPayloadReq,
      tasteQuizSchema,
      "پاسخ‌های آزمون ذائقه کامل نیست.",
    );
    expect(badSchemaResult.ok).toBe(false);
    if (!badSchemaResult.ok) {
      expect(badSchemaResult.response.status).toBe(400);
      const body = (await badSchemaResult.response.json()) as { error: string };
      expect(body.error).toBe("پاسخ‌های آزمون ذائقه کامل نیست.");
    }
  });

  it("maps BloomyDomainError status codes cleanly and hides raw internal errors", async () => {
    const domainRes = jsonErrorResponse(new BloomyDomainError("حالت پیشرفته فعال نیست", 403));
    expect(domainRes.status).toBe(403);
    expect(((await domainRes.json()) as { error: string }).error).toBe("حالت پیشرفته فعال نیست");

    const unknownRes = jsonErrorResponse(new Error("SQLITE_BUSY internal"));
    expect(unknownRes.status).toBe(500);
    const body = (await unknownRes.json()) as { error: string };
    expect(body.error).not.toContain("SQLITE_BUSY");
  });

  it("validates all API schemas cleanly", () => {
    expect(
      tasterPatchSchema.safeParse({ onboardingCompleted: true, bedtimeHour: 1 }).success,
    ).toBe(true);
    expect(
      drinkLogSchema.safeParse({ drinkKind: "v60", caffeineMg: 115 }).success,
    ).toBe(true);
    expect(
      stampToggleSchema.safeParse({ targetKind: "coffee_lot", targetId: "lot-1" }).success,
    ).toBe(true);
    expect(
      quickReviewSchema.safeParse({
        targetKind: "cafe",
        targetId: "cafe-1",
        sentiment: "positive",
      }).success,
    ).toBe(true);
    expect(
      loyaltyActionSchema.safeParse({
        action: "stamp",
        cafeId: "cafe-1",
        source: "story_share",
      }).success,
    ).toBe(true);
    expect(
      brewRecipeUpdateSchema.safeParse({
        recipeId: "rcp_1",
        titleFa: "دمی من",
        brewMethod: "v60",
        doseGrams: 15,
        waterGrams: 250,
        grindSizeFa: "متوسط",
        waterTempCelsius: 93,
        steps: [{ startSecond: 0, endSecond: 40, waterGrams: 45, labelFa: "بلوم" }],
      }).success,
    ).toBe(true);
    expect(
      brewRecipeSchema.safeParse({
        titleFa: "دمی من",
        brewMethod: "v60",
        doseGrams: -5,
        waterGrams: 250,
        grindSizeFa: "متوسط",
        waterTempCelsius: 93,
        steps: [{ startSecond: 0, endSecond: 40, waterGrams: 45, labelFa: "بلوم" }],
      }).success,
    ).toBe(false);
    expect(
      b2bActionSchema.safeParse({
        action: "update_restock_status",
        orderId: "ord_1",
        status: "shipped",
      }).success,
    ).toBe(true);
  });
});
