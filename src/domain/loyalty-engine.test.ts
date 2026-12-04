import { describe, expect, it } from "vitest";
import { applyLoyaltyStamp, evaluateLoyaltyMilestones, redeemLoyaltyMilestone } from "./loyalty-engine";
import type { LoyaltyCard } from "./types";

describe("LoyaltyEngine", () => {
  const emptyCard: LoyaltyCard = {
    id: "lc-1",
    tasterId: "t1",
    cafeId: "cafe-1",
    stampCount: 0,
    lifetimeStamps: 0,
    redeemedMilestones: [],
    lastStampedAtIso: null,
  };

  it("unlocks milestones at 3 (discount), 5 (1 free cup), and 10 (2 free cups)", () => {
    let card = emptyCard;
    for (let i = 0; i < 3; i++) {
      card = applyLoyaltyStamp(card, new Date(`2026-12-0${i + 1}T10:00:00.000Z`)).card;
    }

    const atThree = evaluateLoyaltyMilestones(card);
    expect(atThree.milestones.find((m) => m.threshold === 3)?.unlocked).toBe(true);
    expect(atThree.milestones.find((m) => m.threshold === 5)?.unlocked).toBe(false);
    expect(atThree.nextMilestoneRemaining).toBe(2);

    for (let i = 3; i < 10; i++) {
      card = applyLoyaltyStamp(card, new Date(`2026-12-${String(i + 1).padStart(2, "0")}T10:00:00.000Z`)).card;
    }

    const atTen = evaluateLoyaltyMilestones(card);
    expect(atTen.milestones.every((m) => m.unlocked)).toBe(true);
    expect(atTen.nextMilestoneRemaining).toBeNull();
  });

  it("redeems an unlocked milestone without erasing lifetime stamps and rejects locked milestones", () => {
    const cardAt5: LoyaltyCard = {
      ...emptyCard,
      stampCount: 5,
      lifetimeStamps: 5,
    };

    const redeemed = redeemLoyaltyMilestone(cardAt5, 5);
    expect(redeemed.ok).toBe(true);
    if (redeemed.ok) {
      expect(redeemed.card.redeemedMilestones).toContain(5);
      expect(redeemed.card.lifetimeStamps).toBe(5);
    }

    const lockedAttempt = redeemLoyaltyMilestone(cardAt5, 10);
    expect(lockedAttempt.ok).toBe(false);
  });
});
