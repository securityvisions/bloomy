# Spec: Bloomy v1 — Persian Specialty Coffee Companion App

Status: ready-for-agent

## Problem Statement

Specialty coffee drinkers in Iran frequently buy roasted coffees or visit cafes that do not match their palate, because menus rely on opaque tasting jargon instead of personal flavor calibration. Once they find coffees they love, they have no unified place to keep favorite coffees and cafes (like collectible stamps), track when caffeine will leave their body before sleep, save repeatable brewing recipes, replace easily-lost paper cafe loyalty cards, or share tasteful coffee stories to Instagram without slapping an ugly brand logo on their photo. Meanwhile, professional tasters (baristas, roasters, QC specialists) lack a direct channel to propose roast profiles, source green beans, and track restock orders.

## Solution

Build **Bloomy**, a mobile-first Persian RTL Progressive Web App faithful to the approved matte editorial design system (`Peyda` typography, warm matte paper `#F6F3EC`, ink `#171615`, sharp Japanese red `#E61919`, flush matte floating navigation dock with 4 primary icons — Stamp Album, Coffee/Roastery Database, Cafes, Taste Quiz Home — plus the central `+` Story Studio trigger). Bloomy guides tasters through vertical-gesture onboarding and a 5-step SCA-inspired `TasteQuiz`, computes ranked `TasteMatch` pairings against Iranian `Roastery` `CoffeeLot`s and `Cafe`s, models personal exponential `CaffeineCurve` half-life against sleep windows, saves favorites into a perforated `StampAlbum`, links photo-story actions to a digital `LoyaltyCard` (3rd discount, 5th free cup, 10th two free cups), records and runs timed `BrewRecipe`s, renders exportable 1080×1920 PNG & transparent PNG sticker `StoryArtifact`s (Museum Stamp, Tokyo Tasting Ticket, Japanese Cafe Receipt, Bloomy Blend, and Monthly Wrapped with dynamic color & identity copy), publishes a Persian coffee `MagazineArticle` section, and unlocks an `Advanced Mode` for `RoastProfileProposal`, `GreenBeanLot`, and `RestockOrder` B2B CRM workflows.

## User Stories

1. As a first-time **Taster**, I want to open Bloomy and swipe or scroll vertically through a tactile two-step onboarding intro ("بلومی برات چیکار می‌کنه؟" → "طبق سلیقت بهت قهوه معرفی می‌کنه!") followed by interactive navigation hints, so that I immediately understand the app's core promise and floating bar without a login wall.
2. As a **Taster**, I want to answer a short SCA-inspired **TasteQuiz** (preferred brew method, acidity tolerance, sweetness/flavor family, body preference, and milk/black habit), so that Bloomy builds my calibrated **PalateProfile**.
3. As a **Taster**, I want to receive ranked **TasteMatch** pairings for Iranian **Roastery** **CoffeeLot**s (with match percentage, tasting notes, origin/process/altitude, and plain-Persian explanation) and matching **Cafe**s, so that I buy coffees I genuinely enjoy.
4. As a **Taster**, I want to retake or fine-tune my **TasteQuiz** at any time, so that my **PalateProfile** evolves with my taste.
5. As a **Taster**, I want to log any coffee or tea I drink as a **DrinkLog** (choosing beverage type, optional **CoffeeLot** or **Cafe**, and time consumed) and see a monthly visual drink calendar, so that I can observe my daily coffee habits.
6. As a **Taster**, I want Bloomy to calculate my live **CaffeineCurve** using exponential half-life decay (adjustable personal half-life hours and bedtime target), showing current active caffeine in mg, milestone drop points, and whether another cup right now would disrupt my sleep, so that I time my afternoon coffee smartly.
7. As a **Taster**, I want to bookmark any **CoffeeLot** or **Cafe** as a perforated collectible **Stamp** inside my **StampAlbum**, filter between coffee and cafe stamps, and remove stamps when desired, so that my favorites feel like a tactile collector's notebook.
8. As a **Taster**, I want to browse and filter the Iranian **Roastery** and **CoffeeLot** directory by roast level, brew method, flavor family, or search text, so that I can explore local specialty roasters.
9. As a **Taster**, I want to create, save, edit, share, and run a timed step-by-step **BrewRecipe** (method, dose in grams, water volume, ratio, grind size, temperature, and pour schedule with interactive brew timer), so that I can reproduce great extractions at home.
10. As a **Taster**, I want to browse **Cafe**s, filter by city/district or brew vibe, and submit a frictionless one-tap **QuickReview** (positive/negative plus optional short note) on any **Cafe** or **Roastery**, so that community ratings stay honest and effortless.
11. As a **Taster**, I want a digital **LoyaltyCard** per participating **Cafe** that earns a verified digital stamp whenever I log/share a coffee story from that cafe (or enter a cafe check-in code), automatically unlocking milestone rewards at 3, 5, and 10 stamps and allowing reward redemption, so that paper punch cards never get lost or forged.
12. As a **Taster**, I want to tap the `+` button from the floating navigation bar to open Story Studio, pick or upload a photo of my coffee, choose from 5 gallery-grade **StoryArtifact** designs (Museum Stamp, Tokyo Tasting Ticket, Japanese Cafe Receipt, Bloomy Blend two-person match, and Monthly Coffee Wrapped) with dynamic palette derived from the coffee's flavor notes and Spotify-style identity copy, toggle Transparent PNG Sticker mode, and download/share a crisp 1080×1920 PNG without ugly promotional watermarks.
13. As a **Taster**, I want to read Persian specialty coffee **MagazineArticle** guides and news inside the Education section, filter by category (Brewing, Origin, News), and jump directly to linked **BrewRecipe**s, so that I learn how to brew the coffee I bought.
14. As a professional **Taster** (barista, roaster, or QC specialist), I want to toggle **Advanced Mode** to submit a time-temperature **RoastProfileProposal** to a listed **Roastery**, browse and request samples from **GreenBeanLot** suppliers, and create/update **RestockOrder** records in a Supply & Restock CRM view, so that Bloomy serves the B2B Iranian coffee supply chain as well.

## Implementation Decisions

- **Platform & Runtime**: Mobile-first Persian RTL Next.js App Router PWA with TypeScript (strict mode) and Tailwind CSS, copying curated fonts (`Peyda`) and photography/cutouts from the existing design workspace into static assets.
- **Deep Domain Modules (Pure, Deterministic)**:
  - **Palate Engine**: Maps `TasteQuiz` answers into a normalized `PalateProfile` vector and scores `CoffeeLot`s and `Cafe`s via weighted multi-axis affinity (flavor family overlap, acidity/body/roast alignment, brew method compatibility), producing deterministic `TasteMatch` percentages (`0..100`) and concise Persian tasting rationales.
  - **Caffeine Engine**: Computes active caffeine in milligrams at any timestamp using standard exponential decay `C(t) = Σ dose_i * 0.5^((t - t_i) / halfLifeHours)`, produces hourly projection points across a 24-hour window, computes sleep-time residual mg against a personal threshold (default `50mg` at bedtime), and answers "is it safe to drink X mg right now?".
  - **Loyalty & Stamp Engine**: Enforces idempotent `StampAlbum` bookmarking, computes `LoyaltyCard` progression across milestones (`3` = ۱۵٪ تخفیف, `5` = ۱ قهوه رایگان, `10` = ۲ قهوه رایگان), enforces cooldown/duplicate guardrails per cafe check-in, and handles reward redemption without corrupting total lifetime stamps.
  - **Brew Recipe Engine**: Validates extraction parameters (dose, water, grind, temperature, ordered non-overlapping pour steps), computes brew ratio and total extraction duration, and serializes clean shareable recipe summaries.
  - **Story Artifact Engine**: Computes dynamic color palettes from `CoffeeLot` flavor families (fruity/floral → warm crimson-coral, chocolate/caramel → deep amber-espresso, cold/citrus → matte ivory-cobalt), generates identity/rarity copy from a `Taster`'s history, calculates two-taster `Bloomy Blend` compatibility, and provides a deterministic Canvas renderer exporting 1080×1920 PNG and transparent PNG sticker overlays.
- **Single Application Seam (`BloomyService`) & Storage Seam (`BloomyStore`)**:
  - All stateful workflows (onboarding state, quiz submission, drink logging, stamping, quick reviews, loyalty check-in/redemption, recipe CRUD, B2B proposals & restock CRM) go through one cohesive `BloomyService` accepting `{ store: BloomyStore, now: () => Date }`.
  - Two concrete adapters implement `BloomyStore`: `SqliteBloomyStore` (backed by Node's built-in `node:sqlite`, pre-seeded idempotently with authentic Iranian specialty roasteries, coffee lots, cafes, recipes, magazine articles, and green bean lots) and `MemoryBloomyStore` (used in tests).
  - Guest-first session: HTTP API routes read/issue an HTTP-only `bloomy_taster_id` cookie so first-time Tasters persist state immediately with zero signup friction.
- **Navigation & Visual Fidelity**:
  - Floating bottom matte navigation bar matching the approved design: 4 primary destinations — `تمبرها` (Stamp Album), `قهوه‌ها` (Coffee & Roastery Discovery + Recipes), `کافه‌ها` (Cafes + Quick Reviews + Loyalty), `خانه` (Taste Quiz + Match + Caffeine + Calendar + shortcuts to Magazine & Advanced Mode) — plus central vermilion `+` button opening Story Studio.
  - Pure `Peyda` typography, warm matte paper `#F6F3EC`, ink `#171615`, sharp Japanese red `#E61919`, matte charcoal `#151413`; zero frosted glass, zero decorative green, zero arches, zero harsh divider clutter.

## Testing Decisions

- **Pre-agreed Testing Seams**:
  1. **Domain Engines Seam** (`PalateEngine`, `CaffeineEngine`, `LoyaltyEngine`, `StoryArtifactEngine`): catches math/scoring regressions, pharmacokinetic decay edge cases, milestone/redemption bugs, dynamic palette/blend calculations; misses HTTP serialization and SQLite persistence.
  2. **`BloomyService` Application Seam** (tested against both `MemoryBloomyStore` and real `SqliteBloomyStore` with `:memory:`): catches end-to-end state transitions across quiz → match → stamp → drink log → caffeine curve → story check-in → loyalty reward → recipe → quick review → B2B CRM persistence; misses browser DOM rendering.
  3. **API Boundary Seam** (Zod validation + HTTP handler contracts): catches invalid payloads, cookie session binding, and clean error envelopes.
- **Test Quality Bar**: Every assertion uses independent worked examples or spec literals (e.g., 100mg logged at 11:00 with 5h half-life must equal 50mg at 16:00 and 25mg at 21:00; 3rd stamp unlocks 15% discount, 5th unlocks 1 free cup, 10th unlocks 2 free cups). No mocking of internal collaborators, no assertions on private helpers.

## Out of Scope

- Native iOS/Android App Store packaging (covered by ADR-0001 PWA strategy).
- Real payment gateway integration (Shaparak/Zarinpal) or SMS OTP verification for v1.
- Live Instagram Graph API direct publishing (v1 exports crisp 1080×1920 PNG / Transparent PNG + native Web Share API for one-tap handoff to Instagram Stories).

## Further Notes

- All Iranian roastery names, coffee lots, cafes, and magazine pieces are richly curated realistic Persian specialty coffee seed data ready to be swapped or expanded via the SQLite store.
