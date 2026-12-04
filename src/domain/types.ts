export type BrewMethod =
  | "v60"
  | "espresso"
  | "aeropress"
  | "chemex"
  | "french_press"
  | "moka_pot"
  | "cold_brew";

export type RoastLevel = "light" | "medium_light" | "medium" | "medium_dark";

export type FlavorFamily =
  | "citrus"
  | "berry"
  | "floral"
  | "chocolate"
  | "caramel"
  | "nutty";

export type DrinkKind =
  | "espresso"
  | "v60"
  | "latte"
  | "iced_brew"
  | "matcha"
  | "cold_brew";

export type PalateScale = 1 | 2 | 3 | 4 | 5;

export interface TasteQuizAnswers {
  readonly preferredBrewMethod: BrewMethod;
  /** 1 = very low acidity, 5 = bright lively acidity */
  readonly acidityPreference: PalateScale;
  /** 1 = tea-like light body, 5 = syrupy heavy body */
  readonly bodyPreference: PalateScale;
  /** 1 = light Nordic roast, 5 = developed espresso roast */
  readonly roastPreference: PalateScale;
  readonly preferredFlavorFamilies: readonly FlavorFamily[];
  readonly milkHabit: "black" | "sometimes_milk" | "milk_forward";
}

export interface PalateProfile {
  readonly preferredBrewMethod: BrewMethod;
  readonly acidity: PalateScale;
  readonly sweetness: PalateScale;
  readonly body: PalateScale;
  readonly roastIntensity: PalateScale;
  readonly flavorFamilies: readonly FlavorFamily[];
  readonly milkHabit: "black" | "sometimes_milk" | "milk_forward";
  readonly archetypeTitleFa: string;
  readonly archetypeSummaryFa: string;
  readonly updatedAtIso: string;
}

export interface Taster {
  readonly id: string;
  readonly displayName: string;
  readonly onboardingCompleted: boolean;
  readonly advancedModeEnabled: boolean;
  readonly caffeineHalfLifeHours: number;
  readonly bedtimeHour: number;
  readonly sleepThresholdMg: number;
  readonly palateProfile: PalateProfile | null;
  readonly createdAtIso: string;
}

export interface Roastery {
  readonly id: string;
  readonly nameFa: string;
  readonly cityFa: string;
  readonly specialtyTagFa: string;
  readonly storyFa: string;
  readonly imageUrl: string;
}

export interface CoffeeLot {
  readonly id: string;
  readonly roasteryId: string;
  readonly nameFa: string;
  readonly originFa: string;
  readonly regionFa: string;
  readonly processFa: string;
  readonly altitudeMeters: number;
  readonly roastLevel: RoastLevel;
  readonly recommendedMethods: readonly BrewMethod[];
  readonly flavorFamilies: readonly FlavorFamily[];
  readonly tastingNotesFa: readonly string[];
  readonly acidityScore: number;
  readonly sweetnessScore: number;
  readonly bodyScore: number;
  readonly roastIntensityScore: number;
  readonly priceToman250g: number;
  readonly rarityPercent: number;
  readonly imageUrl: string;
  readonly botanicalCutoutUrl: string;
  readonly cupCutoutUrl: string;
}

export interface TasteMatch {
  readonly coffeeLot: CoffeeLot;
  readonly roastery: Roastery;
  readonly matchPercent: number;
  readonly rationaleFa: string;
}

export interface CafeTasteMatch {
  readonly cafe: Cafe;
  readonly matchPercent: number;
  readonly rationaleFa: string;
}

export interface Cafe {
  readonly id: string;
  readonly nameFa: string;
  readonly cityFa: string;
  readonly neighborhoodFa: string;
  readonly vibeTagFa: string;
  readonly signatureDrinkFa: string;
  readonly brewMethods: readonly BrewMethod[];
  readonly flavorFamilies: readonly FlavorFamily[];
  readonly loyaltyCode: string;
  readonly imageUrl: string;
}

export type QuickReviewSentiment = "positive" | "negative";
export type ReviewTargetKind = "cafe" | "roastery";

export interface QuickReview {
  readonly id: string;
  readonly tasterId: string;
  readonly targetKind: ReviewTargetKind;
  readonly targetId: string;
  readonly sentiment: QuickReviewSentiment;
  readonly noteFa?: string;
  readonly createdAtIso: string;
}

export interface ReviewSummary {
  readonly positiveCount: number;
  readonly negativeCount: number;
  readonly totalCount: number;
  readonly approvalPercent: number;
  readonly recentReviews: readonly QuickReview[];
}

export interface DrinkLog {
  readonly id: string;
  readonly tasterId: string;
  readonly drinkKind: DrinkKind;
  readonly labelFa: string;
  readonly caffeineMg: number;
  readonly consumedAtIso: string;
  readonly coffeeLotId?: string;
  readonly cafeId?: string;
}

export interface CaffeineCurvePoint {
  readonly offsetHours: number;
  readonly timestampIso: string;
  readonly hourLabelFa: string;
  readonly activeMg: number;
}

export interface CaffeineMilestone {
  readonly fractionLabelFa: string;
  readonly targetMg: number;
  readonly hoursFromNow: number;
  readonly timeLabelFa: string;
}

export interface CaffeineCurve {
  readonly evaluatedAtIso: string;
  readonly activeMg: number;
  readonly bedtimeIso: string;
  readonly bedtimeResidualMg: number;
  readonly sleepThresholdMg: number;
  readonly sleepSafeNow: boolean;
  readonly safeAdditionalCupMg: number;
  readonly points: readonly CaffeineCurvePoint[];
  readonly milestones: readonly CaffeineMilestone[];
}

export type StampTargetKind = "coffee_lot" | "cafe";

export interface Stamp {
  readonly id: string;
  readonly tasterId: string;
  readonly targetKind: StampTargetKind;
  readonly targetId: string;
  readonly stampedAtIso: string;
}

export interface LoyaltyRewardMilestone {
  readonly threshold: 3 | 5 | 10;
  readonly titleFa: string;
  readonly unlocked: boolean;
  readonly redeemed: boolean;
}

export interface LoyaltyCard {
  readonly id: string;
  readonly tasterId: string;
  readonly cafeId: string;
  readonly stampCount: number;
  readonly lifetimeStamps: number;
  readonly redeemedMilestones: readonly (3 | 5 | 10)[];
  readonly lastStampedAtIso: string | null;
}

export interface LoyaltyCardView extends LoyaltyCard {
  readonly cafe: Cafe;
  readonly milestones: readonly LoyaltyRewardMilestone[];
  readonly nextMilestoneRemaining: number | null;
}

export interface BrewPourStep {
  readonly startSecond: number;
  readonly endSecond: number;
  readonly waterGrams: number;
  readonly labelFa: string;
}

export interface BrewRecipe {
  readonly id: string;
  readonly tasterId: string | null;
  readonly titleFa: string;
  readonly brewMethod: BrewMethod;
  readonly coffeeLotId?: string;
  readonly doseGrams: number;
  readonly waterGrams: number;
  readonly grindSizeFa: string;
  readonly waterTempCelsius: number;
  readonly steps: readonly BrewPourStep[];
  readonly notesFa?: string;
  readonly createdAtIso: string;
}

export type StoryArtifactKind =
  | "museum_stamp"
  | "tasting_ticket"
  | "cafe_receipt"
  | "bloomy_blend"
  | "monthly_wrapped";

export interface StoryDynamicPalette {
  readonly primaryBg: string;
  readonly surfacePaper: string;
  readonly ink: string;
  readonly mutedInk: string;
  readonly accentRed: string;
  readonly moodLabelFa: string;
}

export interface StoryArtifactPayload {
  readonly artifactKind: StoryArtifactKind;
  readonly transparentSticker: boolean;
  readonly palette: StoryDynamicPalette;
  readonly coffeeNameFa: string;
  readonly roasteryNameFa: string;
  readonly cafeNameFa: string;
  readonly matchPercent: number;
  readonly identityHeadlineFa: string;
  readonly rarityLineFa: string;
  readonly brewLineFa: string;
  readonly dateLabelFa: string;
  readonly photoUrl: string;
  readonly blendPartnerNameFa?: string;
  readonly blendCompatibilityPercent?: number;
  readonly monthlyCupCount?: number;
  readonly monthlyStreakDays?: number;
}

export type MagazineCategory = "brewing" | "origin" | "news";

export interface MagazineArticle {
  readonly id: string;
  readonly slug: string;
  readonly titleFa: string;
  readonly subtitleFa: string;
  readonly category: MagazineCategory;
  readonly readMinutes: number;
  readonly coverImageUrl: string;
  readonly bodyParagraphsFa: readonly string[];
  readonly linkedRecipeId?: string;
  readonly publishedDateFa: string;
}

export interface RoastTempPoint {
  readonly minute: number;
  readonly tempCelsius: number;
  readonly phaseFa: string;
}

export interface RoastProfileProposal {
  readonly id: string;
  readonly tasterId: string;
  readonly roasteryId: string;
  readonly coffeeNameFa: string;
  readonly targetDropTempC: number;
  readonly developmentPercent: number;
  readonly points: readonly RoastTempPoint[];
  readonly notesFa: string;
  readonly status: "submitted" | "reviewed" | "adopted";
  readonly createdAtIso: string;
}

export interface GreenBeanLot {
  readonly id: string;
  readonly nameFa: string;
  readonly originFa: string;
  readonly supplierFa: string;
  readonly harvestYear: number;
  readonly processFa: string;
  readonly moisturePercent: number;
  readonly screenSize: string;
  readonly cuppingScore: number;
  readonly pricePerKgUsd: number;
  readonly minOrderKg: number;
  readonly availableKg: number;
}

export type RestockOrderStatus = "pending" | "confirmed" | "shipped";

export interface RestockOrder {
  readonly id: string;
  readonly tasterId: string;
  readonly buyerNameFa: string;
  readonly lotTitleFa: string;
  readonly lotKind: "roasted" | "green";
  readonly quantityKg: number;
  readonly requestedDateFa: string;
  readonly status: RestockOrderStatus;
  readonly createdAtIso: string;
}
