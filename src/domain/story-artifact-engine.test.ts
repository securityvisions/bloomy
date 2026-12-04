import { describe, expect, it } from "vitest";
import {
  buildStoryArtifactPayload,
  computeBloomyBlendPercent,
  computeMonthlyDrinkStats,
  deriveDynamicStoryPalette,
} from "./story-artifact-engine";
import { SEED_CAFES, SEED_COFFEE_LOTS, SEED_ROASTERIES } from "../storage/seed";
import type { DrinkLog, PalateProfile } from "./types";

describe("StoryArtifactEngine", () => {
  it("derives distinct dynamic palettes for fruity, cold-citrus, and chocolate coffee lots", () => {
    const fruityPalette = deriveDynamicStoryPalette(["citrus", "floral"]);
    const coldCitrusPalette = deriveDynamicStoryPalette(["citrus", "berry"]);
    const chocolatePalette = deriveDynamicStoryPalette(["chocolate", "nutty"]);

    expect(fruityPalette.accentRed).toBe("#E61919");
    expect(coldCitrusPalette.primaryBg).toBe("#151D26");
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

  it("computes accurate monthly cup counts and consecutive streaks from drink history", () => {
    const now = new Date("2026-12-04T10:00:00.000Z");
    const logs: DrinkLog[] = [
      { id: "1", tasterId: "t1", drinkKind: "v60", labelFa: "V60", caffeineMg: 115, consumedAtIso: "2026-12-04T08:00:00.000Z" },
      { id: "2", tasterId: "t1", drinkKind: "espresso", labelFa: "اسپرسو", caffeineMg: 126, consumedAtIso: "2026-12-03T09:00:00.000Z" },
      { id: "3", tasterId: "t1", drinkKind: "latte", labelFa: "لاته", caffeineMg: 75, consumedAtIso: "2026-11-30T09:00:00.000Z" },
    ];
    const stats = computeMonthlyDrinkStats(logs, now);
    expect(stats.monthlyCupCount).toBe(2);
    expect(stats.consecutiveStreakDays).toBe(2);
  });

  it("builds rarity identity copy for a Museum Stamp story artifact", () => {
    const lot = SEED_COFFEE_LOTS[0]!;
    const roastery = SEED_ROASTERIES[0]!;
    const cafe = SEED_CAFES[0]!;
    const payload = buildStoryArtifactPayload({
      artifactKind: "museum_stamp",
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
