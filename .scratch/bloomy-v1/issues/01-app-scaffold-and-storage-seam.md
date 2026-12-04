# 01: App Scaffold, Visual Tokens, and Storage Seam

**What to build:** Stand up the mobile-first Persian RTL Next.js App Router PWA shell with the approved matte paper (`#F6F3EC`), ink (`#171615`), Japanese red (`#E61919`), and `Peyda` font tokens, copy curated photography and 3D assets into `public/media/`, configure Vitest + strict TypeScript, and build the `BloomyStore` storage seam (`MemoryBloomyStore` + `SqliteBloomyStore` via `node:sqlite`) pre-seeded with realistic Iranian specialty `Roastery`, `CoffeeLot`, `Cafe`, `BrewRecipe`, `MagazineArticle`, and `GreenBeanLot` records.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Next.js App Router + TypeScript (`strict`, `noUncheckedIndexedAccess`) + Tailwind CSS + Vitest + Zod configured and passing baseline checks
- [x] `Peyda` fonts and media assets served locally; root layout uses `dir="rtl"` and `lang="fa"` with approved matte tokens and PWA manifest
- [x] `BloomyStore` interface implemented by both `MemoryBloomyStore` and `SqliteBloomyStore`, passing a shared contract test suite
- [x] Guest-first `bloomy_taster_id` session helper resolves or creates a Taster cleanly
