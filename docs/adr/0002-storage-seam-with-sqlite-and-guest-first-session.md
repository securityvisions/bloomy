# Storage Seam with SQLite and Guest-First Session

We chose a guest-first anonymous session backed by local SQLite (via Node's built-in `node:sqlite` / clean repository adapter behind a single `BloomyStore` seam) rather than requiring phone/OTP registration upfront or locking directly to a remote cloud database.

## Considered Options

- **Mandatory Auth + Postgres**: Adds signup friction before the TasteQuiz (hurting first-session conversion) and requires external DB provisioning to run or test the app.
- **Browser `localStorage` only**: Zero server state, making multi-user QuickReviews, Cafe loyalty verification, and B2B RestockOrders impossible to persist cleanly server-side.

## Consequences

- First-time Tasters enter Onboarding and the TasteQuiz immediately; a signed HTTP-only `bloomy_taster_id` cookie binds their server-side state seamlessly.
- Every domain workflow runs through a single `BloomyStore` interface with two real adapters: `SqliteBloomyStore` for production/dev and `MemoryBloomyStore` for millisecond deterministic TDD tests.
- Moving to Postgres later requires writing one adapter at the `BloomyStore` seam with zero changes to domain logic or UI routes.
