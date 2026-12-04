import { describe, expect, it } from "vitest";
import { BloomyDomainError, createBloomyService } from "./bloomy-service";
import { MemoryBloomyStore } from "../storage/memory-store";
import { SqliteBloomyStore } from "../storage/sqlite-store";
import type { BloomyStore } from "../storage/store";

const ADAPTERS: readonly { name: string; create: () => BloomyStore }[] = [
  { name: "MemoryBloomyStore", create: () => new MemoryBloomyStore() },
  { name: "SqliteBloomyStore(:memory:)", create: () => new SqliteBloomyStore(":memory:") },
];

for (const adapter of ADAPTERS) {
  describe(`BloomyService over ${adapter.name}`, () => {
    it("completes onboarding, TasteQuiz, TasteMatch, StampAlbum, DrinkLog + CaffeineCurve, QuickReview, LoyaltyCard cooldown & redemption, BrewRecipe edit, and Advanced B2B gating", () => {
      let currentNow = new Date("2026-12-04T14:00:00.000Z");
      const service = createBloomyService({
        store: adapter.create(),
        now: () => currentNow,
      });

      const taster = service.getOrCreateTaster("taster-e2e-1");
      expect(taster.onboardingCompleted).toBe(false);

      // 1. Onboarding + TasteQuiz + TasteMatch
      service.completeOnboarding(taster.id);
      const quizResult = service.submitTasteQuiz(taster.id, {
        preferredBrewMethod: "v60",
        acidityPreference: 5,
        bodyPreference: 2,
        roastPreference: 1,
        preferredFlavorFamilies: ["citrus", "floral"],
        milkHabit: "black",
      });
      expect(quizResult.taster.onboardingCompleted).toBe(true);
      expect(quizResult.coffeeMatches[0]?.coffeeLot.id).toBe("lot-ethiopia-guji");
      expect(quizResult.cafeMatches.length).toBeGreaterThan(0);

      // 2. DrinkLog + CaffeineCurve
      service.logDrink(taster.id, {
        drinkKind: "v60",
        caffeineMg: 120,
        consumedAtIso: "2026-12-04T09:00:00.000Z",
        coffeeLotId: "lot-ethiopia-guji",
      });
      const caffeine = service.getCaffeineOverview(taster.id);
      // 120mg at 09:00 evaluated at 14:00 (5h default half-life) => 60mg active
      expect(caffeine.curve.activeMg).toBe(60);
      expect(caffeine.logs.length).toBe(1);

      // 3. StampAlbum bookmarking (idempotent toggle)
      const stamped = service.toggleStamp(taster.id, "coffee_lot", "lot-ethiopia-guji");
      expect(stamped.stamped).toBe(true);
      expect(service.getStampAlbum(taster.id).coffeeStamps).toHaveLength(1);
      const unstamped = service.toggleStamp(taster.id, "coffee_lot", "lot-ethiopia-guji");
      expect(unstamped.stamped).toBe(false);
      expect(service.getStampAlbum(taster.id).coffeeStamps).toHaveLength(0);

      // 4. QuickReview on Cafe
      const reviewSummary = service.submitQuickReview(taster.id, {
        targetKind: "cafe",
        targetId: "cafe-laleh-roastbar",
        sentiment: "positive",
        noteFa: "دمی اتیوپی عالی و فضای آرام",
      });
      expect(reviewSummary.positiveCount).toBe(1);
      expect(reviewSummary.approvalPercent).toBe(100);

      // 5. LoyaltyCard cooldown guardrail + milestone redemption across 3 visits
      service.awardLoyaltyStamp(taster.id, "cafe-laleh-roastbar", "story_share");
      expect(() =>
        service.awardLoyaltyStamp(taster.id, "cafe-laleh-roastbar", "story_share"),
      ).toThrow(BloomyDomainError);

      currentNow = new Date("2026-12-04T17:00:00.000Z");
      service.awardLoyaltyStamp(taster.id, "cafe-laleh-roastbar", "story_share");
      currentNow = new Date("2026-12-04T20:00:00.000Z");
      service.awardLoyaltyStamp(taster.id, "cafe-laleh-roastbar", "story_share");

      const redeemed = service.redeemLoyaltyReward(taster.id, "cafe-laleh-roastbar", 3);
      expect(redeemed.milestones.find((m) => m.threshold === 3)?.redeemed).toBe(true);

      // 6. BrewRecipe save + edit
      const savedRecipe = service.saveBrewRecipe(taster.id, {
        titleFa: "رسپی صبحگاهی من",
        brewMethod: "v60",
        coffeeLotId: "lot-ethiopia-guji",
        doseGrams: 16,
        waterGrams: 260,
        grindSizeFa: "۲۳ کلیک",
        waterTempCelsius: 93,
        steps: [
          { startSecond: 0, endSecond: 40, waterGrams: 50, labelFa: "بلوم" },
          { startSecond: 40, endSecond: 140, waterGrams: 210, labelFa: "ریزش نهایی" },
        ],
      });
      const editedRecipe = service.updateBrewRecipe(taster.id, savedRecipe.id, {
        titleFa: "رسپی صبحگاهی ویرایش‌شده",
        brewMethod: "v60",
        doseGrams: 15,
        waterGrams: 250,
        grindSizeFa: "۲۲ کلیک",
        waterTempCelsius: 92,
        steps: [
          { startSecond: 0, endSecond: 45, waterGrams: 45, labelFa: "بلوم" },
          { startSecond: 45, endSecond: 150, waterGrams: 205, labelFa: "ریزش دوم" },
        ],
      });
      expect(editedRecipe.titleFa).toBe("رسپی صبحگاهی ویرایش‌شده");

      // 7. Advanced Mode B2B gating: blocked until enabled, then persists RoastProfileProposal + RestockOrder
      expect(() =>
        service.createRestockOrder(taster.id, {
          buyerNameFa: "کافه دَم",
          lotTitleFa: "اتیوپی گوجی",
          lotKind: "green",
          quantityKg: 30,
          requestedDateFa: "۱۵ آذر",
        }),
      ).toThrow(BloomyDomainError);

      service.setAdvancedMode(taster.id, true);
      const proposal = service.submitRoastProfileProposal(taster.id, {
        roasteryId: "roast-saye",
        coffeeNameFa: "اتیوپی گوجی پاییزه",
        targetDropTempC: 204,
        developmentPercent: 14.5,
        points: [
          { minute: 0, tempCelsius: 185, phaseFa: "شارژ درام" },
          { minute: 5, tempCelsius: 165, phaseFa: "زردشدن" },
          { minute: 8.5, tempCelsius: 196, phaseFa: "ترک اول" },
          { minute: 10, tempCelsius: 204, phaseFa: "تخلیه" },
        ],
        notesFa: "توسعه کوتاه‌تر برای حفظ نت یاس",
      });
      expect(proposal.status).toBe("submitted");

      const order = service.createRestockOrder(taster.id, {
        buyerNameFa: "کافه دَم فرشته",
        lotTitleFa: "اتیوپی گوجی گرید ۱ · شسته‌شده",
        lotKind: "green",
        quantityKg: 60,
        requestedDateFa: "۱۵ آذر ۱۴۰۵",
      });
      expect(order.status).toBe("pending");
      const updatedOrder = service.updateRestockOrderStatus(taster.id, order.id, "confirmed");
      expect(updatedOrder.status).toBe("confirmed");
    });
  });
}
