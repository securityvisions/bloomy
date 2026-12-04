import { describe, expect, it } from "vitest";
import {
  computeBrewMetrics,
  formatRecipeShareTextFa,
  validateBrewRecipeInput,
} from "./brew-recipe-engine";

describe("BrewRecipeEngine", () => {
  it("computes brew ratio and total duration from timed pour steps", () => {
    const metrics = computeBrewMetrics({
      doseGrams: 15,
      waterGrams: 255,
      steps: [
        { startSecond: 0, endSecond: 45, waterGrams: 45, labelFa: "بلوم" },
        { startSecond: 45, endSecond: 150, waterGrams: 210, labelFa: "ریزش اصلی" },
      ],
    });

    expect(metrics.ratioLabel).toBe("1:17.0");
    expect(metrics.totalSeconds).toBe(150);
  });

  it("rejects overlapping pour steps and formats a clean Persian share summary", () => {
    const invalid = validateBrewRecipeInput({
      titleFa: "رسپی تست",
      brewMethod: "v60",
      doseGrams: 15,
      waterGrams: 250,
      grindSizeFa: "متوسط",
      waterTempCelsius: 93,
      steps: [
        { startSecond: 0, endSecond: 60, waterGrams: 100, labelFa: "مرحله ۱" },
        { startSecond: 50, endSecond: 120, waterGrams: 150, labelFa: "مرحله ۲" },
      ],
    });
    expect(invalid.ok).toBe(false);

    const text = formatRecipeShareTextFa({
      id: "r1",
      tasterId: null,
      titleFa: "دمی V60 شفاف",
      brewMethod: "v60",
      doseGrams: 15,
      waterGrams: 250,
      grindSizeFa: "متوسط",
      waterTempCelsius: 93,
      steps: [{ startSecond: 0, endSecond: 40, waterGrams: 45, labelFa: "بلوم" }],
      createdAtIso: "2026-12-04T09:00:00.000Z",
    });
    expect(text).toContain("دمی V60 شفاف");
    expect(text).toContain("۱۵");
    expect(text).toContain("۲۵۰");
  });
});
