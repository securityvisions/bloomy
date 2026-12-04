import { BREW_METHOD_LABELS_FA, toPersianDigits } from "./persian";
import type {
  Cafe,
  CoffeeLot,
  FlavorFamily,
  PalateProfile,
  Roastery,
  StoryArtifactPayload,
  StoryDynamicPalette,
  StoryTemplateId,
} from "./types";

export function deriveDynamicStoryPalette(
  flavorFamilies: readonly FlavorFamily[],
): StoryDynamicPalette {
  const hasFruity =
    flavorFamilies.includes("citrus") ||
    flavorFamilies.includes("berry") ||
    flavorFamilies.includes("floral");
  const hasChocolate =
    flavorFamilies.includes("chocolate") ||
    flavorFamilies.includes("nutty") ||
    flavorFamilies.includes("caramel");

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
      surfacePaper: "#F2ECE1",
      ink: "#1A1512",
      mutedInk: "#76695D",
      accentRed: "#C84B24",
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

const BRIGHT_CLUSTER: readonly FlavorFamily[] = ["citrus", "berry", "floral"];

export function computeBloomyBlendPercent(
  first: PalateProfile,
  second: PalateProfile,
): number {
  const aciditySim = 1 - Math.abs(first.acidity - second.acidity) / 4;
  const bodySim = 1 - Math.abs(first.body - second.body) / 4;
  const roastSim = 1 - Math.abs(first.roastIntensity - second.roastIntensity) / 4;
  const methodSim = first.preferredBrewMethod === second.preferredBrewMethod ? 1 : 0.45;
  const overlapCount = first.flavorFamilies.filter((f) => second.flavorFamilies.includes(f)).length;
  const exactFamilySim =
    overlapCount / Math.max(1, Math.min(first.flavorFamilies.length, second.flavorFamilies.length));
  const firstBright = first.flavorFamilies.some((f) => BRIGHT_CLUSTER.includes(f));
  const secondBright = second.flavorFamilies.some((f) => BRIGHT_CLUSTER.includes(f));
  const clusterBonus = firstBright === secondBright ? 0.25 : 0;
  const familySim = Math.min(1, exactFamilySim + clusterBonus);

  const weighted =
    familySim * 0.34 + aciditySim * 0.22 + roastSim * 0.2 + bodySim * 0.14 + methodSim * 0.1;

  return Math.round(Math.max(38, Math.min(99, 34 + weighted * 65)));
}

export interface BuildStoryInput {
  readonly templateId: StoryTemplateId;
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

  const day = toPersianDigits(input.now.getUTCDate());
  const dateLabelFa = `${day} آذر ۱۴۰۵`;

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
    input.templateId === "bloomy_blend"
      ? computeBloomyBlendPercent(input.palateProfile ?? partnerFallback, partnerFallback)
      : undefined;

  return {
    templateId: input.templateId,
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
