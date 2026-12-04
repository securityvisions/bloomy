import { toPersianDigits } from "./persian";
import type {
  CaffeineCurve,
  CaffeineCurvePoint,
  CaffeineMilestone,
  DrinkLog,
} from "./types";

export interface ComputeCaffeineInput {
  readonly drinkLogs: readonly DrinkLog[];
  readonly now: Date;
  readonly halfLifeHours: number;
  readonly bedtimeHour: number;
  readonly sleepThresholdMg: number;
}

const MS_PER_HOUR = 3_600_000;

function formatUtcHourFa(date: Date): string {
  const hour = String(date.getUTCHours()).padStart(2, "0");
  const minute = String(date.getUTCMinutes()).padStart(2, "0");
  return `${toPersianDigits(hour)}:${toPersianDigits(minute)}`;
}

function residualAtTimestamp(
  drinkLogs: readonly DrinkLog[],
  targetMs: number,
  halfLifeHours: number,
): number {
  let total = 0;
  for (const log of drinkLogs) {
    const consumedMs = Date.parse(log.consumedAtIso);
    if (Number.isNaN(consumedMs) || consumedMs > targetMs) continue;
    const elapsedHours = (targetMs - consumedMs) / MS_PER_HOUR;
    if (elapsedHours > halfLifeHours * 8) continue;
    total += log.caffeineMg * Math.pow(0.5, elapsedHours / halfLifeHours);
  }
  return total;
}

function resolveNextBedtime(now: Date, bedtimeHour: number): Date {
  const normalizedHour = ((Math.round(bedtimeHour) % 24) + 24) % 24;
  const candidate = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      normalizedHour,
      0,
      0,
      0,
    ),
  );
  if (candidate.getTime() <= now.getTime()) {
    candidate.setUTCDate(candidate.getUTCDate() + 1);
  }
  return candidate;
}

export function computeCaffeineCurve(input: ComputeCaffeineInput): CaffeineCurve {
  const safeHalfLife = Math.max(2, Math.min(10, input.halfLifeHours));
  const nowMs = input.now.getTime();
  const activeExact = residualAtTimestamp(input.drinkLogs, nowMs, safeHalfLife);
  const activeMg = Math.round(activeExact);

  const bedtime = resolveNextBedtime(input.now, input.bedtimeHour);
  const bedtimeMs = bedtime.getTime();
  const bedtimeExact = residualAtTimestamp(input.drinkLogs, bedtimeMs, safeHalfLife);
  const bedtimeResidualMg = Math.round(bedtimeExact);
  const sleepSafeNow = bedtimeExact <= input.sleepThresholdMg;

  const hoursToBedtime = Math.max(0.25, (bedtimeMs - nowMs) / MS_PER_HOUR);
  const decayFactorToBedtime = Math.pow(0.5, hoursToBedtime / safeHalfLife);
  const remainingBedtimeHeadroom = Math.max(0, input.sleepThresholdMg - bedtimeExact);
  const safeAdditionalCupMg =
    remainingBedtimeHeadroom <= 0
      ? 0
      : Math.floor(remainingBedtimeHeadroom / decayFactorToBedtime);

  // 13 points across a 24-hour projection (every 2 hours from 0h to +24h)
  const points: CaffeineCurvePoint[] = [];
  for (let step = 0; step <= 12; step++) {
    const offsetHours = step * 2;
    const pointMs = nowMs + offsetHours * MS_PER_HOUR;
    const pointDate = new Date(pointMs);
    points.push({
      offsetHours,
      timestampIso: pointDate.toISOString(),
      hourLabelFa: formatUtcHourFa(pointDate),
      activeMg: Math.round(residualAtTimestamp(input.drinkLogs, pointMs, safeHalfLife)),
    });
  }

  const fractions: readonly { labelFa: string; ratio: number }[] = [
    { labelFa: "نصف کافئین (۱/۲)", ratio: 0.5 },
    { labelFa: "یک‌چهارم (۱/۴)", ratio: 0.25 },
    { labelFa: "یک‌هشتم (۱/۸)", ratio: 0.125 },
  ];

  const milestones: CaffeineMilestone[] = fractions.map((item) => {
    const multiplier = Math.log2(1 / item.ratio);
    const hoursFromNow = Number((safeHalfLife * multiplier).toFixed(1));
    const milestoneDate = new Date(nowMs + hoursFromNow * MS_PER_HOUR);
    return {
      fractionLabelFa: item.labelFa,
      targetMg: Math.round(activeExact * item.ratio),
      hoursFromNow,
      timeLabelFa: formatUtcHourFa(milestoneDate),
    };
  });

  return {
    evaluatedAtIso: input.now.toISOString(),
    activeMg,
    bedtimeIso: bedtime.toISOString(),
    bedtimeResidualMg,
    sleepThresholdMg: input.sleepThresholdMg,
    sleepSafeNow,
    safeAdditionalCupMg,
    points,
    milestones,
  };
}
