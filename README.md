# Bloomy (بلومی)

A mobile-first Persian RTL specialty coffee discovery, caffeine half-life tracking, stamp collecting, digital loyalty, brewing recipe, viral story studio, coffee magazine, and B2B roastery platform.

Built with **Next.js (App Router)**, **TypeScript (strict)**, **Tailwind CSS**, **Vitest**, and **SQLite (`node:sqlite`)** using deep-module architecture and TDD seams.

## Features

- **Vertical-Gesture Onboarding & Floating Matte Dock**: Persian RTL (`Peyda` typography, warm matte paper `#F6F3EC`, ink `#171615`, sharp Japanese red `#E61919`).
- **SCA Taste Quiz & Taste Match**: 5-step palate calibration matching Iranian specialty roasteries (`CoffeeLot`s) and `Cafe`s with Persian tasting rationales.
- **Caffeine Half-Life Curve & Drink Calendar**: Exponential decay model (`C(t) = Σ dose · 0.5^((t - tᵢ) / halfLife)`), 25-point hourly projection, sleep-safety threshold, and monthly cup calendar.
- **Perforated Stamp Album**: Save favorite coffees and cafes as collectible perforated stamps.
- **Coffee/Roastery Directory & Timed Brew Recipes**: Filter by roast, brew method, flavor family, or search; create, edit, share, and run live step-by-step pour timers.
- **Cafe Directory, 1-Tap Quick Reviews & Digital Loyalty Cards**: Frictionless positive/negative ratings + 10-slot digital loyalty stamp cards with milestone rewards (3rd discount, 5th free cup, 10th two free cups) and 2-hour anti-abuse cooldowns.
- **Viral Story Studio (`+`)**: 5 collectible 1080×1920 PNG designs (*Museum Stamp*, *Tokyo Tasting Ticket*, *Japanese Cafe Receipt*, *Bloomy Blend*, *Monthly Coffee Wrapped*) with dynamic flavor palettes, optional Transparent PNG Sticker export, and Web Share API support.
- **Coffee Magazine & Advanced B2B Mode**: Editorial brewing guides plus gated B2B tools (`RoastProfileProposal` curve editor, `GreenBeanLot` sample/bulk sourcing, and `RestockOrder` CRM).

## Getting Started

Requirements: **Node.js 22.5+** (tested on Node 26 with built-in `node:sqlite`) and **pnpm 9+**.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification & Tests

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Engineering Docs

- [AGENTS.md](./AGENTS.md)
- [GLOSSARY.md](./GLOSSARY.md)
- [CODING_STANDARDS.md](./CODING_STANDARDS.md)
- [Architecture Decision Records](./docs/adr/)
