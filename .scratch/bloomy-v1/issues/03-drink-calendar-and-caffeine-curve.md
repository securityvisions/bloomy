# 03: DrinkLog Calendar and CaffeineCurve Half-Life Engine

**What to build:** Deliver personal drink logging (`DrinkLog`), the monthly visual coffee calendar, and the exponential half-life `CaffeineCurve` calculator (current active mg, hourly decay curve, bedtime residual mg vs. sleep threshold, and "safe to drink now?" advisor) with interactive Persian RTL UI.

**Blocked by:** 01: App Scaffold, Visual Tokens, and Storage Seam

**Status:** done

- [x] `CaffeineEngine` computes exponential decay `C(t) = Σ dose * 0.5^((t - t_i)/halfLife)` verified against exact independent pharmacokinetic examples
- [x] Taster can log drinks (espresso, V60, latte, iced brew, matcha) with custom timestamp and see active mg, sleep safety indicator, and 24-hour SVG decay curve update immediately
- [x] Monthly Drink Calendar displays daily drink counts, cup artwork, and streaks from persisted `DrinkLog` entries
