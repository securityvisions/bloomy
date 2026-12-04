import { describe, expect, it } from "vitest";
import {
  applyLoyaltyStamp,
  evaluateLoyaltyMilestones,
  redeemLoyaltyMilestone,
} from "./loyalty-engine";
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
      const res = applyLoyaltyStamp(card, new Date(`2026-12-0${i + 1}T10:00:00.000Z`));
      expect(res.ok).toBe(true);
      if (res.ok) card = res.card;
    }

    const atThree = evaluateLoyaltyMilestones(card);
    expect(atThree.milestones.find((m) => m.threshold === 3)?.unlocked).toBe(true);
    expect(atThree.milestones.find((m) => m.threshold === 5)?.unlocked).toBe(false);
    expect(atThree.nextMilestoneRemaining).toBe(2);

    for (let i = 3; i < 10; i++) {
      const res = applyLoyaltyStamp(
        card,
        new Date(`2026-12-${String(i + 1).padStart(2, "0")}T10:00:00.000Z`),
      );
      expect(res.ok).toBe(true);
      if (res.ok) card = res.card;
    }

    const atTen = evaluateLoyaltyMilestones(card);
    expect(atTen.milestones.every((m) => m.unlocked)).toBe(true);
    expect(atTen.nextMilestoneRemaining).toBeNull();
  });

  it("enforces the 2-hour cooldown guardrail against rapid duplicate stamps at the same cafe", () => {
    const first = applyLoyaltyStamp(emptyCard, new Date("2026-12-04T10:00:00.000Z"));
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const tooSoon = applyLoyaltyStamp(first.card, new Date("2026-12-04T10:30:00.000Z"));
    expect(tooSoon.ok).toBe(false);

    const afterCooldown = applyLoyaltyStamp(first.card, new Date("2026-12-04T12:05:00.000Z"));
    expect(afterCooldown.ok).toBe(true);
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
