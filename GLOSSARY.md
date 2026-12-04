# Bloomy

A Persian specialty coffee companion that matches tasters to Iranian roasteries and cafes, tracks personal caffeine decay, collects favorite coffees and loyalty marks as stamps, records brewing recipes, generates collectible social stories, publishes coffee education, and supports B2B roastery workflows.

## Language

### Tasting & Discovery

**Taster**:
A person using Bloomy to discover coffees, log drinks, collect stamps, and share stories.
_Avoid_: User, customer, account, client

**TasteQuiz**:
A short SCA-inspired set of taste questions answered by a **Taster** to calibrate their preferences.
_Avoid_: Survey, onboarding form, questionnaire

**PalateProfile**:
The calibrated flavor vector (acidity, sweetness, body, roast intensity, flavor families, and preferred brew method) derived from a **TasteQuiz**.
_Avoid_: Preferences, quiz result, taste settings

**Roastery**:
An Iranian specialty coffee roaster that produces one or more **CoffeeLot** offerings.
_Avoid_: Vendor, seller, shop, brand

**CoffeeLot**:
A specific roasted coffee release from a **Roastery** with origin, process, roast level, flavor notes, altitude, and tasting profile.
_Avoid_: Bean, product, coffee item

**TasteMatch**:
A ranked pairing between a **PalateProfile** and a **CoffeeLot** or **Cafe**, carrying a match percentage and human-readable tasting rationale.
_Avoid_: Recommendation, suggestion, score

**Cafe**:
A physical specialty coffee shop with location, signature drinks, atmosphere tags, loyalty perks, and community **QuickReview** ratings.
_Avoid_: Venue, place, coffee shop

**QuickReview**:
A frictionless rating (positive or negative, plus optional short note) left by a **Taster** on a **Cafe** or **Roastery**.
_Avoid_: Comment, feedback, testimonial

### Habits & Caffeine

**DrinkLog**:
A recorded beverage consumed by a **Taster** at a specific timestamp, carrying beverage type, estimated caffeine in milligrams, and optional **CoffeeLot** or **Cafe** link.
_Avoid_: Intake, entry, coffee record

**CaffeineCurve**:
The personal exponential decay projection computed from a **Taster**'s recent **DrinkLog** entries, half-life hours, and sleep-safety threshold.
_Avoid_: Decay chart, tracker, caffeine graph

### Collecting & Loyalty

**Stamp**:
A collectible perforated visual mark saved when a **Taster** bookmarks a **CoffeeLot** or **Cafe**.
_Avoid_: Bookmark, favorite, saved item

**StampAlbum**:
A **Taster**'s personal notebook holding every collected **Stamp**.
_Avoid_: Wishlist, saved list, favorites tab

**LoyaltyCard**:
A digital punch-card belonging to a **Taster** at a **Cafe**, where each verified coffee story or visit adds a mark toward milestone rewards (such as discount on 3rd, free cup on 5th, two free cups on 10th).
_Avoid_: Punch card, rewards card, membership

### Brewing & Sharing

**BrewRecipe**:
A repeatable extraction formula specifying brew method, dose, water volume, grind size, water temperature, and timed pouring steps, saveable and shareable by a **Taster**.
_Avoid_: Guide, timer, instructions

**StoryArtifact**:
A 9:16 collectible visual object (Museum Stamp, Tokyo Tasting Ticket, Japanese Cafe Receipt, Bloomy Blend, or Monthly Wrapped) generated from a **Taster**'s coffee moment for Instagram Stories, with optional transparent sticker export.
_Avoid_: Template, share image, promo banner

### Magazine & Advanced B2B

**MagazineArticle**:
An editorial brewing guide or specialty coffee news piece published inside Bloomy for learning and discovery.
_Avoid_: Blog post, tutorial

**RoastProfileProposal**:
A time-temperature curve proposal submitted by a professional **Taster** (barista, roaster, or QC specialist) to a **Roastery** in Advanced Mode.
_Avoid_: Roast request, B2B note

**GreenBeanLot**:
An unroasted coffee harvest available for direct sourcing in Advanced Mode with moisture, screen size, origin, and supplier contact.
_Avoid_: Raw bean, wholesale bean

**RestockOrder**:
A B2B supply and restock CRM record tracking buyer, **CoffeeLot** or **GreenBeanLot**, quantity in kilograms, and fulfillment status.
_Avoid_: CRM ticket, wholesale cart
