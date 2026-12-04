import { BREW_METHOD_LABELS_FA, FLAVOR_FAMILY_LABELS_FA } from "./persian";
import type {
  Cafe,
  CafeTasteMatch,
  CoffeeLot,
  FlavorFamily,
  PalateProfile,
  PalateScale,
  Roastery,
  TasteMatch,
  TasteQuizAnswers,
} from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function classifyArchetype(answers: TasteQuizAnswers): {
  titleFa: string;
  summaryFa: string;
} {
  const hasBrightFamily =
    answers.preferredFlavorFamilies.includes("citrus") ||
    answers.preferredFlavorFamilies.includes("floral") ||
    answers.preferredFlavorFamilies.includes("berry");

  if (answers.acidityPreference >= 4 && answers.roastPreference <= 2 && hasBrightFamily) {
    return {
      titleFa: "شکارچی طعم‌های روشن",
      summaryFa: "به شفافیت دمی، اسیدیته میوه‌ای و دانه‌های شسته‌شده روشن علاقه داری.",
    };
  }

  if (
    answers.roastPreference >= 3 &&
    answers.bodyPreference >= 4 &&
    (answers.preferredFlavorFamilies.includes("chocolate") ||
      answers.preferredFlavorFamilies.includes("nutty"))
  ) {
    return {
      titleFa: "عاشق کلاسیک و مخملی",
      summaryFa: "بادی غلیظ، نت‌های شکلات و فندق و عصاره‌گیری متعادل بیشترین لذت را به تو می‌دهد.",
    };
  }

  if (answers.preferredFlavorFamilies.includes("caramel") || answers.milkHabit === "milk_forward") {
    return {
      titleFa: "متعادل‌ساز شیرین و کاراملی",
      summaryFa: "شیرینی نرم، کارامل و توازن میان بادی و عطر انتخاب اول فنجان‌های روزانه‌ات است.",
    };
  }

  return {
    titleFa: "کاوشگر کنجکاو قهوه تخصصی",
    summaryFa: "از کشف میکرولات‌های تازه در روش‌های مختلف دم‌آوری لذت می‌بری.",
  };
}

export function buildPalateProfile(answers: TasteQuizAnswers, now: Date): PalateProfile {
  const families: readonly FlavorFamily[] =
    answers.preferredFlavorFamilies.length > 0 ? answers.preferredFlavorFamilies : ["caramel"];
  const sweetness: PalateScale =
    answers.milkHabit === "milk_forward" ||
    families.includes("caramel") ||
    families.includes("berry")
      ? 5
      : 4;
  const archetype = classifyArchetype(answers);

  return {
    preferredBrewMethod: answers.preferredBrewMethod,
    acidity: answers.acidityPreference,
    sweetness,
    body: answers.bodyPreference,
    roastIntensity: answers.roastPreference,
    flavorFamilies: families,
    milkHabit: answers.milkHabit,
    archetypeTitleFa: archetype.titleFa,
    archetypeSummaryFa: archetype.summaryFa,
    updatedAtIso: now.toISOString(),
  };
}

export function axisAffinity(preferred: number, actual: number): number {
  const diff = Math.abs(preferred - actual);
  return Math.max(0, 1 - diff / 4);
}

export function flavorOverlap(
  preferred: readonly FlavorFamily[],
  actual: readonly FlavorFamily[],
): { readonly score: number; readonly matched: readonly FlavorFamily[] } {
  const matched = preferred.filter((family) => actual.includes(family));
  const denom = Math.max(1, Math.min(preferred.length, actual.length));
  return {
    score: matched.length / denom,
    matched,
  };
}

export function matchCoffeeLotsToPalate(
  profile: PalateProfile,
  coffeeLots: readonly CoffeeLot[],
  roasteries: readonly Roastery[],
): readonly TasteMatch[] {
  const roasteryById = new Map(roasteries.map((r) => [r.id, r]));

  const ranked = coffeeLots
    .map((lot): TasteMatch | null => {
      const roastery = roasteryById.get(lot.roasteryId);
      if (!roastery) return null;

      const methodScore = lot.recommendedMethods.includes(profile.preferredBrewMethod) ? 1 : 0.35;
      const flavor = flavorOverlap(profile.flavorFamilies, lot.flavorFamilies);
      const acidity = axisAffinity(profile.acidity, lot.acidityScore);
      const body = axisAffinity(profile.body, lot.bodyScore);
      const roast = axisAffinity(profile.roastIntensity, lot.roastIntensityScore);

      const weighted =
        flavor.score * 0.34 +
        acidity * 0.22 +
        roast * 0.18 +
        body * 0.14 +
        methodScore * 0.12;

      const matchPercent = Math.round(clamp(45 + weighted * 54, 48, 99));

      const matchedNotesFa = flavor.matched
        .slice(0, 2)
        .map((f) => FLAVOR_FAMILY_LABELS_FA[f])
        .join(" و ");
      const methodLabelFa = BREW_METHOD_LABELS_FA[profile.preferredBrewMethod];
      const rationaleFa = matchedNotesFa
        ? `هماهنگ با علاقه تو به نت‌های ${matchedNotesFa} و دم‌آوری ${methodLabelFa}.`
        : `توازن اسیدیته و رُست این دانه برای ${methodLabelFa} با ذائقه‌ات نزدیک است.`;

      return {
        coffeeLot: lot,
        roastery,
        matchPercent,
        rationaleFa,
      };
    })
    .filter((entry): entry is TasteMatch => entry !== null);

  return ranked.sort((a, b) => b.matchPercent - a.matchPercent);
}

export function matchCafesToPalate(
  profile: PalateProfile,
  cafes: readonly Cafe[],
): readonly CafeTasteMatch[] {
  return cafes
    .map((cafe): CafeTasteMatch => {
      const methodMatch = cafe.brewMethods.includes(profile.preferredBrewMethod) ? 1 : 0.35;
      const flavor = flavorOverlap(profile.flavorFamilies, cafe.flavorFamilies);
      const weighted = flavor.score * 0.6 + methodMatch * 0.4;
      const matchPercent = Math.round(clamp(55 + weighted * 43, 55, 98));
      const methodLabelFa = BREW_METHOD_LABELS_FA[profile.preferredBrewMethod];
      const rationaleFa = cafe.brewMethods.includes(profile.preferredBrewMethod)
        ? `تخصص در ${methodLabelFa} و سرو منوی هماهنگ با ذائقه تو (${cafe.signatureDrinkFa}).`
        : `فضای کافه و نت‌های منو با سلیقه قهوه‌ات هم‌خوان است.`;

      return {
        cafe,
        matchPercent,
        rationaleFa,
      };
    })
    .sort((a, b) => b.matchPercent - a.matchPercent);
}
