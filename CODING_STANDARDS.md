# Bloomy Coding & Design Standards

## 1. Domain Vocabulary & Architecture
- Every domain type, function, route, and test name MUST match `GLOSSARY.md`. Avoid terms listed under `_Avoid_`.
- Design **deep modules**: hide rich domain logic (SCA palate scoring, exponential caffeine decay, loyalty threshold rules, story dynamic theming) behind small, cohesive interfaces.
- **No shallow pass-through wrappers**: if a module only forwards calls without enforcing invariants or hiding complexity, delete it.
- **Explicit dependency injection at seams**: core domain modules and the application facade accept their `BloomyStore` adapter and clock (`now`) as parameters rather than instantiating globals or calling `Date.now()` deep inside business logic.

## 2. TypeScript & Data Integrity
- Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`). Never use `any` or unsafe type casts where runtime validation belongs.
- Validate all external inputs (HTTP API request bodies, query params) at the route boundary using `zod` schemas before passing typed values into the application seam.
- Return typed domain results or explicit domain errors; never leak raw database exceptions to API clients.

## 3. Testing Discipline (TDD at Seams)
- Tests verify **external behavior through public seams**, never internal helpers or private implementation details.
- Assertions MUST use independent worked examples or spec literals — never recompute the formula inside the test (no tautological assertions).
- Every domain invariant and every API/service vertical slice must have automated Vitest coverage that runs fast and deterministically with an injected clock and clean store adapter.

## 4. Visual System & Persian RTL Craft
- The application is **Persian RTL (`dir="rtl"`, `lang="fa"`)** using the `Peyda` font family exclusively for Persian UI. Format user-visible numbers with Persian digits (`۰-۹`).
- Strictly honor the approved Bloomy matte editorial palette:
  - Warm Matte Paper `#F6F3EC` and Paper Tone `#EDE8DD`
  - Deep Ink `#171615`, Muted Ink `#6F6962`, Faint Ink `#A69F96`
  - Matte Charcoal `#151413` and Charcoal Tone `#23211F`
  - Sharp Japanese Red `#E61919` (primary accent & stamp ink)
- **Hard design prohibitions** (calibrated directly by the user):
  - NO frosted glass / `backdrop-blur` liquid-glass panels
  - NO decorative green accents
  - NO arch (`طاق`) frames
  - NO harsh 1px grid divider clutter between cards; use tonal surfaces and generous matte breathing room instead
  - NO oversized brand watermarks on exported `StoryArtifact` graphics; keep branding as a subtle gallery signature.
