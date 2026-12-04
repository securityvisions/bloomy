# 05: Coffee & Roastery Discovery and Timed BrewRecipes

**What to build:** Deliver the searchable/filterable Iranian `Roastery` & `CoffeeLot` database and the `BrewRecipe` studio where a Taster can inspect, create, save, share, and run an interactive step-by-step pouring timer (dose, water volume, ratio, grind size, temperature, timed pour stages).

**Blocked by:** 01: App Scaffold, Visual Tokens, and Storage Seam; 04: StampAlbum, Cafe Directory, QuickReview, and Digital LoyaltyCard

**Status:** done

- [x] `BrewRecipeEngine` validates recipe invariants (positive dose/water, ordered pour stages) and computes brew ratio & total time
- [x] Taster can filter `CoffeeLot`s by roast level, brew method, flavor family, or search query and bookmark any lot as a `Stamp`
- [x] Taster can save new `BrewRecipe`s, copy formatted Persian recipe cards, and run a live countdown pouring timer
