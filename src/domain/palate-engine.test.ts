import { describe, expect, it } from "vitest";
import { buildPalateProfile, matchCafesToPalate, matchCoffeeLotsToPalate } from "./palate-engine";
import { SEED_CAFES, SEED_COFFEE_LOTS, SEED_ROASTERIES } from "../storage/seed";

describe("PalateEngine", () => {
  it("calibrates a bright floral/citrus V60 palate and ranks Ethiopia Guji at the top", () => {
    const profile = buildPalateProfile(
      {
        preferredBrewMethod: "v60",
        acidityPreference: 5,
        bodyPreference: 2,
        roastPreference: 1,
        preferredFlavorFamilies: ["citrus", "floral"],
        milkHabit: "black",
      },
      new Date("2026-12-04T09:00:00.000Z"),
    );

    expect(profile.archetypeTitleFa).toBe("شکارچی طعم‌های روشن");
    expect(profile.acidity).toBe(5);
    expect(profile.roastIntensity).toBe(1);

    const matches = matchCoffeeLotsToPalate(profile, SEED_COFFEE_LOTS, SEED_ROASTERIES);
    expect(matches[0]?.coffeeLot.id).toBe("lot-ethiopia-guji");
    expect(matches[0]?.matchPercent).toBeGreaterThanOrEqual(92);
    expect(matches[matches.length - 1]?.coffeeLot.id).toBe("lot-brazil-mogiana");
    expect(matches[0]!.matchPercent).toBeGreaterThan(matches[matches.length - 1]!.matchPercent + 20);
  });

  it("calibrates a chocolate/nutty espresso palate and ranks Brazil Mogiana first", () => {
    const profile = buildPalateProfile(
      {
        preferredBrewMethod: "espresso",
        acidityPreference: 2,
        bodyPreference: 5,
        roastPreference: 4,
        preferredFlavorFamilies: ["chocolate", "nutty"],
        milkHabit: "milk_forward",
      },
      new Date("2026-12-04T09:00:00.000Z"),
    );

    expect(profile.archetypeTitleFa).toBe("عاشق کلاسیک و مخملی");

    const matches = matchCoffeeLotsToPalate(profile, SEED_COFFEE_LOTS, SEED_ROASTERIES);
    expect(matches[0]?.coffeeLot.id).toBe("lot-brazil-mogiana");
    expect(matches[0]?.matchPercent).toBeGreaterThanOrEqual(90);

    const cafeMatches = matchCafesToPalate(profile, SEED_CAFES);
    expect(cafeMatches[0]?.cafe.id).toBe("cafe-mina-espresso");
    expect(cafeMatches[0]?.matchPercent).toBeGreaterThanOrEqual(85);
  });
});
