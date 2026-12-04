# 06: Viral Story Studio (5 Collectible Artifacts & PNG/Transparent Export)

**What to build:** Deliver the `+` Story Studio triggered from the floating bottom dock, powered by `StoryArtifactEngine` (dynamic palette from flavor notes, Spotify-style rarity/identity copy, two-taster Bloomy Blend compatibility, Monthly Wrapped summary) and a high-res 1080×1920 Canvas exporter for all 5 collectible designs (Museum Stamp, Tokyo Tasting Ticket, Japanese Cafe Receipt, Bloomy Blend, Monthly Wrapped) plus Transparent PNG Sticker export and automatic `LoyaltyCard` stamping when tagging a `Cafe`.

**Blocked by:** 02: Onboarding, SCA TasteQuiz, and TasteMatch Engine; 04: StampAlbum, Cafe Directory, QuickReview, and Digital LoyaltyCard

**Status:** done

- [x] `StoryArtifactEngine` computes deterministic dynamic palettes, identity/rarity titles, and two-taster Bloomy Blend percentage tested via TDD
- [x] Taster can pick/upload a coffee photo, switch between all 5 templates, toggle Transparent PNG Sticker mode, and download/share a crisp 1080×1920 PNG without loud brand logos
- [x] Exporting/sharing a story tagged with a `Cafe` optionally awards a verified stamp on that cafe's `LoyaltyCard`
