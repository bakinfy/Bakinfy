# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **First-time & returning Varanasi B2C consumers:** Evaluating whether BAKINFY matches occasion, quality, eggless purity, and delivery/refund transparency before navigating to `shop.bakinfy.com` or requesting a custom-cake enquiry.
2. **Prospective B2B wholesale buyers:** Varanasi cafés, restaurants, hotels, retailers, wholesalers, event planners, and corporate buyers evaluating central-kitchen consistency before applying at `shop.bakinfy.com/wholesale`.
3. **Compliance, support, and local discovery visitors:** Seeking verified contact channels, canonical policy status (`/policies/*`), FAQ answers, or physical outlet discovery (`locations.bakinfy.com`).

## Product Purpose

`www.bakinfy.com` is the **Corporate** surface in BAKINFY's four-application Unified Digital Ecosystem (`www`, `shop`, `admin`, `locations`). Its job is to communicate BAKINFY's 100% eggless central-kitchen standard in Varanasi with editorial clarity, provide an honest contact and policy hub, and route buyers cleanly to Commerce (`shop.bakinfy.com`) and Locations (`locations.bakinfy.com`) without owning cart, checkout, prices, accounts, or outlet management.

## Positioning

A 100% eggless, Varanasi-baked central-kitchen craft bakery that separates editorial trust (`www.bakinfy.com`) from commerce operations (`shop.bakinfy.com`) and refuses fabricated urgency, fake reviews, unverified kitchen claims, or guessed policies.

## Operating Context

- Public, completely anonymous web application (`en-IN`, Asia/Kolkata context) accessed across mobile (`320px`–`390px`), tablet (`768px`), and desktop (`1024px`–`1440px+`) viewports.
- Cross-application journeys to Shop, Custom Cakes, Wholesale, and Locations execute as standard canonical anchor links without URL tokens or shared client state.

## Capabilities and Constraints

- **Nine canonical P0 routes on `www.bakinfy.com`:**
  - `/` (`PG-PUB-01`): Brand homepage, verified proposition, product-range overview (linking to Shop without pricing), eggless statement, custom-cake & wholesale routes, story summary, policy links.
  - `/about` (`PG-PUB-09`): Brand and company story.
  - `/our-kitchen` (`PG-PUB-10`): Central-kitchen production principles and verified standards.
  - `/contact` (`PG-PUB-11`): Abuse-protected contact intake form (honeypot + server validation) and honest channel status.
  - `/faq` (`PG-PUB-12`): Topic-indexed accessible disclosure Q&A.
  - `/policies/shipping-delivery`, `/policies/cancellation-refund`, `/policies/privacy`, `/policies/terms` (`PG-PUB-13`): Canonical policy pages with sticky/collapsible TOC and explicit pre-finalisation `noindex` status while legal prose is `TBD`.
- **Hard boundaries:**
  - Zero cart, checkout, product pricing, SKU counts, inventory claims, or user authentication (`ADR-006` remains `Proposed`).
  - Zero P1 `/careers` or `/blog` empty routes shipped in M3.
  - **Explicit `TBD` / undecided facts (must NOT be invented):** licensed bakery/kitchen photography, approved contact phone/email/street address, shipping zones/fees/cutoffs, cancellation/refund eligibility windows, legal privacy/terms prose, SLA response times, regulatory licence numbers, and final approval of the provisional tagline *"The Art of Fine Baking."*

## Brand Commitments

- **Brand Name:** BAKINFY (`100% Eggless Bakery · Varanasi, India`)
- **Provisional Tagline (pending founder sign-off):** *"The Art of Fine Baking."*
- **Approved Palette:** Deep Navy (`#182D71`), Champagne Gold (`#C6A66B`), Warm Ivory (`#F7F2E8`), Espresso Cocoa (`#563B32`), Warm Biscuit (`#D5B99A`), Warm Caramel (`#A66C4C`), Elevated White (`#FFFFFF`).
- **Approved Typography:** `Cormorant Garamond` (editorial display serif, with serif fallbacks), `Geist Sans` (UI & body), `Geist Mono` (order/enquiry references & technical metadata only).

## Evidence on Hand

- Canonical architecture, route, wireframe, and design system docs: `docs/00`–`docs/61`.
- Monorepo token and accessible primitive packages: `packages/design-tokens`, `packages/ui`, `packages/utilities`, `packages/validation`.
- **Absences that must NOT be fabricated:** original BAKINFY food/kitchen photography, customer testimonials, awards, nutrition/allergen lab certificates, and finalized contact/policy values.

## Product Principles

1. **Honesty over filler:** Publish only confirmed bakery facts and explicitly mark pending policies, contact channels, or photography as being finalised (`noindex` on draft policies).
2. **One eggless truth:** Frame 100% eggless crafting as an intentional standard, never an apology or medical claim.
3. **Single-purpose surface ownership:** Route purchase, wholesale application, and outlet lookup decisively to `shop.bakinfy.com` and `locations.bakinfy.com`.
4. **Restraint and legibility:** Editorial pacing with generous whitespace rather than promotional clutter, urgent countdowns, or card boilerplate.

## Accessibility & Inclusion

- Target **WCAG 2.2 AA** across every route from `320px` to `1440px+`.
- Semantic landmarks, single `<h1>` per page, logical heading order, `44px × 44px` preferred interactive targets, `>= 16px` mobile inputs to prevent browser zoom, high-contrast Navy/Cocoa on Ivory/White (`navy` text on `gold`), visible keyboard focus rings, and strict `prefers-reduced-motion` support.
