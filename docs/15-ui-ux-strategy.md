# 15 — UI/UX Strategy

> Status: Phase 02 UI/UX baseline approved (founder, 2026-11-19) and extended by the founder-approved UDE amendment (2026-11-20). Documentation only — no UI is implemented, no route exists, and no catalogue, price, MOQ, delivery or policy value in this document is live.
>
> Scope authority: `docs/00`–`docs/14`, the UDE set `docs/24`–`docs/28` and the Phase 03 technical blueprint `docs/29`–`docs/45`, with founder-approved decisions separated from technical recommendations. Where this document and an earlier canonical document differ, the earlier approved document governs until the difference is recorded in `docs/13` and `docs/14`.
>
> Brand elements marked **PROVISIONAL** are design proposals awaiting founder approval. They are not approved brand assets.

## 1. Document control

| Item | Value |
| --- | --- |
| Phase | 02 — UI/UX design specification |
| Predecessor | Phase 01 documentation baseline, approved 2026-11-19 |
| Design set | `15`–`23` (this document is the entry point) |
| Implementation status | Not started; no component, route, migration, integration or asset is built |
| Requirement source | 49 stable original P0 IDs + 4 founder-approved Locations P0 IDs in `docs/01-product-requirements.md` |
| Route source | Canonical host-qualified route map in `docs/02-information-architecture.md` (62 routes after amendment) |
| Acceptance source | `AC-*`/`T-*` catalogue in `docs/11-quality-assurance-and-testing.md` |
| Design acceptance | `docs/23-ui-ux-acceptance-criteria.md` |
| Open decisions | `docs/13-open-decisions-and-assumptions.md` |

### 1.1 What this phase decides

- The visual and interaction direction for Corporate, B2C, B2B, Admin and Locations.
- How the brand behaves across four applications without becoming four brands.
- Page composition, component anatomy, interaction rules, responsive rules and accessibility obligations.
- How design work is judged acceptable before implementation.

### 1.2 What this phase does not decide

Commercial values, catalogue content, delivery areas or fees, MOQ, tier boundaries, tax treatment, quote validity, policy wording, the admin role matrix, provider configuration beyond Razorpay, or the final brand identity. These remain open in `docs/13` and must not be inferred from a mock-up. Guest checkout/optional accounts, B2B membership access, price precedence, Razorpay selection and the confirmed state machines are no longer open.

### 1.3 Approved, provisional and pending

| Element | Status | Consequence |
| --- | --- | --- |
| Palette: navy, gold, ivory, cocoa, biscuit, caramel, white | Approved (Phase 01) | May be used as specified, subject to contrast rules |
| "100% eggless bakery", Varanasi launch, one central kitchen | Approved | May be stated as product truth |
| B2C + B2B, custom-cake enquiry, configurable slot selection, admin content/pricing/quote management | Approved scope | May be designed in full |
| Guest checkout, optional customer accounts, B2B approved-membership access, secure quote links | **CONFIRMED (Phase 02.1)** | Design guest verification, account quote and business quote states; never expose data from a number/reference alone |
| Razorpay, separated order/payment/fulfilment states, confirmed quote states | **CONFIRMED (Phase 02.1)** | Design the exact state labels and transitions; do not invent provider instruments or policy values |
| B2B price precedence: active override > applicable tier > base wholesale, no stacking | **CONFIRMED (Phase 02.1)** | Show applied source and validity; reject ambiguous configurations |
| Admin usable from 320px | **CONFIRMED (Phase 02.1)** | Collapsible nav, single-column forms, record cards, labelled 2D table scroll only |
| Four applications: Corporate, Commerce, Admin, Locations on four hosts | **CONFIRMED (UDE, founder-approved 2026-11-20)** | One brand system, four independent shells; no shared client state or blanket cookie |
| Locations outlet/city experiences | **CONFIRMED (UDE, founder-approved 2026-11-20)** | Design truthful discovery and Admin publication; no invented hours/services/delivery claims |
| Tagline "The Art of Fine Baking." | **Provisional** | Use in compositions only with a visible provisional marker until approved |
| Logo/wordmark | **Pending** | Use a text wordmark placeholder; never fabricate a final mark |
| Display typeface and licence | **Pending** (Cormorant Garamond recommended) | Type scale is specified by role and size, not by final family |
| Photography | **Pending** | Specify art direction and ratios only; no stock or competitor imagery |
| Status colours | **Provisional**, contrast-tested in `docs/16` | Require founder sign-off before production forms |
| Container, grid, spacing, radius, elevation | Design decision in `docs/16` | Consistent with existing tokens in `app/globals.css` |
| Product names, categories beyond the five confirmed, prices, MOQ, tiers | **TBD** | Placeholders must be labelled as such in any artefact |

## 2. Design mandate

BAKINFY sells a premium product in a market crowded with either generic ecommerce templates or imitation-European patisserie styling. The experience must earn premium perception through **restraint, material honesty and operational precision**, not through decoration, gold gradients or luxury clichés.

The design must simultaneously satisfy four commercial jobs:

1. **Introduce the brand** and route visitors honestly to commerce, wholesale and locations.
2. **Convert a first-time visitor** who is buying a cake for an occasion and needs confidence, clarity and a believable delivery promise.
3. **Retain a business buyer** who needs repeatable pricing, quantity clarity and fast reordering without marketing noise.
4. **Let a small team run the business** without a developer, and without accidentally publishing something untrue or unpriced.

One design system, four temperaments:

| Surface | Temperament | Test |
| --- | --- | --- |
| Corporate | Editorial, restrained, trustworthy | Does this read like a credible brand, not a sales funnel? |
| B2C storefront | Warm, editorial, appetising, calm | Would this feel right in a printed patisserie monograph? |
| B2B portal | Precise, commercial, efficient, still BAKINFY | Would a café owner trust this with a weekly order? |
| Admin | Quiet, dense, unambiguous, auditable | Can a tired operator avoid a mistake at 21:40? |
| Locations | Local, useful, factual, wayfinding-led | Can a visitor find a real outlet without a false promise? |

## 3. Design philosophy — "The Ivory Table" (PROVISIONAL)

The provisional art direction is named **The Ivory Table**: an ivory paper ground, navy ink, cocoa voice, champagne-gold hairlines, and photography as the only richly saturated element on the page.

Three materials drive every screen:

- **Paper** — ivory and white surfaces, generous margins, thin rules instead of boxes.
- **Ink** — navy for structure and action, cocoa for narrative, never grey-on-grey.
- **Finish** — gold used as a hairline, a tick, a single underline. Never as a field of colour behind small text, never as a gradient.

The result should read as a contemporary bakery with a point of view: precise, warm, and confident enough not to shout.

### 3.1 Design philosophy statements

1. **The product is the ornament.** Photography, product names and price do the persuasive work. Interface decoration is subordinate.
2. **Warmth is in the words and the light, not the bevels.** No glassmorphism, no glowing gradients, no drop-shadow stacks.
3. **One gold line per viewport.** A single gold accent (rule, tab indicator, badge outline) per screen region. If two compete, one is removed.
4. **Space is a premium signal.** Editorial sections breathe; operational screens compress deliberately. The difference is intentional, not inconsistent.
5. **Truth compounds trust.** Unverified claims, invented reviews, fake stock and countdown timers are prohibited. A missing fact is shown as unavailable, not filled with plausible copy.
6. **The next action is always obvious and never the only thing on screen.** Primary action, price and consequence are visible together.
7. **Nothing important happens on hover.** Every interaction has a keyboard, touch and screen-reader path.
8. **Calm at the edges, exact at the commit.** Browsing can be atmospheric; cart, checkout, quoting and admin commits are literal, itemised and reversible where the policy allows.

### 3.2 Anti-patterns (explicitly rejected)

- Gold gradients, gold body text, white text on gold.
- Full-bleed carousels that auto-advance.
- "Only 2 left", countdowns, fabricated reviews, award badges without evidence.
- Rounded-everything cards with heavy shadows.
- Icon-only navigation without labels.
- Modal-first checkout, or a checkout that hides totals until payment.
- Dashboard vanity charts that do not change an operator decision.
- Marketing language inside admin tables.

## 4. Brand experience principles

| ID | Principle | What it means in practice |
| --- | --- | --- |
| BX-01 | **Quiet confidence** | Short sentences, no superlatives, no exclamation marks. Premium is assumed, not asserted. |
| BX-02 | **Craft visible in detail** | Considered alignment, consistent image crops, correct INR formatting, no truncated prices or labels. |
| BX-03 | **Warm precision** | Hospitality in tone; exactness in quantities, dates, references and statuses. |
| BX-04 | **Eggless as fact** | "100% eggless" is a product truth shown as a quiet marker, never an apology, medical claim or allergen guarantee. |
| BX-05 | **One house, two doors** | B2C and B2B feel related but are never confused. The wholesale threshold is explicit and visually signposted. |
| BX-06 | **No borrowed luxury** | No imitation of another bakery's trade dress, copy, photography or layout. |
| BX-07 | **Hospitality in failure** | Error states explain what happened and what to do next, in the same warm voice as the rest of the site. |

### 4.1 Brand expression across surfaces

| Expression | Storefront | B2B | Admin |
| --- | --- | --- | --- |
| Display serif | Hero, section titles, product name on detail, pull quotes | Page title, quote document headings | Never in tables; page title only |
| Navy | Primary action, headings, links | Primary action, table headers, totals | Sidebar, primary action |
| Gold | Hairline rules, active tab, one badge outline | Section rules, "verified" marker outline | Focus ring accent only where safe; never status |
| Ivory | Page ground | Content ground | Content ground |
| Cocoa | Body copy, secondary text | Notes, helper text | Secondary metadata |
| Photography | Hero, category, product | Restrained; one editorial band | Product thumbnails only |

## 5. B2C experience principles

| ID | Principle | Implementation consequence |
| --- | --- | --- |
| C-01 | **Occasion-first discovery** | Homepage and category intros frame products by occasion and category, using only confirmed categories; no invented occasions or bundles. |
| C-02 | **Appetite before administration** | Image, name and price lead; badges, SKUs and metadata follow. |
| C-03 | **Price honesty** | Show the actual sellable price for the selected variant. "From" pricing only when a real variant range exists. No strikethrough unless a genuine approved promotion exists (P1). |
| C-04 | **Variant clarity** | Variant labels describe physical differences (size, flavour) in customer language, with price change announced before commitment. |
| C-05 | **Cart is a review, not a surprise** | Every cart line shows image, name, variant, unit price, quantity, line total and any availability warning. |
| C-06 | **Delivery truth** | Only admin-configured dates and slots are offered. If none exist, say so and provide a support path. Never substitute silently. |
| C-07 | **Custom cakes are a conversation** | The custom-cake page sells the process, not an instant purchase: enquiry, feasibility, quote, acceptance. |
| C-08 | **Guest dignity** | Guest and account flows must feel equally first-class. No forced account creation to view an order that the customer owns. |
| C-09 | **Mobile is the primary table** | The 375px composition is designed first, then expanded; the desktop layout is not a squeezed tablet. |
| C-10 | **Accessible indulgence** | The experience must remain appetising with images off, motion reduced and JavaScript partially unavailable. |

### 5.1 B2C hierarchy of persuasion

1. Is this the right kind of product for my occasion?
2. Does it look like what I want?
3. What exactly do I get, and what does it cost?
4. Can it arrive when I need it?
5. What happens if something goes wrong?

Each screen answers its assigned question and defers the rest. The product page does not attempt to answer delivery policy; it links to it.

## 6. B2B experience principles

| ID | Principle | Implementation consequence |
| --- | --- | --- |
| W-01 | **A desk, not a brochure** | The wholesale landing page sells credibility; the portal is a working tool with persistent context. |
| W-02 | **Eligibility is legible** | The landing page states who can apply, what verification involves and what happens after approval, without promising review times. |
| W-03 | **Price architecture is explainable** | Fixed wholesale, quantity tiers and negotiated pricing are explained as structures. Values remain configuration; no example price is invented. |
| W-04 | **MOQ is guidance before it is an error** | MOQ and quantity step are shown before the buyer types, then enforced inline and again on the server. |
| W-05 | **Applied price is attributable** | Each line shows the applied price and its source label under the confirmed precedence: active override > applicable tier > base wholesale. Sources never stack; ambiguous configuration is rejected rather than silently resolved. |
| W-06 | **Repeatability over novelty** | Past orders, saved quantities and quote history are first-class. Reorder revalidates rather than trusting history. |
| W-07 | **Tenant isolation is visible** | The business name and membership context are always present; switching business is explicit, never implicit. |
| W-08 | **Quote is a document** | A quote looks and behaves like a commercial document: lines, terms, validity, accept/decline, audit. |
| W-09 | **Dense but calm** | Tables prioritise scan order: product, pack, applied price, quantity, line total. Secondary metadata is available, not shouted. |
| W-10 | **No retail theatre** | No occasion banners, countdowns or consumer promotions inside the protected portal unless an approved B2B campaign exists. |

### 6.1 B2B trust chain

```mermaid
flowchart LR
  A[Public /wholesale] --> B[Apply]
  B --> C[Submitted]
  C --> D[Under review]
  D --> E{Decision}
  E -->|Approved| F[Protected catalogue]
  E -->|Needs information| G[Applicant supplies detail]
  G --> D
  E -->|Rejected| H[Reason shown]
  F --> I[Bulk order or quote]
  I --> J[Business orders and reorder]
```

The chain is shown as a horizontal stepper on the landing page and as a status timeline in the portal. Status names map exactly to `P0-B2B-03`.

## 7. Admin experience principles

| ID | Principle | Implementation consequence |
| --- | --- | --- |
| A-01 | **Operate, don't decorate** | No marketing imagery or brand storytelling inside admin. The sidebar, page title and primary action carry identity. |
| A-02 | **State is never ambiguous** | Draft/published/archived, order/payment/fulfilment, application status and quote status are text + icon, never colour alone. |
| A-03 | **Consequence before commit** | Publishing, price changes, approvals, quote conversion and status changes show what will change and require a reason where sensitive. |
| A-04 | **The table is the tool** | Filters, saved views, column clarity and keyboard access matter more than card layouts. |
| A-05 | **Unresolved data is a first-class state** | Missing policy, missing delivery configuration or missing commercial values appear as explicit notices, not silent defaults. Confirmed precedence is displayed, not flagged as unresolved. |
| A-06 | **Audit is part of the interface** | "Last changed by / when / why" is visible on sensitive records, not buried in a separate system. |
| A-07 | **No fake data** | Empty states never show sample orders, invented revenue or placeholder stock counts as if real. |
| A-08 | **Least privilege is visible** | Disabled actions explain the required role rather than disappearing without explanation. |
| A-09 | **Mobile is a supported operating mode** | Admin is usable from 320px: navigation collapses, forms become single-column, lists become record cards and only genuinely two-dimensional tables scroll horizontally with a visible label. Critical actions remain reachable. |
| A-10 | **Recoverable by design** | Destructive and financial actions are confirmed, reversible where policy allows, and never one stray keystroke away. |

### 7.1 Admin density model

Admin uses a **compact register** rather than storefront editorial spacing:

- Content canvas: ivory, with white working panels.
- Sidebar: navy, 240px persistent at ≥1024px; collapsible drawer below that, including 320px.
- Table row height: 48px comfortable, 40px compact (user-selectable only if implemented; default 48).
- Page header: title, context line, primary action on the right.
- Section spacing: 24–32px, not 96px.
- Forms: single-column at ≤768px, two-column label/field groups at ≥1024px where fields are short and related.

## 8. Experience architecture

```mermaid
flowchart TB
  subgraph Corporate["Corporate app - www"]
    CH[Brand home] --> CA[About / Kitchen]
    CH --> CS[Shop link]
    CH --> CW[Wholesale link]
    CH --> CL[Locations link]
    CH --> CP[Policies / Contact]
  end
  subgraph Storefront["Commerce B2C shell - shop"]
    S[Shop] --> C[Category]
    S --> P[Product]
    C --> P
    P --> Cart
    Cart --> Checkout
    Checkout --> Conf[Order confirmation]
    Conf --> SO[Secure order access]
    CC[Custom cakes enquiry] --> SQ[Secure quote link]
  end
  subgraph Business["Commerce B2B shell - shop"]
    W[Wholesale landing] --> R[Register]
    R --> AS[Application status]
    AS -->|Approved| WC[Wholesale catalogue]
    WC --> WP[Wholesale product]
    WP --> BC[Bulk cart]
    BC --> BCO[B2B checkout]
    BD[Business dashboard] --> BO[Orders]
    BD --> BQ[Quotes]
    BQ --> BQD[Quote detail]
  end
  subgraph AdminApp["Admin app - admin"]
    AL[Admin login] --> AO[Overview]
    AO --> AP[Products]
    AO --> AOr[Orders]
    AO --> AB[Businesses]
    AO --> AQ[Quotes]
    AO --> AC[Content]
    AO --> ALoc[Locations]
  end
  subgraph LocationsApp["Locations app - locations"]
    LH[Locations home] --> LD[Directory]
    LD --> LO[Outlet detail]
    LD --> LC[City page]
  end
  CS --> S
  CW --> W
  CL --> LH
  LO -.->|browse products| S
  Cart -.->|business buyer| W
  Checkout -.->|payment| Conf
  BCO -.->|payment| BO
  AB -.->|approve| AS
  ALoc -.->|publish| LD
```

The four applications and three commerce/B2C/B2B shells share tokens, primitives and content rules; they do not share navigation, data scope, host session or density.

### 8.1 Shell boundaries

| Boundary | Rule |
| --- | --- |
| Storefront → Wholesale | A deliberate threshold. The wholesale landing page repeats the value proposition and eligibility before any application. |
| Wholesale → Business | Catalogue, cart and checkout live under `/wholesale/*`; account, orders and quotes live under `/business/*`. Navigation labels must not blur this split. |
| Any → Admin | No public link, no shared header, no shared footer, no indexable route, separate session expectations. `admin.bakinfy.com/login` is the only staff entry; there is no public admin registration. |
| Customer → Business | A customer who is also a business member sees an explicit "Business account" entry, not an implicit mode switch. |
| Corporate/Commerce → Locations | An ordinary absolute link to `locations.bakinfy.com`; no outlet data is duplicated and no session/token is passed. |
| Locations → Commerce | An ordinary link to browse products. It never carries delivery/pickup promises; checkout validates serviceability. |
| Admin → Locations | Publishing/archiving flows invalidate the Locations cache; draft preview is never anonymous-public. |

## 9. Information hierarchy

### 9.1 Global hierarchy model

| Level | Content | Treatment |
| --- | --- | --- |
| L0 | Brand promise and primary navigation | Header, hero, persistent utilities |
| L1 | The page's single job | Page title, one primary action, price or status |
| L2 | The object of the page | Product, order, application, quote, content section |
| L3 | Proof and detail | Description, ingredients (verified), terms, timeline, audit |
| L4 | Utilities | Policies, support, related content, metadata |

Every page must have exactly one L1 job. If a page appears to have two, it is split or one action is demoted.

### 9.2 Storefront section order (homepage)

1. Announcement (optional, admin-managed, dismissible)
2. Header
3. Hero — one editorial image, one headline, Shop + Wholesale actions
4. Confirmed categories
5. Featured section A (admin-managed)
6. Featured products
7. Eggless proposition (verified copy)
8. Featured section B (admin-managed)
9. Custom-cake enquiry band
10. Wholesale band
11. Brand/kitchen story
12. FAQ or service-area content **only when verified**
13. Footer

No section may be inserted above the hero without founder approval; the hero is the brand's first sentence.

### 9.3 Product page hierarchy

1. Image gallery
2. Product name
3. Eggless indicator
4. Price for selected variant
5. Variant selector
6. Quantity
7. Add to cart
8. Availability / delivery note
9. Description
10. Verified ingredients/allergens (only if verified)
11. Storage/shelf life (only if verified)
12. Related products

On mobile, items 2–8 form a sticky purchase block below the gallery.

### 9.4 Admin record hierarchy

1. Record identity and status
2. Consequence-bearing actions
3. Commercial facts (price, channel, MOQ)
4. Operational facts (dates, slots, payment, fulfilment)
5. History and audit
6. Destructive actions (last, separated)

## 10. Navigation strategy

### 10.1 Storefront navigation

**Desktop (≥1024px), single 72px row:**

`[Wordmark] Shop · Custom Cakes · Wholesale · Locations · Our Kitchen · About` — right: `Search` `Account` `Cart (n)`

- "Shop" opens a category panel on click/Enter, not hover-only.
- Category panel: 2 columns of visible categories plus a "View all" link; featured category image optional and admin-managed.
- Maximum seven top-level items. Adding one requires removing one.
- Current page is indicated by a gold hairline under the label plus `aria-current="page"`.

**Mobile (<1024px), 64px row:**

`[Menu] [Wordmark] [Cart]`

- Menu opens a full-height drawer from the left, 88% width, max 360px.
- Drawer order: Shop (expandable category list), Custom Cakes, Wholesale, Locations, Our Kitchen, About, Search, Account, Contact.
- Search opens a full-screen overlay with the input focused.
- Cart remains visible with count; it is the only persistent commerce control.
- No bottom tab bar: the catalogue is not an app-like daily habit and a tab bar would compete with the sticky purchase bar.

### 10.2 Business navigation

**Desktop:** `[Business name] Wholesale catalogue · Quotes · Orders · Profile` — right: `Support` `Cart (n)`

**Mobile:** drawer with the same items plus business name and sign-out. A persistent slim bar shows "Wholesale prices · [Business name]" on catalogue and cart screens so the user always knows which price context they are in.

### 10.3 Admin navigation

Sidebar order (fixed): Overview, Products, Categories, Orders, Businesses, Quotes, Customers, Content, Delivery, Locations, Settings, Audit log.

- Grouped as **Trade** (Overview, Orders, Businesses, Quotes, Customers), **Catalogue** (Products, Categories), **Experience** (Content, Delivery, Locations), **System** (Settings, Audit log).
- Offers is absent from P0 navigation; it may appear only after the P1 phase is approved.
- Collapsible to an icon rail at 1024–1279px; hidden behind a top-bar menu below 1024px.
- Active item: white 3px left marker plus raised surface; never colour alone.

### 10.4 Navigation rules

1. Labels are nouns a customer would use; no internal jargon ("SKUs", "entities", "records").
2. A navigation change that adds a top-level item requires an IA update in `docs/02`.
3. Private routes are never linked from public navigation.
4. Breadcrumbs appear on category, product, policy, admin detail and business detail pages; not on the homepage or checkout.
5. Back behaviour must never lose cart, form or quote context silently.
6. The footer is navigation, not decoration: contact, policies, wholesale, our kitchen, account, social links only when they exist.
7. Cross-application navigation represents a boundary: one canonical host per route; never a rewrite or a duplicated page on another host.

### 10.5 Locations navigation

**Desktop:** `[Locations wordmark] Find a location · Cities · Shop · Wholesale · About` — right: `Contact`.

**Mobile:** `[Menu] [Wordmark]` with drawer items Find a location, approved city links, Shop, Wholesale, About, Contact. There is no cart or account control.

- The directory shows a city/area search and configured service filters, never a delivery-serviceability promise.
- City links appear only when a page is published for an approved city with a published outlet.
- Breadcrumbs: Locations home → city, Locations home → outlet. No product breadcrumbs.
- Draft/archived outlets are absent from navigation and return a safe not-found.
- Directions/map links are explicit, labelled and consent-aware; a text address fallback remains.

## 11. Conversion and usability principles

| ID | Principle | Applied rule |
| --- | --- | --- |
| U-01 | **One primary action per region** | Navy button. Secondary actions are outlined or textual. |
| U-02 | **Price before commitment** | The payable amount is visible on the same screen as the action that commits it. |
| U-03 | **Progressive disclosure** | Delivery rules, allergens and terms are expandable, never hidden behind hover. |
| U-04 | **Inline validation, server truth** | Validate on blur and on submit; the server remains authoritative; errors preserve input. |
| U-05 | **Reversible where possible** | Quantity changes are editable in cart; removal is undoable for the session where technically feasible. |
| U-06 | **No dead ends** | Every empty, error and permission state offers at least one safe next action. |
| U-07 | **Recognise returning intent** | Cart and form state survive recoverable errors and back navigation. |
| U-08 | **Reduce decisions at checkout** | Ask only approved fields; do not add marketing consent as a precondition. |
| U-09 | **Show the consequence of quantity** | For B2B, tier and MOQ effects are explained before the line is added. |
| U-10 | **Interrupt only for truth** | Interrupt for price change, unavailable slot, payment failure or destructive action — never for newsletter prompts mid-flow. |

### 11.1 Checkout conversion guardrails

- Guest checkout is supported in design; whether it is enabled is an open decision.
- The order summary is visible or one tap away at every step.
- Delivery date/time appears before payment, with the selected slot restated at review.
- Payment failure preserves the order and offers retry; it never empties the cart.
- The confirmation page is reachable by secure reference after the browser closes.
- No discount, coupon or promotion UI in P0.

### 11.2 Search and discovery guardrails

- Zero-result search suggests corrected spelling, visible categories and a broader query.
- Filters use real attributes only; unavailable facets are not shown.
- Filter state is shareable; filter pages canonicalise to the clean category or are noindexed (rule TBD).
- Sorting is limited to approved, meaningful orders (for example price and newest) and never fake "popularity" without data.

## 12. Trust-building elements

| ID | Trust element | Where | Constraint |
| --- | --- | --- | --- |
| TR-01 | Eggless indicator | Cards, product detail, cart lines | 100% eggless is a product truth; not an allergen-free guarantee |
| TR-02 | Verified claims only | About, Our Kitchen, product descriptions | No awards, years, certifications, sourcing or health claims without evidence |
| TR-03 | Real availability language | Product, cart, checkout | "Available" / "Currently unavailable"; no invented stock counts |
| TR-04 | Configured delivery truth | Checkout, confirmation | Only admin-configured slots; unavailable slots explained, never substituted |
| TR-05 | Transparent totals | Cart, checkout, order detail | Itemised subtotal, delivery, tax where configured, total; no hidden fees |
| TR-06 | Order reference and support path | Confirmation, order detail | Monospaced reference, copy action, contact route |
| TR-07 | Separate payment and fulfilment status | Confirmation, account, admin | Two labelled status groups; never collapsed into "status" |
| TR-08 | Business verification visibility | Wholesale landing, application status, portal | Status timeline with reason when information is needed |
| TR-09 | Quote as a document | Business quotes, admin quotes | Terms, validity, line detail and accept/decline are explicit |
| TR-10 | Audit visibility | Admin detail pages | Actor, time and reason on sensitive changes |
| TR-11 | Policy honesty | Policy pages | If content is TBD, the page is not presented as final |
| TR-12 | No dark patterns | Everywhere | No fake urgency, pre-ticked consent, hidden fees, confirmshaming or roach-motel cancellation |

### 12.1 Claims discipline

Any sentence that asserts a fact about ingredients, sourcing, process, freshness, awards, certifications, delivery or health must be traceable to an approved source before it appears in UI copy. Where the fact is missing, the component must omit the line rather than fill it. Design must therefore provide **optional slots** for verified facts, not placeholder sentences.

## 13. Mobile-first design approach

### 13.1 Design order

1. 375×812 composition (primary reference device class).
2. 320px stress test (no horizontal scroll, no clipped labels).
3. 430px large phone.
4. 768px tablet.
5. 1024px laptop.
6. 1440px desktop.
7. 1920px wide desktop (content capped, whitespace grows).

### 13.2 Mobile rules

- Thumb zone: primary commerce actions sit in the lower 40% of the viewport where practical.
- Sticky purchase bar on product detail: price + add to cart, 72px, safe-area aware.
- Sticky checkout action bar: total + continue, with the same height and safe-area rules.
- Drawers and sheets are dismissible by button and Escape; drag-to-dismiss is optional and never the only method.
- Forms use one column, 16px input text, correct `inputMode` and `autoComplete`.
- Tables become stacked records with a labelled "key: value" pattern; no horizontal scroll for critical actions.
- Hover states are treated as enhancements; all information is available without hover.
- Images are art-directed: mobile crops are not desktop crops squeezed.

### 13.3 Touch rules

- Minimum 44×44px for all primary and destructive actions.
- Minimum 24×24px absolute floor for secondary inline controls, with 8px spacing between targets.
- Quantity steppers: 44px buttons, editable numeric field between them.
- Date/slot selection: tappable rows, not a drag calendar.
- No swipe-only interactions for destructive or financial actions.

## 14. Voice and content principles

Detailed copy rules and asset guidance live in `docs/22-visual-assets-and-content-guide.md`. Strategy-level rules:

1. Warm, precise, quietly confident. British/Indian English consistent with `en-IN`.
2. Sentence case for headings and buttons. Uppercase only for short eyebrow labels.
3. No exclamation marks. No "treat yourself", "indulge", "heavenly" clichés.
4. Numbers are exact: currency, dates, quantities and references are never rounded for tone.
5. Errors say what happened, why where known, and the next safe action.
6. "Eggless" is stated as fact, once per relevant context, not repeated as a slogan.
7. Placeholder copy must be visibly marked `[Placeholder]` in design artefacts and must never ship.

## 15. Design governance

### 15.1 Decision rights

| Decision type | Owner | Design consequence |
| --- | --- | --- |
| Brand identity, tagline, logo, photography | Founder | Provisional until signed off; no production asset |
| Commercial values, delivery rules, policies | Founder | Components must accept configuration; no hardcoded value |
| Confirmed price precedence and state machines | Founder (CONFIRMED Phase 02.1) | Pricing UI shows the applied source; order/payment/fulfilment/quote labels follow the confirmed state sets |
| Page composition and component behaviour | Design (this document set) | Change requires updating affected specs and `docs/23` |
| Accessibility conformance | Design + engineering | WCAG 2.2 AA is a release gate, not an aspiration |
| Admin permission visibility | Founder + engineering | Buttons reflect approved matrix once defined |

### 15.2 Change protocol

1. Record the decision in `docs/13` (or `docs/decisions/` for consequential architectural choices).
2. Update the affected page, component, interaction or token specification.
3. Update `docs/23` acceptance rows.
4. Update `docs/14` only where traceability changes.
5. Never leave two conflicting specifications active.

### 15.3 Review gates

| Gate | Evidence required |
| --- | --- |
| Strategy approval | This document accepted; provisional register acknowledged |
| Design-system approval | `docs/16` tokens and component rules accepted; contrast evidence reviewed |
| Wireframe approval | Every canonical P0 route has a spec with all 15 required fields |
| Interaction approval | Every P0 flow has success, failure, pending, disabled and retry states |
| Accessibility approval | `docs/21` reviewed against WCAG 2.2 AA and test plan in `docs/11` |
| Build readiness | `docs/23` complete, open decisions either resolved or explicitly deferred with UI fallbacks |

## 16. How design success is judged

Design quality is assessed against evidence, not taste:

| Dimension | Evidence |
| --- | --- |
| Hierarchy | A first-time user can name the page's primary action within five seconds |
| Clarity | Every price, date, quantity and status is labelled and attributable |
| Consistency | Same shared component behaves identically across Corporate, B2C, B2B, Admin and Locations unless a documented variant applies |
| Accessibility | Keyboard-only completion of browse, cart, checkout, enquiry, quote acceptance and one admin task |
| Responsiveness | No horizontal scroll at 320px; no unreadable table; no clipped CTA at any breakpoint |
| Truthfulness | No unverified claim, invented value or fake data in any state |
| Resilience | Every specified error state has a recovery action |
| Performance intent | No design decision forces a heavy client component or blocks the LCP image |

Quantitative product targets already exist in `docs/01` §5 (p75 LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1). This document adds no invented business KPI.

## 17. Out of scope for Phase 02

- Production components, routes, styles or assets.
- Authentication, payments, database, storage, notifications or analytics implementation.
- Coupons, promotions, reviews, wishlist, loyalty, saved addresses (P1 unless accounts required), invoicing and refunds UI.
- Hindi/bilingual layout (decision pending; the type system reserves room but no bilingual composition is specified).
- Dark mode (not planned).
- Native applications.
- A public franchise/partner application, franchisee portal or additional subdomain; these are extension points only.
- Careers and blog pages until their P1 namespaces are approved.

## 18. Traceability summary

| Strategy area | P0 coverage |
| --- | --- |
| Storefront discovery and brand | P0-SF-01, P0-SF-02, P0-SF-03, P0-SF-06, P0-SF-10, P0-SF-11, P0-SF-12 |
| Product and search | P0-SF-04, P0-SF-05, P0-B2C-01, P0-B2C-02, P0-B2C-03 |
| Cart, checkout and delivery | P0-B2C-04, P0-B2C-05, P0-B2C-06, P0-B2C-07, P0-B2C-10 |
| Account and order access | P0-B2C-08, P0-B2C-09 |
| Custom cakes and quotes | P0-B2B-10, P0-ADM-14 |
| B2B onboarding and portal | P0-B2B-01–P0-B2B-09, P0-B2B-11, P0-B2B-12 |
| Admin operations | P0-ADM-01–P0-ADM-15 |
| Locations discovery and publication | P0-LOC-01–P0-LOC-04 (proposed) |
| Content, policy and SEO surfaces | P0-SF-07, P0-SF-08, P0-SF-09, P0-SF-12 |
| Cross-cutting trust, accessibility, responsiveness | All P0 via `docs/20`, `docs/21`, `docs/23` |

Detailed row-level mapping is in `docs/23-ui-ux-acceptance-criteria.md`.

## 19. Related documents

- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [22 — Visual assets and content guide](22-visual-assets-and-content-guide.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
