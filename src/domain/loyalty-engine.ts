import type { LoyaltyCard, LoyaltyRewardMilestone } from "./types";

export const LOYALTY_COOLDOWN_MS = 2 * 60 * 60 * 1000; // 2 hours between stamps at same cafe

export const LOYALTY_MILESTONES: readonly {
  readonly threshold: 3 | 5 | 10;
  readonly titleFa: string;
}[] = [
  { threshold: 3, titleFa: "۱۵٪ تخفیف سفارش بعدی" },
  { threshold: 5, titleFa: "۱ قهوه تخصصی رایگان" },
  { threshold: 10, titleFa: "۲ قهوه رایگان + تمبر فویل طلایی" },
];

export function evaluateLoyaltyMilestones(card: LoyaltyCard): {
  readonly milestones: readonly LoyaltyRewardMilestone[];
  readonly nextMilestoneRemaining: number | null;
} {
  const milestones: LoyaltyRewardMilestone[] = LOYALTY_MILESTONES.map((def) => ({
    threshold: def.threshold,
    titleFa: def.titleFa,
    unlocked: card.stampCount >= def.threshold,
    redeemed: card.redeemedMilestones.includes(def.threshold),
  }));

  const nextLocked = milestones.find((m) => !m.unlocked);
  const nextMilestoneRemaining = nextLocked ? nextLocked.threshold - card.stampCount : null;

  return { milestones, nextMilestoneRemaining };
}

export function applyLoyaltyStamp(
  card: LoyaltyCard,
  now: Date,
):
  | { readonly ok: true; readonly card: LoyaltyCard; readonly newlyUnlocked: readonly (3 | 5 | 10)[] }
  | { readonly ok: false; readonly reasonFa: string } {
  if (card.lastStampedAtIso) {
    const elapsedMs = now.getTime() - Date.parse(card.lastStampedAtIso);
    if (!Number.isNaN(elapsedMs) && elapsedMs < LOYALTY_COOLDOWN_MS) {
      return {
        ok: false,
        reasonFa: "مهر قبلی این کافه همین تازگی ثبت شده؛ برای مهر بعدی حداقل ۲ ساعت فاصله لازم است.",
      };
    }
  }

  const nextCount = card.stampCount + 1;
  const updated: LoyaltyCard = {
    ...card,
    stampCount: nextCount,
    lifetimeStamps: card.lifetimeStamps + 1,
    lastStampedAtIso: now.toISOString(),
  };

  const newlyUnlocked = LOYALTY_MILESTONES.filter(
    (m) => card.stampCount < m.threshold && nextCount >= m.threshold,
  ).map((m) => m.threshold);

  return { ok: true, card: updated, newlyUnlocked };
}

export function redeemLoyaltyMilestone(
  card: LoyaltyCard,
  threshold: 3 | 5 | 10,
): { readonly ok: true; readonly card: LoyaltyCard } | { readonly ok: false; readonly reasonFa: string } {
  if (card.stampCount < threshold) {
    return { ok: false, reasonFa: "تعداد مهرهای کارت هنوز به این جایزه نرسیده است." };
  }
  if (card.redeemedMilestones.includes(threshold)) {
    return { ok: false, reasonFa: "این جایزه قبلاً روی این کارت استفاده شده است." };
  }

  return {
    ok: true,
    card: {
      ...card,
      redeemedMilestones: [...card.redeemedMilestones, threshold],
    },
  };
}
