import { describe, expect, it } from "vitest";
import {
  b2bActionSchema,
  brewRecipeSchema,
  loyaltyActionSchema,
  tasteQuizSchema,
} from "./api-schemas";

describe("API Zod Boundary Schemas", () => {
  it("validates a well-formed TasteQuiz payload and rejects out-of-range acidity", () => {
    const valid = tasteQuizSchema.safeParse({
      preferredBrewMethod: "v60",
      acidityPreference: 5,
      bodyPreference: 2,
      roastPreference: 1,
      preferredFlavorFamilies: ["citrus", "floral"],
      milkHabit: "black",
    });
    expect(valid.success).toBe(true);

    const invalid = tasteQuizSchema.safeParse({
      preferredBrewMethod: "v60",
      acidityPreference: 9,
      bodyPreference: 2,
      roastPreference: 1,
      preferredFlavorFamilies: [],
      milkHabit: "black",
    });
    expect(invalid.success).toBe(false);
  });

  it("enforces discriminated loyalty and B2B actions cleanly", () => {
    expect(
      loyaltyActionSchema.safeParse({
        action: "redeem",
        cafeId: "cafe-laleh-roastbar",
        threshold: 5,
      }).success,
    ).toBe(true);

    expect(
      loyaltyActionSchema.safeParse({
        action: "redeem",
        cafeId: "cafe-laleh-roastbar",
        threshold: 7,
      }).success,
    ).toBe(false);

    expect(
      brewRecipeSchema.safeParse({
        titleFa: "رسپی V60",
        brewMethod: "v60",
        doseGrams: 15,
        waterGrams: 250,
        grindSizeFa: "متوسط",
        waterTempCelsius: 93,
        steps: [{ startSecond: 0, endSecond: 40, waterGrams: 45, labelFa: "بلوم" }],
      }).success,
    ).toBe(true);

    expect(
      b2bActionSchema.safeParse({
        action: "update_restock_status",
        orderId: "ord_123",
        status: "shipped",
      }).success,
    ).toBe(true);
  });
});
