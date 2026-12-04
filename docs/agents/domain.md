# Domain Docs

How the engineering skills consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root.
- **`docs/adr/`**: read ADRs that touch the area you are working in.

## File structure

Single-context repo:

```
/
├── GLOSSARY.md
├── CODING_STANDARDS.md
├── docs/adr/
│   ├── 0001-mobile-first-rtl-pwa-over-native.md
│   └── 0002-storage-seam-with-sqlite-and-guest-first-session.md
└── app/ (Next.js App Router + src/ domain modules)
```

## Use the glossary's vocabulary

When code, tests, tickets, or docs name a domain concept, use the exact term defined in `GLOSSARY.md`. Do not drift to synonyms listed under `_Avoid_`.

## Flag ADR conflicts

If a change contradicts an existing ADR, surface it explicitly and supersede the ADR rather than silently drifting.
