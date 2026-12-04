import { describe, expect, it } from "vitest";
import {
  buildStoryArtifactPayload,
  computeBloomyBlendPercent,
  deriveDynamicStoryPalette,
} from "./story-artifact-engine";
import { SEED_CAFES, SEED_COFFEE_LOTS, SEED_ROASTERIES } from "../storage/seed";
import type { PalateProfile } from "./types";

describe("StoryArtifactEngine", () => {
  it("derives distinct dynamic palettes for fruity vs chocolatey coffee lots", () => {
    const fruityPalette = deriveDynamicStoryPalette(["citrus", "floral"]);
    const chocolatePalette = deriveDynamicStoryPalette(["chocolate", "nutty"]);

    expect(fruityPalette.accentRed).toBe("#E61919");
    expect(fruityPalette.primaryBg).not.toBe(chocolatePalette.primaryBg);
    expect(chocolatePalette.moodLabelFa).toContain("اسپرسو");
  });

  it("computes high Bloomy Blend compatibility for aligned palates and lower for opposite palates", () => {
    const bright: PalateProfile = {
      preferredBrewMethod: "v60",
      acidity: 5,
      sweetness: 4,
      body: 2,
      roastIntensity: 1,
      flavorFamilies: ["citrus", "floral"],
      milkHabit: "black",
      archetypeTitleFa: "شکارچی طعم‌های روشن",
      archetypeSummaryFa: "",
      updatedAtIso: "2026-12-04T09:00:00.000Z",
    };

    const similar: PalateProfile = {
      ...bright,
      acidity: 4,
      flavorFamilies: ["citrus", "berry"],
    };

    const dark: PalateProfile = {
      preferredBrewMethod: "espresso",
      acidity: 1,
      sweetness: 3,
      body: 5,
      roastIntensity: 5,
      flavorFamilies: ["chocolate", "nutty"],
      milkHabit: "milk_forward",
      archetypeTitleFa: "عاشق کلاسیک و مخملی",
      archetypeSummaryFa: "",
      updatedAtIso: "2026-12-04T09:00:00.000Z",
    };

    expect(computeBloomyBlendPercent(bright, similar)).toBeGreaterThanOrEqual(85);
    expect(computeBloomyBlendPercent(bright, dark)).toBeLessThanOrEqual(55);
  });

  it("builds rarity identity copy for a Museum Stamp story artifact", () => {
    const lot = SEED_COFFEE_LOTS[0]!;
    const roastery = SEED_ROASTERIES[0]!;
    const cafe = SEED_CAFES[0]!;
    const payload = buildStoryArtifactPayload({
      templateId: "museum_stamp",
      transparentSticker: false,
      coffeeLot: lot,
      roastery,
      cafe,
      matchPercent: 96,
      monthlyCupCount: 18,
      monthlyStreakDays: 12,
      now: new Date("2026-12-04T10:00:00.000Z"),
    });

    expect(payload.rarityLineFa).toContain("۴٪");
    expect(payload.coffeeNameFa).toBe(lot.nameFa);
    expect(payload.matchPercent).toBe(96);
  });
});
