import { describe, expect, it } from "vitest";
import { computeCaffeineCurve } from "./caffeine-engine";
import type { DrinkLog } from "./types";

describe("CaffeineEngine", () => {
  it("computes exact exponential half-life decay from independent worked examples", () => {
    // 100mg consumed at 11:00 UTC with a 5-hour half-life:
    // at 16:00 (5h later) => 50mg
    // at 21:00 (10h later) => 25mg
    const logs: DrinkLog[] = [
      {
        id: "d1",
        tasterId: "t1",
        drinkKind: "v60",
        labelFa: "دمی V60",
        caffeineMg: 100,
        consumedAtIso: "2026-12-04T11:00:00.000Z",
      },
    ];

    const at16 = computeCaffeineCurve({
      drinkLogs: logs,
      now: new Date("2026-12-04T16:00:00.000Z"),
      halfLifeHours: 5,
      bedtimeHour: 23,
      sleepThresholdMg: 50,
    });
    expect(at16.activeMg).toBe(50);
    // At 23:00 (12h after 11:00): 100 * 0.5^(12/5) = 18.95 -> 19mg (below 50mg threshold)
    expect(at16.bedtimeResidualMg).toBe(19);
    expect(at16.sleepSafeNow).toBe(true);

    const at21 = computeCaffeineCurve({
      drinkLogs: logs,
      now: new Date("2026-12-04T21:00:00.000Z"),
      halfLifeHours: 5,
      bedtimeHour: 23,
      sleepThresholdMg: 50,
    });
    expect(at21.activeMg).toBe(25);
  });

  it("warns when an evening cup exceeds the bedtime sleep threshold", () => {
    const logs: DrinkLog[] = [
      {
        id: "d1",
        tasterId: "t1",
        drinkKind: "cold_brew",
        labelFa: "کلد برو",
        caffeineMg: 180,
        consumedAtIso: "2026-12-04T18:00:00.000Z",
      },
    ];

    const curve = computeCaffeineCurve({
      drinkLogs: logs,
      now: new Date("2026-12-04T18:00:00.000Z"),
      halfLifeHours: 5,
      bedtimeHour: 23,
      sleepThresholdMg: 50,
    });

    // At 23:00 (5h later): 180 * 0.5 = 90mg > 50mg => NOT sleep safe
    expect(curve.bedtimeResidualMg).toBe(90);
    expect(curve.sleepSafeNow).toBe(false);
    expect(curve.safeAdditionalCupMg).toBe(0);
    expect(curve.points.length).toBe(13);
  });
});
