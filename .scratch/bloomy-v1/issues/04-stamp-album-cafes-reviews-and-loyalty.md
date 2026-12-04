# 04: StampAlbum, Cafe Directory, QuickReview, and Digital LoyaltyCard

**What to build:** Deliver perforated collectible `Stamp` bookmarking for `CoffeeLot`s and `Cafe`s in `StampAlbum`, the Iranian `Cafe` directory with one-tap `QuickReview` (positive/negative + optional short note) on cafes and roasteries, and the digital `LoyaltyCard` system with milestone rewards (3rd discount, 5th free cup, 10th two free cups), story/check-in stamping, and redemption.

**Blocked by:** 01: App Scaffold, Visual Tokens, and Storage Seam

**Status:** done

- [x] `LoyaltyEngine` enforces milestone unlocks (3 / 5 / 10), idempotent stamping, and reward redemption tested through public seams
- [x] Taster can stamp/unstamp any `CoffeeLot` or `Cafe` and browse filtered perforated stamps in `StampAlbum`
- [x] Taster can filter `Cafe`s, submit one-tap `QuickReview`s that update live approval ratios, and earn/redeem `LoyaltyCard` stamps
