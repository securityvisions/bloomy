# 07: Magazine & Education, Advanced B2B Mode, and Unified Matte Navigation

**What to build:** Deliver the Persian specialty coffee `MagazineArticle` section (with category filtering and links to `BrewRecipe`s), `Advanced Mode` for baristas/roasters/QC (`RoastProfileProposal` submission with time-temperature points, `GreenBeanLot` direct sourcing directory, and `RestockOrder` CRM creation & status updates), and ensure the floating matte navigation bar cleanly connects all 14 screens end-to-end.

**Blocked by:** 01: App Scaffold, Visual Tokens, and Storage Seam; 05: Coffee & Roastery Discovery and Timed BrewRecipes

**Status:** done

- [x] `BloomyService` persists `RoastProfileProposal`s and `RestockOrder` CRM lifecycle transitions (`pending` → `confirmed` → `shipped`), verified by TDD tests
- [x] Taster can browse and read `MagazineArticle`s by category and jump directly to linked brewing recipes
- [x] Professional Taster can toggle Advanced Mode to design/submit roast profiles, inspect green bean lots, and manage restock orders
