# 02: Onboarding, SCA TasteQuiz, and TasteMatch Engine

**What to build:** Deliver the vertical-gesture onboarding flow ("بلومی برات چیکار می‌کنه؟" → "طبق سلیقت بهت قهوه معرفی می‌کنه!" → floating nav hints), the 5-step SCA-inspired `TasteQuiz`, the deterministic `PalateEngine` scoring Iranian `CoffeeLot`s and `Cafe`s into ranked `TasteMatch` results with Persian tasting rationale, persistence via `BloomyService`, and the interactive mobile UI.

**Blocked by:** 01: App Scaffold, Visual Tokens, and Storage Seam

**Status:** done

- [x] `PalateEngine` derives normalized `PalateProfile` vectors and deterministic `TasteMatch` percentages (`0..100`) tested with independent worked examples
- [x] Completing onboarding and submitting a `TasteQuiz` persists via `BloomyService` and API routes
- [x] Taster can swipe/scroll onboarding, complete or retake `TasteQuiz`, and inspect ranked `CoffeeLot` and `Cafe` matches
