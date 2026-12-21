# 62 — Website Parity Recreation Plan (Benchmark: thehazelnutfactory.com)

> Status: Proposal for founder review.
> Scope: Recreate the **structure, page system, section order and interaction patterns** of the benchmark site for BAKINFY, using BAKINFY's own brand, copy, photography and data.
> Related: `docs/02` (route contract), `docs/04` (UI/UX spec), `docs/15–23` (design system, wireframes, components, states, responsive, a11y, assets, acceptance), `docs/44` (implementation roadmap), `ADR-001` (single unified `/x` app).

---

## 1. The one rule that shapes this plan

The benchmark site's layout can be studied and re-created. Its **name, logo, copy, product photography, illustrations, page text, press logos, client logos and trade dress cannot be copied** — not into a mock, not into production.

`AGENTS.md` and `docs/04` §214/§247, `docs/10` §114, `docs/22` §77/§85/§212/§331 already forbid this. Two independent reasons:

1. **Legal:** copyright in text and images, trademark in the brand and product names, and passing-off risk in a near-identical trade dress.
2. **Product:** BAKINFY sells a different promise (100% eggless, Varanasi, cakes/cheesecakes/pastries). Borrowed mithai/baklava copy would be false and would fail the truthfulness gate in `docs/23` CXD-01.

**Therefore "exactly the same website" is delivered as:**

> Same information architecture, same page inventory, same section rhythm, same component behaviour, same responsive choreography — reskinned with BAKINFY's approved navy/gold/ivory system, original editorial copy and original photography.

Every section below names the benchmark pattern, then specifies BAKINFY's own version. No benchmark string is reused.

---

## 2. How the benchmark is built (technical teardown)

Observed from response headers, markup and route behaviour:

| Layer | Benchmark | BAKINFY today |
| --- | --- | --- |
| Framework | Next.js App Router (`X-Powered-By: Next.js`), React Server Components | Next.js 16.4.6 App Router, React 19.3.0 — same family |
| Styling | Utility CSS, large display serif, editorial whitespace | Tailwind 4 + `Cormorant Garamond` + Geist Sans |
| Hosting | CloudFront in front of a Next.js origin, private/no-store HTML | Vercel single app `apps/corporate` |
| Commerce | Client-rendered catalogue, cart, checkout, profile; product detail server-rendered | Server catalogue + client cart drawer + checkout + Razorpay |
| Media | `next/image` with remote S3 product images | `next/image` + local `/api/media` + Supabase storage adapter |
| Route model | Flat public routes (`/shop`, `/product/[slug]`, `/gifting`, `/weddings`…) | Unified `/x` model (`/shop`, `/products/[slug]`, `/locations`, `/custom-cakes`…) |
| SEO | `sitemap.xml`, `robots.txt` with private-route disallows, per-page metadata | `sitemap.ts`, `robots.ts`, per-page metadata + JSON-LD |
| Content | Hardcoded marketing pages + client-side catalogue | Admin-managed site content + live catalogue (better than benchmark) |

**Conclusion:** the benchmark is not architecturally exotic. BAKINFY already has the harder parts (server-authoritative pricing, admin, checkout, B2B). Parity is mostly **presentation, section composition, two new commerce surfaces (gifting/hampers), and three editorial/lead-gen pages**.

Do **not** copy their code, class names, SVGs, illustrations or client-side data shapes.

---

## 3. Benchmark page inventory → BAKINFY route decision

### 3.1 Public pages

| # | Benchmark route | Page job | BAKINFY route | Status |
| --- | --- | --- | --- | --- |
| 1 | `/` | Brand + range + gifting + stores | `/` | Exists — **rebuild composition** |
| 2 | `/shop` | Full catalogue | `/shop` | Exists — **restyle + parity** |
| 3 | `/shop?category=…` | Filtered catalogue | `/shop?category=…` and `/categories/[slug]` | Exists — keep both, align look |
| 4 | `/product/[slug]` | Product detail | `/products/[slug]` | Exists — **add parity sections** |
| 5 | `/gifting` | Build-your-own-box configurator | `/gifting` | **Missing — build** |
| 6 | `/gifting-hamper` | Pre-built hampers | `/gifting/hampers` (canonical) | **Missing — build** |
| 7 | `/our-story` | Brand story + timeline + principles | `/our-story` | **Missing** (content split across `/about`, `/our-kitchen`) |
| 8 | `/weddings` | Wedding gifting lead-gen | `/weddings` | **Missing — build** |
| 9 | `/corporate` | Corporate gifting lead-gen | `/corporate` | **Missing — build** |
| 10 | `/events` | Events + gallery + passes | `/events` | **Missing — build** |
| 11 | `/store-locator` | City chips + map + outlet list | `/locations` | Exists — **upgrade to parity** |
| 12 | `/contact` | Channels + form | `/contact` | Exists — align layout |
| 13 | `/policies/terms-and-services` | Legal article | `/policies/terms` | Exists — align article layout |
| 14 | `/policies/privacy-policy` | Legal article | `/policies/privacy` | Exists |
| 15 | `/policies/refund-and-return-policy` | Legal article | `/policies/cancellation-refund` | Exists |
| 16 | `/policies/shipping-policy` | Legal article | `/policies/shipping-delivery` | Exists |
| 17 | `/cart` (drawer + page) | Cart | Bag drawer (exists) + `/cart` optional | Drawer exists; add page only if needed |
| 18 | `/checkout` | Checkout | `/checkout` | Exists |
| 19 | `/profile` | Account | `/account` | Exists |
| 20 | `/order-details` | Order detail | `/order/confirmation/[reference]`, `/track-order` | Exists |
| 21 | `/gifting-checkout` | Gifting checkout variant | `/checkout?mode=gifting` (state, not new route) | Add state |
| 22 | `/gifting/build/…` | Builder steps (private) | Client state inside `/gifting` (`noindex`) | Add state |
| 23 | `/404` | Not found | `not-found.tsx` | Exists |

### 3.2 Deliberately **not** cloned

- Benchmark brand story, founder name, city, outlet names, addresses, phone, email, CIN/GSTIN/FSSAI.
- Benchmark product names ("Labon", "Baklava Delight", etc.), recipes, ingredient lists, nutrition claims.
- Client logos, press logos, event photography, outlet photography, founder photograph.
- Benchmark FAQ answers, policies, PDFs.
- Benchmark's "Design & Build by …" credit and agency link.

---

## 4. Global chrome (applies to every page)

### 4.1 Header — benchmark pattern

Single sticky bar, deep contrast, wordmark left, primary nav centre, utility icons right, phone link at the far right. Nav uses two "headline" links (shop, gifting) plus three editorial links (story, events, stores). Cart opens a drawer, not a page. Mobile collapses to logo + search + bag + hamburger, with a secondary location bar.

**BAKINFY version** (`components/corporate-shell.tsx`, `desktop-nav.tsx`, `mobile-nav-drawer.tsx`):

```txt
[ BAKINFY ]        SHOP ALL   GIFTING   OUR STORY   EVENTS   LOCATIONS        [locate] [search] [account] [bag 2]  [call]
```

- Keep the existing navy glass header, gold hover, 44 px targets.
- Nav order: **Shop All · Gifting · Our Story · Events · Locations**.
- `Shop All` mega-menu: Whole Cakes / Cheesecakes / Cheesecake Slices / Pastries / Custom Cakes.
- `Gifting` mega-menu: Build Your Own Box / Hampers / Weddings / Corporate.
- Mobile drawer: grouped "Shop", "Gifting", "Company" with a bottom contact strip (call, WhatsApp, Instagram).
- Keep location modal and search modal; do not add a second search.
- Add a thin scroll-progress or "back to top" only if it does not compete with the bag bar.

### 4.2 Footer — benchmark pattern

Four link columns, a short brand paragraph with Instagram handle, an inline "get in touch" form, a FAQ accordion, customer-care block, sales-contact block, statutory/legal metadata, then a wordmark + copyright line.

**BAKINFY version** (`corporate-shell.tsx`, `footer-legal-meta.tsx`, `faq-accordion.tsx`):

1. Brand column — one original sentence, Instagram, WhatsApp, phone.
2. Shop — Shop All, categories, Gifting, Custom Cakes.
3. Policies — four policy links (titles already exist).
4. Company — Our Story, Our Kitchen, Events, Locations, Contact, Partner programme.
5. Get in touch — compact name/email/message form (reuse `contact/actions.ts`), success and error states.
6. FAQ — five real BAKINFY questions, answers only from approved content; link to `/faq`.
7. Customer care — real channels only; no invented hours.
8. Business enquiries — role + name only with consent; no personal Gmail addresses.
9. Legal metadata — legal entity, CIN, GSTIN, FSSAI **only when verified**; otherwise omit the row. Never copy the benchmark's numbers.
10. Bottom bar — wordmark, © year, policy links, no third-party credit.

### 4.3 Persistent utilities

- Bag drawer (exists) — add gifting line items, box personalisation summary, free-delivery progress only if configured.
- Floating WhatsApp dongle (exists) — label "Chat with BAKINFY", not "Order on WhatsApp".
- Location modal (exists) — pincode first, then city/outlet.
- Toast system (existing) — one grammar for add-to-bag, copy, errors.

### 4.4 Motion

Benchmark uses restrained reveals and long image cross-fades. Match the *feel*, not the exact easing:

- 180–240 ms micro-interactions, 360–600 ms image reveals.
- One reveal per section, `prefers-reduced-motion` disables transforms.
- No parallax on mobile, no scroll-jacking, no autoplay video with sound.

---

## 5. Page-by-page recreation specification

Each page below lists the benchmark's **section sequence**, then the BAKINFY implementation. Component names refer to files under `apps/corporate/components/`.

### 5.1 Home — `/` (PG-PUB-01)

Benchmark sequence: full-bleed hero → category strip → featured creations → brand-promise band → custom/gifting ribbon → kitchen/story split → store/gifting cross-sell → footer.

BAKINFY composition:

| # | Section | Implementation | Notes |
| --- | --- | --- | --- |
| 1 | Full-bleed hero | `hero-carousel.tsx` | 1–3 admin-managed slides; headline max 8 words; one primary CTA; optional secondary text link; scroll cue; no autoplay under 6 s; pause control |
| 2 | Category photo strip | `home-discovery-bands.tsx` | 4–6 portrait tiles: Cakes, Cheesecakes, Slices, Pastries, Custom, Gifting; horizontal snap on mobile |
| 3 | Signature creations | `home-menu-showcase.tsx` | Tabbed or row-per-category; 4-up desktop, 2-up mobile; quick add on card |
| 4 | Promise band | `home-discovery-bands.tsx` | 4 truthful pillars: 100% eggless, baked fresh daily, chef-crafted, pan-India delivery (only if configured) |
| 5 | Custom cake ribbon | `page.tsx` | Navy band, one line, gold CTA to `/custom-cakes` |
| 6 | Kitchen/story split | `page.tsx` + live content | Image left/right alternating; 3 verified bullets; CTA `/our-kitchen` |
| 7 | Gifting feature | **new** `home-gifting-feature.tsx` | Split editorial: box photography + "Build a box" CTA + hamper link |
| 8 | Locations teaser | **new** `home-locations-teaser.tsx` | City chips + 2 nearest outlets once location known; CTA `/locations` |
| 9 | Social/press strip | **new** `home-social-strip.tsx` | Opt-in only; real Instagram posts or approved press; never fake logos |
| 10 | Recently viewed | `recently-viewed-strip.tsx` | Keep below the fold, hidden when empty |

Rules: one `<h1>`, sections use `<section aria-labelledby>`, LCP image preloaded, no layout shift from carousel, all prices from live catalogue.

### 5.2 Shop — `/shop` (PG-PUB-02)

Benchmark sequence: title → filter chips → sort → responsive product grid → empty/loading states.

BAKINFY changes:

- Header: "BAKINFY Menu" + one-line range summary + Custom Cakes button (already present).
- Sticky filter bar under the header on desktop; horizontal chips on mobile.
- Product card parity: 4:5 image, hover second image, name, variant hint, price, veg mark, wishlist, quick add. All data from catalogue; no hardcoded SKUs.
- Sort: Featured / Price ↑ / Price ↓ / Newest.
- Filter: category, eggless (always true — do not make it a filter), price band, availability.
- Result count and active-filter chips with clear-all.
- Empty state: illustration-free, one sentence + clear filters + link to all.
- Loading: skeleton grid identical to final card geometry.

### 5.3 Category — `/categories/[slug]` (PG-PUB-03)

Benchmark uses a category hero above the same grid. Add:

- Breadcrumb, 2–3 line category intro (admin-managed, optional), hero image with fixed aspect.
- Same grid/filter/sort as `/shop`, pre-filtered.
- Related categories row at the bottom.
- `CollectionPage` + `BreadcrumbList` JSON-LD.

### 5.4 Product detail — `/products/[slug]` (PG-PUB-05)

Benchmark anatomy: gallery → sticky buy box (price, variant pills, add/buy, badges) → benefit icon row → accordions (ingredients, nutrition, product information, storage, allergens) → related.

BAKINFY implementation:

| Region | Spec |
| --- | --- |
| Gallery | 4:5 main image, thumbnails, zoom on desktop, swipe on mobile, no fake "serving suggestion" |
| Buy box | Name, price (GST-inclusive display), variant selector (weight/size), quantity, add-to-bag, "Buy now" → checkout, wishlist, share |
| Badges | 4 max: 100% Eggless, Baked Fresh, Vegetarian, Gift-Ready — only claims that are true |
| Delivery note | Pincode-aware estimate only when serviceability API returns it; otherwise "Enter pincode at checkout" |
| Accordions | Ingredients, allergens, storage, shelf life, nutrition, manufacturer/FSSAI — from admin fields; show "Information pending" rather than inventing |
| Social proof | Only approved reviews; otherwise omit |
| Related | 4 products from same category |
| Sticky mobile bar | Price + Add to bag, respects safe-area inset |

### 5.5 Build Your Own Box — `/gifting` (new)

Benchmark pattern: editorial hero → 3-step progress → box size selection → sweet selection grid with per-slot counters → personalisation (ribbon, card message) → live summary with price → add to bag. A fixed summary rail on desktop, bottom sheet on mobile.

BAKINFY version:

```txt
Step 1  Choose your box      [6 / 9 / 12 / 16 slots]
Step 2  Fill your box        filter: cakes · pastries · cheesecakes · sweets
                             each card: name, +Add, slot cost, veg mark
                             live counter "6 of 9 filled"
Step 3  Personalise          ribbon colour · gift note (140 chars) · occasion
Review  Box, contents, price, allergens, delivery estimate
CTA     Add gift box to bag
```

Implementation:

- New `components/gifting-builder.tsx` (`"use client"`) + server wrapper `app/gifting/page.tsx`.
- State machine in a reducer: `idle → box-selected → filling → complete → personalise → ready`.
- Rules from admin config, never hardcoded: box sizes, slot costs, min/max per product, allowed categories, personalisation options, price display mode.
- Server validates the assembled box on add-to-bag: every product published, B2C-eligible, in stock, quantity within limits; recompute price server-side.
- Builder state is not a token in the URL. Keep it in cart metadata after add.
- `noindex` on the builder route.
- Empty states: no gift-eligible products → honest "Gifting is not available yet" + notify CTA.
- Gift checkout: `/checkout?mode=gifting` changes copy and asks for recipient name/phone/address, gift note preview, and hides "same as billing" shortcuts.

### 5.6 Hampers — `/gifting/hampers` (new)

Benchmark: curated hamper grid + occasion filters + detail pages.

- Reuse the catalogue grid with `type=hamper` (admin-managed collection).
- Occasion chips: Festive, Wedding, Corporate, Thank You, Birthday.
- Hamper detail is the standard product page with a "What's inside" accordion.
- If hampers are not configured, the route returns `notFound()` rather than an empty shell.

### 5.7 Our Story — `/our-story` (new)

Benchmark: statement hero → stat row → founder image → numbered chapters → year timeline (2019→2026) with year selector and image per year → three principles → footer.

BAKINFY version:

1. Hero: one original brand statement, 2 lines, optional 15 s muted loop.
2. Stats: founded year, outlets live, cities, cakes baked — **only verified numbers**; otherwise omit the row.
3. Founder/kitchen image with caption.
4. Chapter 01 — why eggless; chapter 02 — Varanasi kitchen; chapter 03 — what comes next. Each 120–180 words.
5. Timeline: data-driven `timelineMilestones` array (year, title, body, image, optional outlet link). Keyboard-accessible year tabs; no horizontal scroll trap.
6. Principles: three numbered statements, 40–60 words each, no borrowed aphorisms.
7. CTA: Shop / Visit kitchen / Locations.

Content split: `/about` remains the company/legal/editorial page; `/our-story` is the scrolling narrative; `/our-kitchen` remains the process page. Cross-link all three so there is no duplicate canonical content.

### 5.8 Weddings — `/weddings` (new)

Benchmark: cinematic hero + quote + video → 3-step process with two product images → enquiry form + benefits + phone/email → footer.

BAKINFY version:

- Hero: one editorial line, subline, primary "Start an enquiry", secondary "View collection" (PDF only if a real, current PDF exists).
- Quote block: original sentence about the last thing guests taste.
- Process: Consult → Taste → Deliver, each with duration and what the customer must provide.
- Benefits: tasting, custom colours/ribbon, cold-chain, dedicated coordinator — each must be operationally true.
- Enquiry form: name, email, phone, event date, event type, guest/box count, message, consent. Server action + Zod; honeypot + rate limit; success state with reference.
- Leads land in admin `/admin/quotes` (or a dedicated `wedding_leads` inbox) with status `new → contacted → quoted → won/lost`.
- No prices on the page; quote-only.

### 5.9 Corporate — `/corporate` (new)

Benchmark: hero with trust chips → client-logo marquee → four differentiators with two images → stats → enquiry form → press wall.

BAKINFY version:

- Hero + chips: Custom branding · Bulk · Pan-India · 24h response (only if staffed).
- Client logos: **only with written permission**. Until then, replace the marquee with a text strip of sectors served, or omit.
- Four differentiators: customisation, packaging, scale without quality drift, delivery network.
- Stats: real only (`100+` style claims need evidence).
- Enquiry form: company, contact, email, phone, occasion, quantity, message, consent.
- Press wall: only real coverage with links; otherwise omit entirely.
- Cross-link to `/partners` for wholesale/franchise (this is BAKINFY's real B2B engine).

### 5.10 Events — `/events` (new)

Benchmark: hero + gallery of past moments + event names; no fake upcoming ticketing.

BAKINFY version:

- Hero: one line + "See what's on".
- Upcoming events list from admin (`events`), each with date, city, venue, capacity, status, registration CTA.
- Past moments gallery with consent-checked photography.
- If nothing is scheduled: honest empty state + "Get notified" email capture.
- No payment/ticketing in P0; registration is a lead, confirmed manually.

### 5.11 Locations — `/locations` (upgrade)

Benchmark: city chips with counts → split list/map → outlet cards (address, directions, call) → map pins.

BAKINFY version:

- Keep pincode-first serviceability (a BAKINFY advantage) above the outlet browser.
- Add city chips with live counts, derived from published outlets only.
- Split view ≥1024 px: scrollable outlet list left, map right. Mobile: list first, "View map" opens a full-screen sheet.
- Outlet card: name, address, directions, call, services (only published facts), status.
- Map: provider decision required (see §11). Default to a static/keyless map with a "Open in Maps" link if no key is approved.
- Empty: "No published outlets in this city yet" + nearest city suggestions.
- `LocalBusiness` JSON-LD per outlet; no delivery promise from outlet data.

### 5.12 Contact — `/contact` (align)

Benchmark: intro → channel cards (email, phone, address, hours) → form. BAKINFY already has the form; add the channel-card grid and a response-time sentence only if staffed. Keep abuse protection and consent. Hours only if verified.

### 5.13 Policies — align article layout

Benchmark uses a narrow article with a sticky table of contents. BAKINFY has `policy-article-view.tsx` and `policy-toc-disclosure.tsx`. Align:

- 68ch measure, 18 px body, 1.7 line-height.
- Sticky TOC on desktop, disclosure on mobile.
- "Last updated" from content, not hardcoded.
- Print stylesheet.
- Policy content remains TBD until founder/legal approval; never invent.

### 5.14 Cart, checkout, account

Benchmark parity is visual only. Keep BAKINFY's server-authoritative totals, Razorpay verification and separate payment/fulfilment states (`docs/06` §5, `docs/19` §10). Do not copy a one-click "Buy Now" that bypasses delivery validation.

Add:

- Gifting mode (recipient fields, gift note, hide prices option).
- Sticky order summary on desktop.
- Trust row: secure payment, eggless kitchen, delivery estimate.
- Empty cart: one CTA back to shop + recently viewed.

---

## 6. Component inventory

### 6.1 New components

| File | Type | Purpose |
| --- | --- | --- |
| `components/gifting-builder.tsx` | client | 3-step box builder, reducer, validation |
| `components/gifting-summary.tsx` | client | Sticky summary / mobile bottom sheet |
| `components/gift-note-field.tsx` | client | 140-char note with counter |
| `components/home-gifting-feature.tsx` | server | Split gifting feature |
| `components/home-locations-teaser.tsx` | server/client | City chips + outlet preview |
| `components/home-social-strip.tsx` | server | Approved social/press strip |
| `components/editorial-hero.tsx` | server | Shared cinematic hero (weddings/corporate/events/story) |
| `components/timeline.tsx` | client | Year tabs + milestone panel |
| `components/lead-form.tsx` | client | Shared wedding/corporate/event form shell |
| `components/metric-row.tsx` | server | Verified stats only |
| `components/logo-marquee.tsx` | server | Permissioned logos, pauses on hover/focus |
| `components/press-wall.tsx` | server | Real coverage cards |
| `components/locations-map.tsx` | client | Map + pins + list sync |
| `components/city-chips.tsx` | client | City filter with counts |
| `components/outlet-card.tsx` | server | Shared outlet card |
| `components/product-accordion.tsx` | client | Ingredients/nutrition/storage |
| `components/product-benefit-row.tsx` | server | Max 4 truthful badges |
| `components/sticky-buy-bar.tsx` | client | Mobile add-to-bag bar |

### 6.2 Reuse / extend

`hero-carousel.tsx`, `home-discovery-bands.tsx`, `home-menu-showcase.tsx`, `product-card.tsx`, `product-gallery.tsx`, `shop-filter-bar.tsx`, `bag-drawer.tsx`, `checkout-client.tsx`, `faq-accordion.tsx`, `locations-finder-client.tsx`, `footer-legal-meta.tsx`, `floating-whatsapp-dongle.tsx`.

### 6.3 Do not build

- A second design system.
- A parallel gifting cart.
- A new auth or payment flow for gifting.
- A map with invented outlet pins.
- A "clone" theme that copies benchmark typography, spacing tokens or illustrations.

---

## 7. Data and admin additions

All values are admin/config, not code. Unknowns stay `TBD` per `AGENTS.md`.

| Entity | Fields (minimum) | Admin surface |
| --- | --- | --- |
| `GiftBoxTemplate` | id, name, slots, basePrice?, image, active, channel | `/admin/products` → Gifting tab |
| `GiftBoxOption` | templateId, label, slotDelta, image, order | same |
| `GiftEligibleProduct` | productId, slotCost, maxPerBox, categories | product editor toggle |
| `PersonalisationOption` | type (ribbon/card), label, priceDelta, image | `/admin/content` |
| `HamperCollection` | slug, name, occasion[], productIds, image | `/admin/categories` |
| `EditorialPage` | slug, hero, sections[], seo | `/admin/content` |
| `TimelineMilestone` | year, title, body, image, outletId? | `/admin/content` |
| `Lead` | type (wedding/corporate/event), name, company?, email, phone, date?, quantity?, message, consent, status, reference | `/admin/quotes` or `/admin/leads` |
| `Event` | slug, title, city, venue, startsAt, capacity, status, image, registrationOpen | `/admin/content` → Events |
| `Outlet` | existing + city, services[], mapUrl, lat/lng, published | `/admin/locations` |
| `PressFeature` | publication, title, url, image, date | `/admin/content` |
| `ClientLogo` | name, image, permissionRef, active | `/admin/content` |

Server rules:

- Gift-box price is recomputed on the server at add-to-bag and checkout.
- Lead forms validate with Zod, rate-limit, and never expose another lead.
- Only `owner`/`admin` roles read leads; `catalog_content` cannot.
- Media uploads go through the existing Supabase adapter.
- Every new public route gets metadata, canonical, OG image and sitemap entry.

---

## 8. Visual parity rules (BAKINFY skin, benchmark rhythm)

| Dimension | Benchmark feel | BAKINFY application |
| --- | --- | --- |
| Type | Huge editorial serif, tight leading | Cormorant Garamond display 40–72 px, Geist body 16–18 px |
| Colour | Warm neutral ground, dark bands, metallic accent | Ivory ground, navy bands, gold hairlines; navy text on gold only |
| Imagery | Full-bleed, 4:5 and 3:2, minimal borders | Same ratios; own photography; no stock/competitor images |
| Spacing | Generous 96–140 px section rhythm | `py-16` → `py-24`, one idea per section |
| Buttons | Pill or squared, uppercase micro-label | Existing pill grammar, 44 px min, gold accent used sparingly |
| Cards | Image-dominant, minimal chrome | 4:5 media, 1 px border, no heavy shadow |
| Motion | Slow reveals, cross-fades | 180–360 ms, reduced-motion safe |
| Mobile | Hero crop, snap rails, sticky CTA | Same; test 320/375/390/430 px |

Do not import benchmark fonts, SVG marks, icon sets or illustrations. Use the existing icon set and `DESIGN.md` tokens.

---

## 9. Build phases

Ordered to ship visible parity early without breaking commerce.

### Phase A — Shell + Home (3–4 days)

1. Header nav order + mega-menus.
2. Footer rebuild (columns, inline form, FAQ, legal block).
3. Home sections 1–9, admin-managed content fields.
4. Responsive + a11y pass.
5. Acceptance: home matches the benchmark's section rhythm at 375/768/1280; no invented content; Lighthouse ≥ 90.

### Phase B — Catalogue + PDP (3–4 days)

1. Product card parity + hover media.
2. Shop/category filter bar, sort, count, empty/loading.
3. PDP gallery, variant pills, benefit row, accordions, related, sticky mobile buy bar.
4. Acceptance: add-to-bag from every card; price/variant server-validated; keyboard-only purchase path works.

### Phase C — Gifting engine (5–7 days)

1. Box templates + admin config.
2. Builder reducer, slot validation, summary.
3. Add-to-bag metadata + server recompute.
4. Gift checkout mode + recipient fields.
5. Hampers collection.
6. Acceptance: cannot add an invalid box; price cannot be tampered with; gift note persists; order shows gift details in admin and invoice.

### Phase D — Editorial + lead-gen (4–5 days)

1. `/our-story` + timeline component + admin data.
2. `/weddings`, `/corporate`, `/events` + shared lead form + admin inbox.
3. Contact page alignment.
4. Acceptance: every claim verified; leads stored with reference; no PII in URLs; consent recorded.

### Phase E — Locations upgrade (2–3 days)

1. City chips + counts.
2. Split list/map, mobile map sheet.
3. Outlet cards + JSON-LD.
4. Acceptance: only published outlets; directions/call work; no delivery promises; map degrades gracefully without a key.

### Phase F — QA, SEO, performance (2–3 days)

1. Metadata/canonical/OG/sitemap for every new route.
2. Visual regression at 320/375/768/1024/1440.
3. axe + keyboard + screen-reader smoke.
4. Bundle/image audit, LCP/CLS/INP.
5. Policy content sign-off; unknown fields remain hidden.
6. Acceptance: `pnpm run lint`, `typecheck`, `build` pass; no competitor asset or string present.

**Total:** roughly 19–26 focused person-days, plus content/photography time.

---

## 10. Acceptance checklist (parity without copying)

- [ ] Every benchmark public page has a BAKINFY equivalent or a documented reason to omit it.
- [ ] Section order and interaction pattern match; visual identity is BAKINFY's.
- [ ] No benchmark name, logo, copy, image, illustration, client logo, press logo, phone, address, CIN, GSTIN or FSSAI number exists anywhere in the repo.
- [ ] No invented price, MOQ, delivery rule, certification, review, award, hours or statistic.
- [ ] All new pages work at 320 px, keyboard-only, reduced motion, 200% zoom.
- [ ] Gift-box and hamper prices are server-authoritative.
- [ ] Lead forms are rate-limited and consent-recorded.
- [ ] New routes are in the sitemap exactly once; private routes are `noindex`.
- [ ] `pnpm run lint`, `pnpm run typecheck`, `pnpm run build` pass.
- [ ] `docs/02`, `docs/17`, `docs/18`, `PROJECT_STATUS.md` updated with the new routes/components.

---

## 11. Decisions needed before Phase A

1. **Brand boundary (recommended: parity of structure, original skin).** Confirm we are not copying benchmark text/images/trade dress. If the intent is a literal visual clone, that is a legal risk I should not implement.
2. **Assets.** Do you have a logo, packaging shots, product photography, kitchen photos and outlet photos? If not, Phase A/D use clearly labelled placeholders and no fake food imagery.
3. **Gifting model.** Is the box builder a real purchasable SKU (recommended, using existing cart) or an enquiry-only flow at launch?
4. **Locations map.** Google Maps key, MapLibre + OSM, or keyless static map + "Open in Maps" links?
5. **Scope order.** Build A→F as written, or ship A+B first for review before gifting?
6. **Statutory data.** Provide verified legal name, address, CIN, GSTIN, FSSAI, support channels and hours — or we omit those blocks until supplied.

---

## 12. What I will not do

- Scrape or re-host benchmark images, fonts, SVGs, PDFs or copy.
- Recreate their logo, product names or packaging.
- Publish unverified claims, logos, testimonials or press.
- Add a fake map, fake reviews, fake stock urgency or fake "as seen in" strip.
- Bypass delivery validation or server-side pricing for a smoother-looking checkout.

The fastest legitimate route to "it feels exactly like that site" is: **same page map, same section rhythm, same interaction grammar, BAKINFY's own brand and truth.**
