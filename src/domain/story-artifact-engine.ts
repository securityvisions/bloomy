import { axisAffinity, flavorOverlap } from "./palate-engine";
import { BREW_METHOD_LABELS_FA, toPersianDigits } from "./persian";
import type {
  Cafe,
  CoffeeLot,
  DrinkLog,
  FlavorFamily,
  PalateProfile,
  Roastery,
  StoryArtifactKind,
  StoryArtifactPayload,
  StoryDynamicPalette,
} from "./types";

const BRIGHT_CLUSTER: readonly FlavorFamily[] = ["citrus", "berry", "floral"];

export function formatPersianCalendarDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return `${toPersianDigits(date.getUTCDate())} آذر ۱۴۰۵`;
  }
}

export function computeMonthlyDrinkStats(
  drinkLogs: readonly DrinkLog[],
  now: Date,
): { readonly monthlyCupCount: number; readonly consecutiveStreakDays: number } {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  const monthlyLogs = drinkLogs.filter((log) => {
    const d = new Date(log.consumedAtIso);
    return !Number.isNaN(d.getTime()) && d.getUTCFullYear() === year && d.getUTCMonth() === month;
  });

  const dayKeys = new Set(
    drinkLogs
      .map((log) => {
        const d = new Date(log.consumedAtIso);
        if (Number.isNaN(d.getTime())) return null;
        return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
      })
      .filter((k): k is string => k !== null),
  );

  let consecutiveStreakDays = 0;
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  while (dayKeys.has(`${cursor.getUTCFullYear()}-${cursor.getUTCMonth()}-${cursor.getUTCDate()}`)) {
    consecutiveStreakDays += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return {
    monthlyCupCount: monthlyLogs.length,
    consecutiveStreakDays,
  };
}

export function deriveDynamicStoryPalette(
  flavorFamilies: readonly FlavorFamily[],
): StoryDynamicPalette {
  const isColdCitrus =
    flavorFamilies.includes("citrus") &&
    !flavorFamilies.includes("chocolate") &&
    !flavorFamilies.includes("floral");
  const hasFruity =
    flavorFamilies.includes("citrus") ||
    flavorFamilies.includes("berry") ||
    flavorFamilies.includes("floral");
  const hasChocolate =
    flavorFamilies.includes("chocolate") ||
    flavorFamilies.includes("nutty") ||
    flavorFamilies.includes("caramel");

  if (isColdCitrus) {
    return {
      primaryBg: "#151D26",
      surfacePaper: "#F6F3EC",
      ink: "#171615",
      mutedInk: "#6F6962",
      accentRed: "#E61919",
      moodLabelFa: "تم مرکباتی و نیلی خنک",
    };
  }

  if (hasFruity && !hasChocolate) {
    return {
      primaryBg: "#181211",
      surfacePaper: "#F6F3EC",
      ink: "#171615",
      mutedInk: "#6F6962",
      accentRed: "#E61919",
      moodLabelFa: "تم روشن و میوه‌ای",
    };
  }

  if (hasChocolate && !hasFruity) {
    return {
      primaryBg: "#1D1612",
      surfacePaper: "#EDE8DD",
      ink: "#171615",
      mutedInk: "#6F6962",
      accentRed: "#E61919",
      moodLabelFa: "تم اسپرسو و کهربایی",
    };
  }

  return {
    primaryBg: "#151413",
    surfacePaper: "#F6F3EC",
    ink: "#171615",
    mutedInk: "#6F6962",
    accentRed: "#E61919",
    moodLabelFa: "تم گالری متعادل",
  };
}

export function computeBloomyBlendPercent(
  first: PalateProfile,
  second: PalateProfile,
): number {
  const aciditySim = axisAffinity(first.acidity, second.acidity);
  const bodySim = axisAffinity(first.body, second.body);
  const roastSim = axisAffinity(first.roastIntensity, second.roastIntensity);
  const methodSim = first.preferredBrewMethod === second.preferredBrewMethod ? 1 : 0.45;
  const overlap = flavorOverlap(first.flavorFamilies, second.flavorFamilies);
  const firstBright = first.flavorFamilies.some((f) => BRIGHT_CLUSTER.includes(f));
  const secondBright = second.flavorFamilies.some((f) => BRIGHT_CLUSTER.includes(f));
  const clusterBonus = firstBright === secondBright ? 0.25 : 0;
  const familySim = Math.min(1, overlap.score + clusterBonus);

  const weighted =
    familySim * 0.34 + aciditySim * 0.22 + roastSim * 0.2 + bodySim * 0.14 + methodSim * 0.1;

  return Math.round(Math.max(38, Math.min(99, 34 + weighted * 65)));
}

export interface BuildStoryInput {
  readonly artifactKind: StoryArtifactKind;
  readonly transparentSticker: boolean;
  readonly coffeeLot: CoffeeLot;
  readonly roastery: Roastery;
  readonly cafe?: Cafe;
  readonly matchPercent: number;
  readonly palateProfile?: PalateProfile | null;
  readonly customPhotoUrl?: string;
  readonly blendPartnerNameFa?: string;
  readonly blendPartnerProfile?: PalateProfile;
  readonly monthlyCupCount: number;
  readonly monthlyStreakDays: number;
  readonly now: Date;
}

export function buildStoryArtifactPayload(input: BuildStoryInput): StoryArtifactPayload {
  const palette = deriveDynamicStoryPalette(input.coffeeLot.flavorFamilies);
  const primaryMethod = input.coffeeLot.recommendedMethods[0] ?? "v60";
  const identityHeadlineFa =
    input.palateProfile?.archetypeTitleFa ?? "شکارچی طعم‌های روشن";
  const rarityLineFa = `ذائقه نایاب · فقط ${toPersianDigits(input.coffeeLot.rarityPercent)}٪ قهوه‌نوش‌ها این دانه را کشف کرده‌اند`;
  const dateLabelFa = formatPersianCalendarDate(input.now);

  const partnerFallback: PalateProfile = input.blendPartnerProfile ?? {
    preferredBrewMethod: "v60",
    acidity: 4,
    sweetness: 5,
    body: 3,
    roastIntensity: 2,
    flavorFamilies: ["berry", "citrus", "caramel"],
    milkHabit: "black",
    archetypeTitleFa: "کاوشگر دمی",
    archetypeSummaryFa: "",
    updatedAtIso: input.now.toISOString(),
  };

  const blendCompatibilityPercent =
    input.artifactKind === "bloomy_blend"
      ? computeBloomyBlendPercent(input.palateProfile ?? partnerFallback, partnerFallback)
      : undefined;

  return {
    artifactKind: input.artifactKind,
    transparentSticker: input.transparentSticker,
    palette,
    coffeeNameFa: input.coffeeLot.nameFa,
    roasteryNameFa: input.roastery.nameFa,
    cafeNameFa: input.cafe?.nameFa ?? `${input.roastery.nameFa} · ${input.roastery.cityFa}`,
    matchPercent: input.matchPercent,
    identityHeadlineFa,
    rarityLineFa,
    brewLineFa: `${BREW_METHOD_LABELS_FA[primaryMethod]} · ${input.coffeeLot.tastingNotesFa.slice(0, 2).join(" / ")}`,
    dateLabelFa,
    photoUrl: input.customPhotoUrl ?? input.coffeeLot.imageUrl,
    blendPartnerNameFa: input.blendPartnerNameFa ?? "سارا",
    blendCompatibilityPercent,
    monthlyCupCount: input.monthlyCupCount,
    monthlyStreakDays: input.monthlyStreakDays,
  };
}
