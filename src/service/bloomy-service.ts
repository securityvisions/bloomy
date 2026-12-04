import crypto from "node:crypto";
import { validateBrewRecipeInput, type NewBrewRecipeInput } from "../domain/brew-recipe-engine";
import { computeCaffeineCurve } from "../domain/caffeine-engine";
import {
  applyLoyaltyStamp,
  evaluateLoyaltyMilestones,
  redeemLoyaltyMilestone,
} from "../domain/loyalty-engine";
import {
  buildPalateProfile,
  matchCafesToPalate,
  matchCoffeeLotsToPalate,
} from "../domain/palate-engine";
import { DRINK_CATALOG } from "../domain/persian";
import type {
  BrewRecipe,
  Cafe,
  CafeTasteMatch,
  CaffeineCurve,
  CoffeeLot,
  DrinkKind,
  DrinkLog,
  GreenBeanLot,
  LoyaltyCard,
  LoyaltyCardView,
  MagazineArticle,
  QuickReview,
  QuickReviewSentiment,
  RestockOrder,
  RestockOrderStatus,
  ReviewSummary,
  ReviewTargetKind,
  Roastery,
  RoastProfileProposal,
  RoastTempPoint,
  Stamp,
  StampTargetKind,
  Taster,
  TasteMatch,
  TasteQuizAnswers,
} from "../domain/types";
import type { BloomyStore } from "../storage/store";

export class BloomyDomainError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "BloomyDomainError";
    this.statusCode = statusCode;
  }
}

export interface BloomyServiceDeps {
  readonly store: BloomyStore;
  readonly now?: () => Date;
}

export interface BloomyBootstrapSnapshot {
  readonly taster: Taster;
  readonly roasteries: readonly Roastery[];
  readonly coffeeLots: readonly CoffeeLot[];
  readonly cafes: readonly Cafe[];
  readonly coffeeMatches: readonly TasteMatch[];
  readonly cafeMatches: readonly CafeTasteMatch[];
  readonly caffeineCurve: CaffeineCurve;
  readonly drinkLogs: readonly DrinkLog[];
  readonly stamps: readonly Stamp[];
  readonly loyaltyCards: readonly LoyaltyCardView[];
  readonly brewRecipes: readonly BrewRecipe[];
  readonly reviewSummaries: Record<string, ReviewSummary>;
  readonly magazineArticles: readonly MagazineArticle[];
  readonly greenBeanLots: readonly GreenBeanLot[];
  readonly roastProposals: readonly RoastProfileProposal[];
  readonly restockOrders: readonly RestockOrder[];
}

export function createBloomyService(deps: BloomyServiceDeps) {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());

  function newId(prefix: string): string {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }

  function getOrCreateTaster(tasterId: string): Taster {
    const existing = store.getTaster(tasterId);
    if (existing) return existing;

    const fresh: Taster = {
      id: tasterId,
      displayName: "پارسا",
      onboardingCompleted: false,
      advancedModeEnabled: false,
      caffeineHalfLifeHours: 5,
      bedtimeHour: 23,
      sleepThresholdMg: 50,
      palateProfile: null,
      createdAtIso: now().toISOString(),
    };
    store.saveTaster(fresh);
    return fresh;
  }

  function completeOnboarding(tasterId: string): Taster {
    const taster = getOrCreateTaster(tasterId);
    const updated: Taster = { ...taster, onboardingCompleted: true };
    store.saveTaster(updated);
    return updated;
  }

  function updateTasterSettings(
    tasterId: string,
    patch: {
      readonly displayName?: string;
      readonly caffeineHalfLifeHours?: number;
      readonly bedtimeHour?: number;
      readonly sleepThresholdMg?: number;
    },
  ): Taster {
    const taster = getOrCreateTaster(tasterId);
    const updated: Taster = {
      ...taster,
      displayName: patch.displayName?.trim() || taster.displayName,
      caffeineHalfLifeHours:
        patch.caffeineHalfLifeHours !== undefined
          ? Math.max(2, Math.min(10, patch.caffeineHalfLifeHours))
          : taster.caffeineHalfLifeHours,
      bedtimeHour:
        patch.bedtimeHour !== undefined
          ? ((Math.round(patch.bedtimeHour) % 24) + 24) % 24
          : taster.bedtimeHour,
      sleepThresholdMg:
        patch.sleepThresholdMg !== undefined
          ? Math.max(10, Math.min(150, Math.round(patch.sleepThresholdMg)))
          : taster.sleepThresholdMg,
    };
    store.saveTaster(updated);
    return updated;
  }

  function setAdvancedMode(tasterId: string, enabled: boolean): Taster {
    const taster = getOrCreateTaster(tasterId);
    const updated: Taster = { ...taster, advancedModeEnabled: enabled };
    store.saveTaster(updated);
    return updated;
  }

  function computeMatches(taster: Taster): {
    readonly coffeeMatches: readonly TasteMatch[];
    readonly cafeMatches: readonly CafeTasteMatch[];
  } {
    const profile =
      taster.palateProfile ??
      buildPalateProfile(
        {
          preferredBrewMethod: "v60",
          acidityPreference: 4,
          bodyPreference: 3,
          roastPreference: 2,
          preferredFlavorFamilies: ["citrus", "berry"],
          milkHabit: "black",
        },
        now(),
      );

    return {
      coffeeMatches: matchCoffeeLotsToPalate(
        profile,
        store.listCoffeeLots(),
        store.listRoasteries(),
      ),
      cafeMatches: matchCafesToPalate(profile, store.listCafes()),
    };
  }

  function submitTasteQuiz(
    tasterId: string,
    answers: TasteQuizAnswers,
  ): {
    readonly taster: Taster;
    readonly coffeeMatches: readonly TasteMatch[];
    readonly cafeMatches: readonly CafeTasteMatch[];
  } {
    const taster = getOrCreateTaster(tasterId);
    const palateProfile = buildPalateProfile(answers, now());
    const updated: Taster = {
      ...taster,
      onboardingCompleted: true,
      palateProfile,
    };
    store.saveTaster(updated);
    const matches = computeMatches(updated);
    return { taster: updated, ...matches };
  }

  function logDrink(
    tasterId: string,
    input: {
      readonly drinkKind: DrinkKind;
      readonly labelFa?: string;
      readonly caffeineMg?: number;
      readonly consumedAtIso?: string;
      readonly coffeeLotId?: string;
      readonly cafeId?: string;
    },
  ): { readonly log: DrinkLog; readonly curve: CaffeineCurve } {
    const taster = getOrCreateTaster(tasterId);
    const catalog = DRINK_CATALOG[input.drinkKind];
    const log: DrinkLog = {
      id: newId("drk"),
      tasterId: taster.id,
      drinkKind: input.drinkKind,
      labelFa: input.labelFa?.trim() || catalog.labelFa,
      caffeineMg: Math.max(0, Math.round(input.caffeineMg ?? catalog.defaultCaffeineMg)),
      consumedAtIso: input.consumedAtIso ?? now().toISOString(),
      coffeeLotId: input.coffeeLotId,
      cafeId: input.cafeId,
    };
    store.insertDrinkLog(log);
    const curve = getCaffeineOverview(taster.id).curve;
    return { log, curve };
  }

  function removeDrinkLog(tasterId: string, logId: string): { readonly deleted: boolean; readonly curve: CaffeineCurve } {
    const deleted = store.deleteDrinkLog(tasterId, logId);
    return { deleted, curve: getCaffeineOverview(tasterId).curve };
  }

  function getCaffeineOverview(tasterId: string): {
    readonly logs: readonly DrinkLog[];
    readonly curve: CaffeineCurve;
  } {
    const taster = getOrCreateTaster(tasterId);
    const logs = store.listDrinkLogs(taster.id);
    const curve = computeCaffeineCurve({
      drinkLogs: logs,
      now: now(),
      halfLifeHours: taster.caffeineHalfLifeHours,
      bedtimeHour: taster.bedtimeHour,
      sleepThresholdMg: taster.sleepThresholdMg,
    });
    return { logs, curve };
  }

  function toggleStamp(
    tasterId: string,
    targetKind: StampTargetKind,
    targetId: string,
  ): { readonly stamped: boolean; readonly stamps: readonly Stamp[] } {
    getOrCreateTaster(tasterId);
    const existing = store.findStamp(tasterId, targetKind, targetId);
    if (existing) {
      store.deleteStamp(tasterId, targetKind, targetId);
      return { stamped: false, stamps: store.listStamps(tasterId) };
    }
    store.insertStamp({
      id: newId("stp"),
      tasterId,
      targetKind,
      targetId,
      stampedAtIso: now().toISOString(),
    });
    return { stamped: true, stamps: store.listStamps(tasterId) };
  }

  function getStampAlbum(tasterId: string): {
    readonly stamps: readonly Stamp[];
    readonly coffeeStamps: readonly CoffeeLot[];
    readonly cafeStamps: readonly Cafe[];
  } {
    const stamps = store.listStamps(tasterId);
    const coffeeById = new Map(store.listCoffeeLots().map((c) => [c.id, c]));
    const cafeById = new Map(store.listCafes().map((c) => [c.id, c]));

    const coffeeStamps = stamps
      .filter((s) => s.targetKind === "coffee_lot")
      .map((s) => coffeeById.get(s.targetId))
      .filter((c): c is CoffeeLot => c !== undefined);

    const cafeStamps = stamps
      .filter((s) => s.targetKind === "cafe")
      .map((s) => cafeById.get(s.targetId))
      .filter((c): c is Cafe => c !== undefined);

    return { stamps, coffeeStamps, cafeStamps };
  }

  function buildReviewSummary(targetKind: ReviewTargetKind, targetId: string): ReviewSummary {
    const reviews = store.listQuickReviews(targetKind, targetId);
    const positiveCount = reviews.filter((r) => r.sentiment === "positive").length;
    const negativeCount = reviews.length - positiveCount;
    const approvalPercent =
      reviews.length === 0 ? 100 : Math.round((positiveCount / reviews.length) * 100);
    return {
      positiveCount,
      negativeCount,
      totalCount: reviews.length,
      approvalPercent,
      recentReviews: reviews.slice(0, 6),
    };
  }

  function submitQuickReview(
    tasterId: string,
    input: {
      readonly targetKind: ReviewTargetKind;
      readonly targetId: string;
      readonly sentiment: QuickReviewSentiment;
      readonly noteFa?: string;
    },
  ): ReviewSummary {
    getOrCreateTaster(tasterId);
    store.insertQuickReview({
      id: newId("rev"),
      tasterId,
      targetKind: input.targetKind,
      targetId: input.targetId,
      sentiment: input.sentiment,
      noteFa: input.noteFa?.trim() || undefined,
      createdAtIso: now().toISOString(),
    });
    return buildReviewSummary(input.targetKind, input.targetId);
  }

  function toLoyaltyCardView(card: LoyaltyCard, cafe: Cafe): LoyaltyCardView {
    const evaluation = evaluateLoyaltyMilestones(card);
    return {
      ...card,
      cafe,
      milestones: evaluation.milestones,
      nextMilestoneRemaining: evaluation.nextMilestoneRemaining,
    };
  }

  function createEmptyLoyaltyCard(tasterId: string, cafeId: string): LoyaltyCard {
    return {
      id: `lc_${tasterId}_${cafeId}`,
      tasterId,
      cafeId,
      stampCount: 0,
      lifetimeStamps: 0,
      redeemedMilestones: [],
      lastStampedAtIso: null,
    };
  }

  function listLoyaltyCardViews(tasterId: string): readonly LoyaltyCardView[] {
    const cafes = store.listCafes();
    const existingByCafe = new Map(
      store.listLoyaltyCards(tasterId).map((card) => [card.cafeId, card]),
    );

    return cafes.map((cafe) => {
      const card = existingByCafe.get(cafe.id) ?? createEmptyLoyaltyCard(tasterId, cafe.id);
      return toLoyaltyCardView(card, cafe);
    });
  }

  function awardLoyaltyStamp(
    tasterId: string,
    cafeId: string,
    source: "story_share" | "cafe_code",
    codeInput?: string,
  ): { readonly card: LoyaltyCardView; readonly newlyUnlocked: readonly (3 | 5 | 10)[] } {
    getOrCreateTaster(tasterId);
    const cafe = store.listCafes().find((c) => c.id === cafeId);
    if (!cafe) {
      throw new BloomyDomainError("کافه مورد نظر یافت نشد.", 404);
    }

    if (source === "cafe_code") {
      if (!codeInput || codeInput.trim().toUpperCase() !== cafe.loyaltyCode.toUpperCase()) {
        throw new BloomyDomainError("کد تأیید کافه نامعتبر است.", 400);
      }
    }

    const current = store.getLoyaltyCard(tasterId, cafeId) ?? createEmptyLoyaltyCard(tasterId, cafeId);

    const result = applyLoyaltyStamp(current, now());
    if (!result.ok) {
      throw new BloomyDomainError(result.reasonFa, 429);
    }
    store.saveLoyaltyCard(result.card);
    return {
      card: toLoyaltyCardView(result.card, cafe),
      newlyUnlocked: result.newlyUnlocked,
    };
  }

  function redeemLoyaltyReward(
    tasterId: string,
    cafeId: string,
    threshold: 3 | 5 | 10,
  ): LoyaltyCardView {
    getOrCreateTaster(tasterId);
    const cafe = store.listCafes().find((c) => c.id === cafeId);
    if (!cafe) {
      throw new BloomyDomainError("کافه مورد نظر یافت نشد.", 404);
    }
    const card = store.getLoyaltyCard(tasterId, cafeId);
    if (!card) {
      throw new BloomyDomainError("کارت مهر فعالی برای این کافه ثبت نشده است.", 400);
    }
    const outcome = redeemLoyaltyMilestone(card, threshold);
    if (!outcome.ok) {
      throw new BloomyDomainError(outcome.reasonFa, 400);
    }
    store.saveLoyaltyCard(outcome.card);
    return toLoyaltyCardView(outcome.card, cafe);
  }

  function saveBrewRecipe(tasterId: string, input: NewBrewRecipeInput): BrewRecipe {
    getOrCreateTaster(tasterId);
    const validation = validateBrewRecipeInput(input);
    if (!validation.ok) {
      throw new BloomyDomainError(validation.reasonFa, 400);
    }

    const recipe: BrewRecipe = {
      id: newId("rcp"),
      tasterId,
      titleFa: input.titleFa.trim(),
      brewMethod: input.brewMethod,
      coffeeLotId: input.coffeeLotId,
      doseGrams: input.doseGrams,
      waterGrams: input.waterGrams,
      grindSizeFa: input.grindSizeFa.trim(),
      waterTempCelsius: input.waterTempCelsius,
      steps: input.steps,
      notesFa: input.notesFa?.trim() || undefined,
      createdAtIso: now().toISOString(),
    };
    store.saveBrewRecipe(recipe);
    return recipe;
  }

  function updateBrewRecipe(
    tasterId: string,
    recipeId: string,
    input: NewBrewRecipeInput,
  ): BrewRecipe {
    getOrCreateTaster(tasterId);
    const existing = store.listBrewRecipes(tasterId).find((r) => r.id === recipeId);
    if (!existing) {
      throw new BloomyDomainError("رسپی مورد نظر یافت نشد.", 404);
    }
    if (existing.tasterId !== tasterId) {
      throw new BloomyDomainError("فقط رسپی‌های شخصی خودت را می‌توانی ویرایش کنی.", 403);
    }
    const validation = validateBrewRecipeInput(input);
    if (!validation.ok) {
      throw new BloomyDomainError(validation.reasonFa, 400);
    }

    const updated: BrewRecipe = {
      ...existing,
      titleFa: input.titleFa.trim(),
      brewMethod: input.brewMethod,
      coffeeLotId: input.coffeeLotId,
      doseGrams: input.doseGrams,
      waterGrams: input.waterGrams,
      grindSizeFa: input.grindSizeFa.trim(),
      waterTempCelsius: input.waterTempCelsius,
      steps: input.steps,
      notesFa: input.notesFa?.trim() || undefined,
    };
    store.saveBrewRecipe(updated);
    return updated;
  }

  function requireAdvancedMode(tasterId: string): Taster {
    const taster = getOrCreateTaster(tasterId);
    if (!taster.advancedModeEnabled) {
      throw new BloomyDomainError(
        "برای استفاده از ابزارهای حرفه‌ای B2B ابتدا حالت پیشرفته (Advanced Mode) را فعال کن.",
        403,
      );
    }
    return taster;
  }

  function submitRoastProfileProposal(
    tasterId: string,
    input: {
      readonly roasteryId: string;
      readonly coffeeNameFa: string;
      readonly targetDropTempC: number;
      readonly developmentPercent: number;
      readonly points: readonly RoastTempPoint[];
      readonly notesFa: string;
    },
  ): RoastProfileProposal {
    requireAdvancedMode(tasterId);
    const roastery = store.listRoasteries().find((r) => r.id === input.roasteryId);
    if (!roastery) {
      throw new BloomyDomainError("رُستری انتخاب‌شده در دیتابیس وجود ندارد.", 404);
    }
    if (input.points.length < 2) {
      throw new BloomyDomainError("پروفایل رُست حداقل به ۲ نقطه دما-زمان نیاز دارد.", 400);
    }

    const proposal: RoastProfileProposal = {
      id: newId("rst"),
      tasterId,
      roasteryId: input.roasteryId,
      coffeeNameFa: input.coffeeNameFa.trim(),
      targetDropTempC: input.targetDropTempC,
      developmentPercent: input.developmentPercent,
      points: input.points,
      notesFa: input.notesFa.trim(),
      status: "submitted",
      createdAtIso: now().toISOString(),
    };
    store.insertRoastProfileProposal(proposal);
    return proposal;
  }

  function createRestockOrder(
    tasterId: string,
    input: {
      readonly buyerNameFa: string;
      readonly lotTitleFa: string;
      readonly lotKind: "roasted" | "green";
      readonly quantityKg: number;
      readonly requestedDateFa: string;
    },
  ): RestockOrder {
    requireAdvancedMode(tasterId);
    if (input.quantityKg <= 0) {
      throw new BloomyDomainError("مقدار سفارش باید بیشتر از صفر کیلوگرم باشد.", 400);
    }
    const order: RestockOrder = {
      id: newId("ord"),
      tasterId,
      buyerNameFa: input.buyerNameFa.trim(),
      lotTitleFa: input.lotTitleFa.trim(),
      lotKind: input.lotKind,
      quantityKg: input.quantityKg,
      requestedDateFa: input.requestedDateFa.trim(),
      status: "pending",
      createdAtIso: now().toISOString(),
    };
    store.saveRestockOrder(order);
    return order;
  }

  function updateRestockOrderStatus(
    tasterId: string,
    orderId: string,
    status: RestockOrderStatus,
  ): RestockOrder {
    requireAdvancedMode(tasterId);
    const existing = store.listRestockOrders(tasterId).find((o) => o.id === orderId);
    if (!existing) {
      throw new BloomyDomainError("سفارش مورد نظر پیدا نشد.", 404);
    }
    const updated: RestockOrder = { ...existing, status };
    store.saveRestockOrder(updated);
    return updated;
  }

  function getBootstrapSnapshot(tasterId: string): BloomyBootstrapSnapshot {
    const taster = getOrCreateTaster(tasterId);
    const { coffeeMatches, cafeMatches } = computeMatches(taster);
    const { logs, curve } = getCaffeineOverview(taster.id);
    const cafes = store.listCafes();
    const roasteries = store.listRoasteries();

    const reviewSummaries: Record<string, ReviewSummary> = {};
    for (const cafe of cafes) {
      reviewSummaries[`cafe:${cafe.id}`] = buildReviewSummary("cafe", cafe.id);
    }
    for (const roastery of roasteries) {
      reviewSummaries[`roastery:${roastery.id}`] = buildReviewSummary("roastery", roastery.id);
    }

    return {
      taster,
      roasteries,
      coffeeLots: store.listCoffeeLots(),
      cafes,
      coffeeMatches,
      cafeMatches,
      caffeineCurve: curve,
      drinkLogs: logs,
      stamps: store.listStamps(taster.id),
      loyaltyCards: listLoyaltyCardViews(taster.id),
      brewRecipes: store.listBrewRecipes(taster.id),
      reviewSummaries,
      magazineArticles: store.listMagazineArticles(),
      greenBeanLots: store.listGreenBeanLots(),
      roastProposals: store.listRoastProfileProposals(taster.id),
      restockOrders: store.listRestockOrders(taster.id),
    };
  }

  return {
    getOrCreateTaster,
    completeOnboarding,
    updateTasterSettings,
    setAdvancedMode,
    submitTasteQuiz,
    logDrink,
    removeDrinkLog,
    getCaffeineOverview,
    toggleStamp,
    getStampAlbum,
    submitQuickReview,
    listLoyaltyCardViews,
    awardLoyaltyStamp,
    redeemLoyaltyReward,
    saveBrewRecipe,
    updateBrewRecipe,
    submitRoastProfileProposal,
    createRestockOrder,
    updateRestockOrderStatus,
    getBootstrapSnapshot,
  };
}

export type BloomyService = ReturnType<typeof createBloomyService>;
