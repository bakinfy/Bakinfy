# 17 — Page Wireframe Specifications

> Status: Phase 02 specification. Every route below exists only as documentation. No page, component or data source is implemented. Values shown as `TBD` must come from configuration or founder approval and must never be hardcoded.
>
> Route authority: `docs/02-information-architecture.md` §1. This document does not add canonical routes. Where a required experience has no canonical route, it is specified as a **state of an existing route** and the gap is recorded in §9.

## 1. How to read a page spec

Every specification contains the same fifteen fields:

| # | Field | What it must answer |
| --- | --- | --- |
| 1 | Purpose | The single job of the page |
| 2 | Target user | Who arrives, with what intent and access |
| 3 | Entry points | How the user gets here |
| 4 | Layout regions | Desktop composition at ≥1024px |
| 5 | Content hierarchy | Ordered content and its visual weight |
| 6 | Components | Component IDs from `docs/18` |
| 7 | Actions | Primary and secondary actions, and their consequence |
| 8 | Navigation | Header/sidebar state, breadcrumbs, back behaviour, exit |
| 9 | Data needed | Entities from `docs/06` and safe fields only |
| 10 | Empty state | What shows when there is no content |
| 11 | Loading state | What shows while data resolves |
| 12 | Error state | What shows when the request fails |
| 13 | Mobile behaviour | Composition below 768px, including sticky elements |
| 14 | Accessibility | Page-specific obligations beyond `docs/21` |
| 15 | Related P0 | Stable requirement IDs |

**Wireframe notation used below**

```txt
[ Header ]
┌───────────────┬──────────────────────┐
│ region        │ region               │
└───────────────┴──────────────────────┘
(CTA) = action     ⟨state⟩ = conditional state
```

ASCII layouts are schematic, not pixel-accurate. Spacing, type and colour come from `docs/16`.

**Global component:** CMP-05 skip link is present on every page and in every shell; it is not repeated in each page's component list. CMP-01/01b, CMP-02, CMP-03 and CMP-34 are shell components shared across the pages noted in their entries.

## 2. Page index

### 2.1 Public storefront

| ID | Route | Page | Template | P0 |
| --- | --- | --- | --- | --- |
| PG-PUB-01 | `/` | Homepage | Editorial | P0-SF-01, P0-SF-10, P0-SF-11 |
| PG-PUB-02 | `/shop` | Shop | Catalogue | P0-SF-02, P0-B2C-01 |
| PG-PUB-03 | `/categories/[slug]` | Category | Catalogue + hero | P0-SF-03, P0-B2C-01, P0-B2C-02 |
| PG-PUB-04 | `/search` | Search results | Catalogue + query | P0-SF-05, P0-B2C-02 |
| PG-PUB-05 | `/products/[slug]` | Product detail | Commerce detail | P0-SF-04, P0-B2C-03 |
| PG-PUB-06 | `/custom-cakes` | Custom cake enquiry | Form + editorial | P0-B2B-10, P0-ADM-14 |
| PG-PUB-07 | `/custom-cakes` ⟨submitted⟩ | Enquiry confirmation | State | P0-B2B-10 |
| PG-PUB-08 | `/quotes/[secureToken]` | Secure guest quote verification, response and acceptance | Document | P0-B2B-10, P0-ADM-14 |
| PG-PUB-09 | `/about` | About | Editorial prose | P0-SF-06 |
| PG-PUB-10 | `/our-kitchen` | Our Kitchen | Editorial prose | P0-SF-06 |
| PG-PUB-11 | `/contact` | Contact | Form + channels | P0-SF-07 |
| PG-PUB-12 | `/faq` | FAQ | Disclosure list | P0-SF-08 |
| PG-PUB-13 | `/policies/*` | Policy pages (4) | Prose + TOC | P0-SF-09 |

### 2.2 B2C account, cart and checkout

| ID | Route | Page | Template | P0 |
| --- | --- | --- | --- | --- |
| PG-B2C-01 | `/cart` | Cart | Commerce two-column | P0-B2C-03, P0-B2C-05 |
| PG-B2C-02 | `/checkout` | Checkout | Stepped form | P0-B2C-04, P0-B2C-05, P0-B2C-06 |
| PG-B2C-03 | `/checkout` ⟨step 2⟩ | Delivery date and time selection | Stepped form | P0-B2C-10 |
| PG-B2C-04 | `/order/confirmation/[reference]` | Order confirmation | Status document | P0-B2C-07, P0-B2C-08 |
| PG-B2C-05 | `/account` | Account overview | Account shell | P0-B2C-09 (conditional) |
| PG-B2C-06 | `/account/orders` | Order history | List/table | P0-B2C-09 (conditional) |
| PG-B2C-07 | `/account/orders/[id]` | Order detail | Status document | P0-B2C-08, P0-B2C-09 (conditional) |
| PG-B2C-08 | `/login` | Sign in | Auth card | P0-B2C-09 (conditional) |
| PG-B2C-09 | `/account/profile` | Profile | Settings form | P0-B2C-09 (conditional) |
| PG-B2C-10 | `/account/quotes/[quoteId]` | Authorised quote detail and acceptance | Document | P0-B2B-10 (conditional) |

### 2.3 B2B portal

| ID | Route | Page | Template | P0 |
| --- | --- | --- | --- | --- |
| PG-B2B-01 | `/wholesale` | Wholesale landing | Public editorial | P0-B2B-01 |
| PG-B2B-02 | `/wholesale/register` | Business application | Stepped form | P0-B2B-02 |
| PG-B2B-03 | `/wholesale/application-status` | Application status | Status document | P0-B2B-03 |
| PG-B2B-04 | `/wholesale/catalogue` | Wholesale catalogue | Protected catalogue | P0-B2B-04, P0-B2B-05, P0-B2B-06, P0-B2B-08 |
| PG-B2B-05 | `/wholesale/products/[slug]` | Wholesale product detail | Protected detail | P0-B2B-04, P0-B2B-05, P0-B2B-06, P0-B2B-07, P0-B2B-08 |
| PG-B2B-06 | `/wholesale/cart` | Bulk cart | Protected table | P0-B2B-08, P0-B2B-09 |
| PG-B2B-07 | `/wholesale/checkout` | B2B checkout | Stepped form | P0-B2B-09, P0-B2C-06, P0-B2C-10 |
| PG-B2B-08 | `/business` | Business dashboard | Business shell | P0-B2B-12 |
| PG-B2B-09 | `/business/orders` | Business orders | List/table | P0-B2B-11, P0-B2B-12 |
| PG-B2B-10 | `/business/orders/[id]` | Business order detail | Status document | P0-B2B-11, P0-B2B-12 |
| PG-B2B-11 | `/business/quotes` | Quotes and new request | Master–detail | P0-B2B-10, P0-B2B-12 |
| PG-B2B-12 | `/business/quotes/[quoteId]` | Quote detail and acceptance | Document | P0-B2B-10 |
| PG-B2B-13 | `/business/profile` | Business profile | Settings form | P0-B2B-12 |

### 2.4 Admin

| ID | Route | Page | Template | P0 |
| --- | --- | --- | --- | --- |
| PG-ADM-01 | `admin /dashboard` | Overview | Dashboard | P0-ADM-01, P0-ADM-02 |
| PG-ADM-02 | `admin /products` | Products list | Data table | P0-ADM-03, P0-ADM-08 |
| PG-ADM-03 | `admin /products/new` | Create product | Editor | P0-ADM-03, P0-ADM-05, P0-ADM-07 |
| PG-ADM-04 | `admin /products/[id]` | Edit product | Editor with tabs | P0-ADM-03, P0-ADM-04, P0-ADM-05, P0-ADM-06, P0-ADM-07, P0-ADM-08, P0-ADM-09 |
| PG-ADM-05 | `admin /categories` | Categories | List + drawer | P0-ADM-04, P0-ADM-15 |
| PG-ADM-06 | `admin /orders` | Orders | Data table | P0-ADM-10, P0-ADM-11 |
| PG-ADM-07 | `admin /orders/[id]` | Order detail | Record detail | P0-ADM-10, P0-ADM-11, P0-ADM-12 |
| PG-ADM-08 | `admin /businesses` | Businesses | Data table | P0-ADM-13 |
| PG-ADM-09 | `admin /businesses/[id]` | Business verification | Record detail | P0-ADM-13, P0-ADM-06 |
| PG-ADM-10 | `admin /quotes` | Quote queue | Data table | P0-ADM-14 |
| PG-ADM-11 | `admin /quotes/[quoteId]` | Quote detail | Document editor | P0-ADM-14 |
| PG-ADM-12 | `admin /customers` | Customers | Search + drawer | P0-ADM-10, P0-ADM-11 |
| PG-ADM-13 | `admin /content` | Content | Tabbed editor | P0-ADM-15, P0-SF-11 |
| PG-ADM-14 | `admin /delivery` | Delivery configuration | Settings + table | P0-B2C-10; supporting admin scope (no dedicated P0-ADM ID) |
| PG-ADM-15 | `admin /settings` | Settings | Settings form | P0-ADM-01, P0-ADM-02 |
| PG-ADM-16 | `admin /audit-log` | Audit log | Read-only table | P0-ADM-12, P0-ADM-13 |
| PG-ADM-17 | `admin /login` | Admin sign-in | Auth card | P0-ADM-01 |
| PG-ADM-18 | `admin /locations` | Locations list | Data table | P0-LOC-04 |
| PG-ADM-19 | `admin /locations/[id]` | Location editor | Editor with sections | P0-LOC-04 |

### 2.5 Locations (founder-approved)

| ID | Route (host `locations.bakinfy.com`) | Page | Template | P0 |
| --- | --- | --- | --- | --- |
| PG-LOC-01 | `/` | Locations home | Editorial + finder entry | P0-LOC-01 (founder-approved) |
| PG-LOC-02 | `/locations` | Location directory | Search + cards + optional map | P0-LOC-02 (founder-approved) |
| PG-LOC-03 | `/locations/[slug]` | Outlet detail | Detail + directions | P0-LOC-03 (founder-approved) |
| PG-LOC-04 | `/city/[citySlug]` | City/area page | Editorial + outlet list | P0-LOC-04 (founder-approved) |

**Coverage notes:** ID ranges in the P0 column are inclusive (`P0-ADM-03–09` covers every ID in that range). **P0-SF-12** applies to every public page's metadata, canonical, sitemap and robots output and is therefore not repeated per row. Pages without a dedicated P0 ID are recorded in `docs/23` §3.5 and X-01. Quote status labels follow the confirmed state set in `docs/06` §8 and `docs/19` §10.4. The baseline index contained 53 page/state specifications across 56 canonical routes. After the founder-approved UDE amendment it contains **59 page/state specifications across 62 host-qualified canonical routes**; the Admin host root is not a canonical page and the quote state pages are canonical routes.

## 3. Global page chrome

| Element | Storefront (Commerce B2C) | Business (Commerce B2B) | Admin | Locations |
| --- | --- | --- | --- | --- |
| Announcement strip | Optional, admin-managed, dismissible | None | None | Optional approved local notice, dismissible |
| Header height | 72 desktop / 64 mobile | 72 / 64 | 64 top bar | 72 / 64 |
| Sidebar | None | None | 240px, collapsible | None |
| Footer | Full, four groups | Slim, three groups | None | Slim: Policies, Shop, Wholesale, About, Contact |
| Max width | 1280 content / 1440 wide | 1280 | 1600 fluid | 1280 content |
| Page background | Ivory | Ivory | Ivory | Ivory |
| Sticky elements | Product purchase bar (mobile), checkout action bar | Cart summary (desktop), action bar (mobile) | Table header, save bar | Finder/search controls (directory only) |
| Motion | Editorial, restrained | Minimal | Minimal, no entrance animation | Restrained, map/list transitions only when meaningful |
| Cart/account state | Cart + optional account | Cart + business context | None | None |

---

## 4. Public storefront pages

### PG-PUB-01 — Homepage · `/`

| Field | Specification |
| --- | --- |
| **1. Purpose** | State who BAKINFY is, prove the 100% eggless premium proposition, and route the visitor to Shop, Custom Cakes or Wholesale within one screen. |
| **2. Target user** | Anonymous visitor, first-time B2C buyer, returning customer, café/restaurant buyer evaluating wholesale. |
| **3. Entry points** | Direct/domain, search engine, social link, campaign link, shared product link, logo click from any public page. |
| **4. Layout — desktop** | `[optional announcement 40px]` `[header 72px]` `[hero: 12-col split, text 5 cols / image 7 cols, min 560px]` `[gold hairline + 3 verified facts]` `[categories 5-up]` `[featured section A: image 6 / text 6]` `[featured products 4-up]` `[eggless statement band, navy inverse, full-bleed]` `[featured section B: product rail 4-up]` `[custom cake split band]` `[wholesale band, white panel]` `[brand/kitchen story split]` `[FAQ preview only if verified]` `[footer]` |
| **5. Content hierarchy** | 1) Hero headline + Shop/Wholesale CTA. 2) Category discovery. 3) Featured products. 4) Eggless proposition. 5) Custom cake enquiry. 6) Wholesale. 7) Brand/kitchen story. 8) FAQ/policy utilities. |
| **6. Components** | CMP-01 header, CMP-02 desktop nav, CMP-03 mobile nav, CMP-04 search entry, CMP-06 category card, CMP-07 product card, CMP-08 product grid, CMP-10 eggless indicator, CMP-12 price display, CMP-31 announcement strip, CMP-32 editorial band, CMP-33 fact strip, CMP-34 footer, CMP-35 section heading. |
| **7. Actions** | **Primary:** Shop (navy). **Secondary:** Wholesale (outline). Tertiary: Start a custom-cake enquiry; View all products; Explore categories. All CTAs are links except the announcement dismiss. |
| **8. Navigation** | Header transparent-over-ivory (not over image), becomes solid white after 24px scroll with a hairline border. Logo returns home. No breadcrumbs. Footer contains policy, contact, wholesale and account links. |
| **9. Data needed** | Published categories (`categories.is_visible`, ordered), admin-managed `homepage_sections` (hero, A, B, custom-cake band, wholesale band, story), `featured_categories`, published B2C products for featured slots, optional announcement from settings/content. No prices are invented; if a product has no price it is not featured. |
| **10. Empty state** | If no featured products: hide the product section entirely and show the category grid plus a "Shop all" link. If no categories: show a restrained "Catalogue is being prepared" panel with contact link; never show placeholder products. If no hero content is published: render the approved fallback hero copy from content settings, not hardcoded marketing copy. |
| **11. Loading state** | Server-rendered shell with reserved media space (aspect-ratio boxes) and text skeletons for dynamic sections. Hero image is the LCP candidate: priority load, no skeleton over it. No full-page spinner. |
| **12. Error state** | Section-level: a failed featured section is omitted and replaced by the next valid section; a page-level failure renders the shell with a non-blocking "Some content could not load" panel and a Retry link. Never blank the whole homepage for one failed rail. |
| **13. Mobile** | Order: hero text (eyebrow, h1, 1-line sub, stacked CTAs) → 4:5 art-directed image → fact strip (horizontal scroll with visible edges, or 1-per-row stack at ≤360) → categories 2-up → featured products 2-up → eggless band → custom cake band → wholesale band → story → footer. Category rail does not use a hidden-scroll-only pattern: a "View all categories" link is always present. |
| **14. Accessibility** | One `h1` (hero). Sections use `h2`. Hero image alt describes the product/scene, not "hero image". Announcement strip is a labelled region and dismiss button has an accessible name. Horizontal rails are keyboard-scrollable and do not trap focus. Decorative rules use `aria-hidden`. |
| **15. Related P0** | P0-SF-01, P0-SF-10, P0-SF-11, P0-SF-12, P0-B2C-01, P0-B2B-01 (entry), P0-B2B-10 (custom cake entry) |

**Notes and constraints**

- No auto-advancing carousel. If the hero has multiple slides (P1), it must have visible controls, pause and no autoplay under reduced motion.
- No fake reviews, ratings, "as seen in", awards or delivery promises.
- "The Art of Fine Baking." may appear as an eyebrow or hero line **only with the provisional marker in design artefacts** until approved.
- The three fact-strip items must come from approved facts: 100% eggless, baked in Varanasi, one central kitchen. Any additional fact requires verification.

---

### PG-PUB-02 — Shop · `/shop`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Provide a complete, filterable view of every published, B2C-eligible product and a reliable entry into categories. |
| **2. Target user** | Visitor or customer who wants to browse everything without choosing a category first. |
| **3. Entry points** | Header "Shop", homepage "Shop all", footer, category "View all", search empty state, campaign links. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[page head: h1 + intro 65ch + result count]` `[toolbar: active filter chips, sort, mobile filter trigger]` `[12-col: filter rail 3 cols (240px, sticky top 96) + product grid 9 cols, 3-up at lg / 4-up at xl]` `[pagination]` `[SEO intro block, approved copy only]` `[footer]` |
| **5. Content hierarchy** | 1) Page title and scope. 2) Result count. 3) Filters and sort. 4) Product grid. 5) Pagination. 6) Supporting copy. |
| **6. Components** | CMP-01/02/03, CMP-07 product card, CMP-08 grid, CMP-12 price, CMP-10 eggless, CMP-14 filter rail, CMP-15 filter chip, CMP-16 sort select, CMP-17 pagination, CMP-18 breadcrumbs, CMP-36 empty state. |
| **7. Actions** | **Primary:** open a product. **Secondary:** apply/clear filters, change sort, paginate. A "Clear all" action appears only when filters are active. |
| **8. Navigation** | Breadcrumb: Home / Shop. Filters update query parameters without full reload where supported and remain shareable. Back restores the previous scroll position and filter state. |
| **9. Data needed** | Published B2C products (`status=published`, `is_b2c_visible`), category, primary media, active variant price range, availability state, eggless flag. Filter facets from real attributes only. Total count. |
| **10. Empty state** | Two variants: (a) catalogue genuinely empty — "Our catalogue is being prepared" + contact link; (b) filters return nothing — "No products match these filters" + Clear all + category suggestions. Never fabricate products. |
| **11. Loading state** | Toolbar remains interactive; grid shows 8 skeleton cards with the exact final dimensions; result count shows a shimmer or is omitted until known. Filter changes show a subtle pending state on the grid, not a full-page overlay. |
| **12. Error state** | Grid region shows "We couldn't load products" + Retry; filters remain visible; a support link is offered. If pagination fails, keep existing results and show an inline retry at the pagination control. |
| **13. Mobile** | Filters move to a bottom sheet triggered by a sticky "Filter (n)" button paired with Sort. Grid 2-up at ≥400px, 1-up below 360px if card text would truncate. Pagination becomes "Load more" only if SEO rules permit; otherwise numbered pages. Filter sheet has Apply and Clear all, and the button label reflects the active count. |
| **14. Accessibility** | Filter groups use `fieldset`/`legend`. Result count is announced politely after a filter change. Active filter chips have accessible remove names. Sort uses a labelled native select. Grid is a list; each card has one link with a descriptive accessible name (product name + variant range, not "View product"). |
| **15. Related P0** | P0-SF-02, P0-B2C-01, P0-B2C-02, P0-SF-12 (canonical/filter indexation) |

---

### PG-PUB-03 — Category · `/categories/[slug]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Present one confirmed category with its intro, eligible products, filters and sort, and a clear path deeper into the catalogue. |
| **2. Target user** | Visitor with a category intent ("cakes", "pastries", "brownies"), returning customer, search-engine visitor. |
| **3. Entry points** | Homepage category card, header Shop panel, breadcrumb, search results, footer, shared link. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[category hero: 12-col, image 7 (3:2) / text 5: eyebrow, h1, intro, optional subcategory links]` `[toolbar]` `[filter rail + grid as `/shop`]` `[pagination]` `[category SEO/story block, prose 68ch]` `[related categories 3-up]` `[footer]` |
| **5. Content hierarchy** | 1) Category name. 2) Short intro that sets expectation. 3) Products. 4) Filters. 5) Category story/SEO copy. 6) Related categories. |
| **6. Components** | CMP-01/02/03, CMP-06, CMP-07, CMP-08, CMP-12, CMP-14–17, CMP-18, CMP-32, CMP-36. |
| **7. Actions** | **Primary:** open product. **Secondary:** filter, sort, clear, paginate, jump to related category. |
| **8. Navigation** | Breadcrumb: Home / Shop / {Category}. Category hero does not repeat the header nav. Unknown/hidden slug renders the storefront not-found page, never a redirect to `/shop` that hides the error. |
| **9. Data needed** | Visible category by slug (name, description, image, SEO fields), published B2C products in category, facet data, sibling/related categories, pagination metadata. |
| **10. Empty state** | Visible category with no eligible products: keep the hero and intro, show "No products in this category yet" + Shop all. Hidden or unknown category: 404 with links to Shop and Home. |
| **11. Loading state** | Hero renders from cached category data; grid skeleton 6–8 cards; intro remains visible. |
| **12. Error state** | If the category exists but products fail: hero + "Products couldn't load" + Retry. If the category lookup fails: page-level error with Home/Shop links. |
| **13. Mobile** | Hero stacks image then text; image 3:2 cropped to 4:3. Subcategory links become a horizontal chip row (wrap, not scroll-only). Filters in bottom sheet. Grid 2-up. |
| **14. Accessibility** | One `h1` = category name. Hero image alt describes the category, not "category image". Subcategory chips are links with `aria-current` where applicable. Pagination has a labelled nav. SEO copy follows the grid so screen-reader users reach products first. |
| **15. Related P0** | P0-SF-03, P0-SF-02, P0-B2C-01, P0-B2C-02, P0-SF-12 |

---

### PG-PUB-04 — Search · `/search`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Return relevant, eligible products for a query and recover gracefully when nothing matches. |
| **2. Target user** | Visitor who knows what they want, or is exploring by term ("eggless birthday cake"). |
| **3. Entry points** | Header search icon/field, mobile search overlay, homepage, category empty state, direct URL with `?q=`. |
| **4. Layout — desktop** | `[header]` `[search head: h1 "Search", large search field 640px, query summary]` `[result count + sort]` `[optional filter rail + grid, or full-width grid]` `[pagination]` `[browse categories fallback]` `[footer]` |
| **5. Content hierarchy** | 1) Query. 2) Result count. 3) Results. 4) Refinement controls. 5) Alternative browsing. |
| **6. Components** | CMP-01/02/03, CMP-04 search, CMP-07, CMP-08, CMP-12, CMP-15, CMP-16, CMP-17, CMP-36, CMP-37 no-results suggestions. |
| **7. Actions** | **Primary:** submit query / open result. **Secondary:** clear query, filter, sort, browse a suggested category. |
| **8. Navigation** | No breadcrumb (search is a utility page). Submitting updates `?q=` and is shareable. `/search` is `noindex, follow`; filter combinations are not canonical landing pages. Back restores the previous query. |
| **9. Data needed** | Query string, eligible published B2C products, safe highlighted attributes, result count, facets, pagination, suggested categories. Searchable fields and ranking remain TBD. |
| **10. Empty state** | "No results for '{query}'" + spelling suggestion (only if a real suggestion service exists), 3–5 confirmed category links, and a "Browse all products" action. Never suggest unpublished or B2B-only products. |
| **11. Loading state** | Results region shows 6 skeleton cards after submit; the query remains editable; no layout shift in the search field. |
| **12. Error state** | "Search is temporarily unavailable" + Retry + Browse shop link. Rate limit: "Too many searches. Please wait a moment and try again." with the retry disabled until the stated window passes (window value from the server, not invented). |
| **13. Mobile** | Search field full-width at top, autofocus on overlay open, `inputMode="search"`, clear button 44px. Results 2-up. Filters optional; if the catalogue is small, omit filters on search to reduce complexity. |
| **14. Accessibility** | Search input has a visible label or an accessible name plus placeholder example. Result count in `aria-live="polite"`. No-results heading receives focus after submit. Keyboard: Enter submits, Escape clears when the field has content. |
| **15. Related P0** | P0-SF-05, P0-B2C-02, P0-SF-12 |

---

### PG-PUB-05 — Product detail · `/products/[slug]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Give enough sensory and factual information to choose a variant and add the correct product to the cart with confidence. |
| **2. Target user** | Visitor ready to evaluate a specific product; returning customer; gift buyer; search-engine visitor. |
| **3. Entry points** | Grid/card, search result, related product, homepage featured slot, shared link, category page. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[12-col: gallery 7 cols (vertical thumbs 72px + main 4:5) / purchase panel 5 cols, sticky top 96]` `[gold hairline]` `[detail accordions: description, verified ingredients/allergens, storage, delivery & returns]` `[related products 4-up]` `[footer]` |
| **5. Content hierarchy** | 1) Image. 2) Name. 3) Eggless marker. 4) Price for selected variant. 5) Variant. 6) Quantity. 7) Add to cart. 8) Availability/delivery note. 9) Description. 10) Verified facts. 11) Related. |
| **6. Components** | CMP-01/02/03, CMP-07, CMP-09 gallery, CMP-10 eggless, CMP-11 variant selector, CMP-12 price, CMP-13 quantity, CMP-19 availability note, CMP-20 add-to-cart bar, CMP-38 accordion, CMP-39 lightbox, CMP-18 breadcrumbs, CMP-08 related grid. |
| **7. Actions** | **Primary:** Add to cart (disabled until a valid variant and quantity exist). **Secondary:** change image, select variant, adjust quantity, open lightbox, view delivery policy. No "Buy now" in P0; no wishlist (P1). |
| **8. Navigation** | Breadcrumb: Home / Shop / {Category} / {Product}. Related products are links, not a carousel. Browser back returns to the grid with scroll and filters intact. Mobile has a back affordance to the category. |
| **9. Data needed** | Published B2C product, media ordered with alt text, variants with active state and price, availability, eggless flag, verified ingredients/allergens (nullable), storage (nullable), category, related products, SEO metadata. |
| **10. Empty state** | Not applicable as a page state; a product with no media uses a branded fallback tile with the product name, and the layout must not collapse. A product with no variants cannot be published; if encountered, show "Currently unavailable" and disable purchase. |
| **11. Loading state** | Gallery and purchase panel reserve exact aspect ratios and heights; price/variant area shows a compact skeleton. The page must not jump when the price resolves. |
| **12. Error state** | Invalid/unpublished slug: 404 with Shop/Home links. Variant/price failure: purchase panel shows "We couldn't load purchase options" + Retry; add-to-cart disabled. Add-to-cart failure: inline error next to the button + preserved variant/quantity; toast is secondary. |
| **13. Mobile** | Full-bleed gallery with pagination dots and image counter; title/price below; variant selector as stacked radio rows; quantity; sticky bottom bar (72px + safe area) with price + "Add to cart". Description and verified facts follow. Sticky bar hides when the footer is in view. |
| **14. Accessibility** | Variant group is a `fieldset` with a `legend`. Change of variant announces the updated price via a polite live region. Gallery thumbnails are buttons with names ("View image 2 of 5"); lightbox is a dialog with arrow-key navigation and focus return. Quantity input has a label, not just +/- buttons. Sticky bar must not cover focused fields (scroll padding). |
| **15. Related P0** | P0-SF-04, P0-B2C-03, P0-B2C-01, P0-SF-12 |

**Custom-cake exclusion:** `/products/[slug]` never represents a custom cake. Quote-only items, if they exist in the catalogue, must not show an add-to-cart control; they render the "Quote required" badge and link to `/custom-cakes`.

---

### PG-PUB-06 — Custom cake enquiry · `/custom-cakes`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Explain the custom-cake process and collect a structured enquiry that admin can assess and quote. |
| **2. Target user** | Customer planning a celebration who needs a bespoke cake; does not expect instant purchase. |
| **3. Entry points** | Header "Custom Cakes", homepage band, product/category cross-link, footer, shared link, search. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[hero: text 6 / image 6, eyebrow "Custom & celebration cakes", h1, 2-line intro, enquiry notice]` `[process: 3 steps horizontal]` `[12-col: form 7 cols / context rail 5 cols sticky]` `[what we need / what happens next]` `[FAQ 3 items]` `[footer]` |
| **5. Content hierarchy** | 1) Enquiry, not purchase. 2) What can be requested. 3) The three-step process. 4) Form. 5) Response expectations (only if approved). 6) Help. |
| **6. Components** | CMP-01/02/03, CMP-40 process steps, CMP-41 enquiry form, CMP-42 date field, CMP-43 textarea with counter, CMP-44 file upload, CMP-45 context panel, CMP-38 accordion, CMP-18. |
| **7. Actions** | **Primary:** Submit enquiry. **Secondary:** remove uploaded image, save nothing (no draft), contact the bakery. Submit is disabled while pending and after a successful submission. |
| **8. Navigation** | Breadcrumb: Home / Custom Cakes. A "How quotes work" anchor link scrolls to the process. Submission replaces the form with the confirmation state (PG-PUB-07); back does not resubmit (POST handled server-side with idempotency). |
| **9. Data needed** | Configurable enquiry field definitions (event date, size, flavour, design notes, reference image toggle), approved process copy, contact channel for help, privacy notice version. No price, lead time or deposit. |
| **10. Empty state** | Not applicable; the form is the page. If enquiries are temporarily disabled, show a closed state with the reason category ("We're not accepting new custom-cake enquiries right now") and a contact link — never a dead form. |
| **11. Loading state** | Static page; submit button shows "Sending enquiry…" with spinner, dimensions preserved, `aria-busy`. Upload shows a determinate progress bar and filename. |
| **12. Error state** | Field-level validation with summary; upload type/size rejection with the accepted formats and limit (from configuration); server failure preserves every field and the selected file where possible, with "Your enquiry wasn't sent" + Retry; rate limit states the wait window. |
| **13. Mobile** | Hero image first or after the headline? Headline and notice first, image second, so the enquiry framing is immediate. Form single column, 52px controls, date input native, textarea 6 rows, image upload with camera/gallery choice. Sticky submit at the end only (no sticky bar on long forms). |
| **14. Accessibility** | Required fields marked in text. Date field has a visible format hint and accepts keyboard entry. File upload is a labelled button plus a visible filename; drag-and-drop is optional. Character counter is associated and announced only near the limit. Error summary receives focus. The "enquiry, not purchase" message is visible text, not a tooltip. |
| **15. Related P0** | P0-B2B-10, P0-ADM-14, P0-SF-11 (entry content), P0-SF-07 (contact fallback) |

**Fields (structure fixed; options and requirements TBD):**

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Full name | text | Yes | `autocomplete="name"` |
| Email | email | Yes | `autocomplete="email"` |
| Phone | tel | Yes | `autocomplete="tel"`, +91 handling |
| Preferred contact | radio: email / phone | Yes | No WhatsApp option unless a provider is approved |
| Event date | date | Yes | Native date input; min today; max configured |
| Cake size | select | Yes | Options from configuration; no invented sizes |
| Flavour | select | Yes | Options from configuration; no invented flavours |
| Design notes | textarea | Yes | 20–800 characters; counter after 600 |
| Reference image | file | Optional (if enabled) | JPG/PNG/WebP, limit from configuration; one file in P0 |
| Occasion | select | Optional | Only if an approved option list exists |
| Consent | checkbox | Yes | Privacy notice link; not pre-ticked |

---

### PG-PUB-07 — Enquiry confirmation ⟨state of `/custom-cakes`⟩

| Field | Specification |
| --- | --- |
| **1. Purpose** | Confirm receipt, set expectations honestly and give the customer a way back to their enquiry. |
| **2. Target user** | Customer immediately after submitting an enquiry. |
| **3. Entry points** | Successful POST to the enquiry form; secure link from the acknowledgement (if notifications are configured). |
| **4. Layout — desktop** | `[header]` `[centred 720px panel: success icon, h1 "Enquiry received", reference, summary of submitted details, what happens next, quote status link, support]` `[footer]` |
| **5. Content hierarchy** | 1) Received. 2) Reference. 3) What was submitted. 4) What happens next (no invented timeline). 5) How to add information. |
| **6. Components** | CMP-01/02/03, CMP-46 status panel, CMP-47 summary list, CMP-48 reference/copy, CMP-49 next-steps list. |
| **7. Actions** | **Primary:** View quote status (secure link) when available; otherwise "Back to shop". **Secondary:** contact support, copy reference. |
| **8. Navigation** | No breadcrumb. The form is not reachable with browser Back without a warning; a fresh visit to `/custom-cakes` starts a new enquiry. No resubmit on refresh. |
| **9. Data needed** | Enquiry reference (opaque), submitted summary (name, event date, size, flavour, notes), created time, current status (`submitted`), secure quote link/token. |
| **10. Empty state** | A direct visit without a valid enquiry reference shows the form page with an info alert: "Start a new enquiry below." No fabricated confirmation. |
| **11. Loading state** | The page is server-rendered; a brief skeleton status panel on slow networks. |
| **12. Error state** | Invalid/expired reference: "We couldn't find that enquiry" + Start a new enquiry + Contact. Never expose another customer's data. |
| **13. Mobile** | Single column, summary as labelled rows, reference wraps without breaking, copy button 44px. |
| **14. Accessibility** | Success is announced on load (`role="status"`), heading receives focus. Reference is readable by screen readers character by character if monospaced; provide "Copy reference" with confirmation. |
| **15. Related P0** | P0-B2B-10, P0-ADM-14 |

---

### PG-PUB-08 — Secure guest quote verification and response · `/quotes/[secureToken]`

> **Access:** private, `noindex` and excluded from the sitemap. The unguessable, revocable token identifies the quote but does not authorise disclosure. Recipient identity is verified against the quote contact channel before details are shown or accept/decline is enabled. No personal information is placed in the URL, and the token is never logged or sent to analytics.

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let the intended guest customer verify control of the quote contact channel, then review and accept or decline the quote before expiry. |
| **2. Target user** | Guest customer who submitted a custom-cake enquiry and received a secure quote link. An approved B2B recipient is handed off to `/business/quotes/[quoteId]` after membership sign-in. |
| **3. Entry points** | Secure link in the quote notification; "View quote status" from the enquiry confirmation when a verified link is available. |
| **4. Layout — desktop** | Verification gate: `[header]` `[compact 560px panel: quote reference (safe), masked recipient hint, "Verify to continue", verification method, help]` `[footer]`. After verification: `[document 840px: brand line, "Quotation", reference, status chip, validity, customer/event summary, quoted lines table, terms, total, accept/decline actions]` `[help panel]` `[footer]`. |
| **5. Content hierarchy** | Pre-verification: 1) What is being opened. 2) Masked recipient hint. 3) Verification. 4) Help. Post-verification: 1) Status. 2) Validity. 3) What is quoted. 4) Total and terms. 5) Accept/decline. 6) Help. |
| **6. Components** | CMP-01/02/03, CMP-46 status panel, CMP-48 reference, CMP-50 quote document, CMP-51 line table, CMP-52 accept/decline bar, CMP-53 confirmation dialog, CMP-60 form states, CMP-70 auth card variant for recipient verification. |
| **7. Actions** | **Primary:** Verify recipient, then Accept quote (confirmation naming amount, validity and consequence). **Secondary:** Decline (optional reason, confirmation), contact support, print/save. Verification and accept/decline are rate-limited; accept is unavailable when expired, not `quoted`, already terminal, or unverified. |
| **8. Navigation** | No public breadcrumb; "Back to BAKINFY" returns to the homepage. The token stays out of analytics and external referrers. If the visitor is signed in but not authorised, offer sign-in as the correct customer or contact support; never switch identity silently. B2B handoff requires `/business/quotes/[quoteId]` and an approved membership. |
| **9. Data needed** | Token validity/revocation; safe quote reference; masked recipient hint; verification challenge state; after verification: status, issued/validity dates, quoted lines (description, quantity, unit price, line total), subtotal/tax/delivery if configured, total, terms snapshot, customer/event summary, accepted/declined timestamp, quote version. |
| **10. Empty state** | No quote yet: after verification, "Your enquiry is being reviewed" with the enquiry summary and current status. Before verification, do not reveal whether a quote exists; show only the verification gate or a safe not-found. |
| **11. Loading state** | Verification-panel skeleton; document skeleton only after verification. Actions remain hidden until status, validity and authorisation are known; never show Accept before verification. |
| **12. Error state** | Invalid/revoked token: non-enumerating "This link is not available" with Start a new enquiry/Contact, no quote data. Verification failure: safe retry with rate-limit messaging; never disclose the correct contact. Expired quote: document remains readable after verification with disabled Accept and "This quote expired on {date}" + Request a new quote. Accepted/declined/converted: show the state and next step. Server failure on accept: preserve state, show "We couldn't confirm your acceptance" + Retry, never imply success. |
| **13. Mobile** | Verification panel single column with 44px controls. Document reflows to stacked lines (description, qty × unit, line total), total pinned above the action bar, accept/decline full-width. No horizontal scrolling. |
| **14. Accessibility** | Verification challenge has a visible label, instructions, error summary and focus management. Document uses headings and a real table with a caption. Status and validity are text, not colour. Confirmation dialog is labelled and describes the amount. After verification, focus moves to the document heading; after accept, to the new status heading. |
| **15. Related P0** | P0-B2B-10, P0-ADM-14, P0-B2C-08, P0-B2C-09 |

**Explicit prohibitions:** no countdown timer, no "offer ends", no deposit collection in P0, no direct add-to-cart, no payment on this page. Conversion, deposit and payment follow only the approved policy.

---

### PG-PUB-09 — About · `/about`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Build trust through a verified brand and craft story without inventing heritage, awards or claims. |
| **2. Target user** | Considered buyer, gift buyer, journalist, prospective B2B partner. |
| **3. Entry points** | Header "About", footer, homepage story link, Our Kitchen cross-link. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[editorial hero: display-l, intro, 16:9 image]` `[prose 68ch with pull quote]` `[values 3-up, each with a verified statement]` `[kitchen link band]` `[CTA: Shop / Wholesale]` `[footer]` |
| **5. Content hierarchy** | 1) Who we are. 2) Why eggless. 3) How we bake. 4) Where. 5) What next. |
| **6. Components** | CMP-01/02/03, CMP-32, CMP-54 pull quote, CMP-55 value card, CMP-18, CMP-34. |
| **7. Actions** | **Primary:** none (editorial page); the strongest action is "Visit Our Kitchen" or "Shop". **Secondary:** read policies, contact. |
| **8. Navigation** | Breadcrumb: Home / About. Cross-links to Our Kitchen, Shop and Wholesale. No auto-scroll. |
| **9. Data needed** | Published `content_pages` record with structured blocks, approved media and alt text, SEO fields. |
| **10. Empty state** | If the page is unpublished, return not-found or a "Being prepared" page with contact — never render lorem ipsum or invented history. |
| **11. Loading state** | Static/SSG; no skeleton required. If dynamic, prose skeleton only. |
| **12. Error state** | Page-level error with Home/Contact links; do not show partial unapproved copy. |
| **13. Mobile** | Single column, 20px margins, hero image 4:5, pull quote full width with generous space, values stacked. |
| **14. Accessibility** | Logical heading order, no heading used for visual size alone. Images have meaningful alt or empty alt if decorative. Pull quote is a `blockquote` with `cite` where applicable. |
| **15. Related P0** | P0-SF-06, P0-SF-12, P0-SF-01 (brand story) |

**Content gate:** every factual sentence requires an approved source. Until then the section is omitted, not softened into vague filler.

---

### PG-PUB-10 — Our Kitchen · `/our-kitchen`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Explain the central-kitchen model and baking approach using verified facts only, supporting the premium and eggless proposition. |
| **2. Target user** | Trust-seeking customer, B2B buyer assessing supply capability, curious visitor. |
| **3. Entry points** | About page, homepage story, footer, B2B landing cross-link. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[hero: h1 + intro + wide 21:9 kitchen image]` `[process: 3–4 steps with numbers]` `[prose + image pairs alternating]` `[standards list: only verified statements]` `[CTA: Shop / Wholesale]` `[footer]` |
| **5. Content hierarchy** | 1) One kitchen, one standard. 2) How production works. 3) What we do and do not claim. 4) Visit/shop. |
| **6. Components** | CMP-01/02/03, CMP-32, CMP-40 process steps (read-only variant), CMP-54, CMP-18, CMP-34. |
| **7. Actions** | **Primary:** Shop. **Secondary:** Wholesale, Contact. |
| **8. Navigation** | Breadcrumb: Home / Our Kitchen. Sibling link to About. |
| **9. Data needed** | Published content page, approved kitchen imagery, verified operational facts. Capacity, hours, certifications and equipment are not data unless approved. |
| **10. Empty state** | Unpublished: not-found or "Being prepared" with contact. No stock-photo kitchen presented as BAKINFY's. |
| **11. Loading state** | Static; none required. |
| **12. Error state** | Page-level error with Home/Contact. |
| **13. Mobile** | Image pairs stack image-then-text; process steps become a vertical numbered list; no horizontal timeline. |
| **14. Accessibility** | Process steps are an ordered list. Images of people have appropriate alt text; decorative textures empty alt. Numbers are not the only carrier of sequence. |
| **15. Related P0** | P0-SF-06, P0-SF-01, P0-SF-12 |

---

### PG-PUB-11 — Contact · `/contact`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Give a working, abuse-protected route to the bakery and set an honest expectation for a reply. |
| **2. Target user** | Customer with an order question, B2B prospect, supplier, general enquiry. |
| **3. Entry points** | Header/footer, order support links, policy pages, B2B landing "Talk to us". |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[h1 + intro]` `[12-col: form 7 / contact details 5]` `[response expectation note, only if approved]` `[FAQ links]` `[footer]` |
| **5. Content hierarchy** | 1) How to reach us. 2) Form. 3) Response expectation. 4) Order-specific help. 5) Policies. |
| **6. Components** | CMP-01/02/03, CMP-56 contact form, CMP-45 context panel, CMP-47 summary, CMP-36, CMP-18. |
| **7. Actions** | **Primary:** Send message. **Secondary:** copy email/phone, open policy, view FAQ. |
| **8. Navigation** | Breadcrumb: Home / Contact. Order-related links prefill the reference where safe. |
| **9. Data needed** | Approved contact channels (email, phone, address, hours) from settings; topic options; optional order reference; privacy notice version; rate-limit policy. All contact values TBD. |
| **10. Empty state** | If no channel is approved, the page shows the form only with "We'll respond using the contact details you provide" and no invented phone/address. |
| **11. Loading state** | Submit button pending state; no page skeleton. |
| **12. Error state** | Validation summary, field errors, spam/rate-limit message, server failure preserving input. A message is never reported as sent without server acceptance. |
| **13. Mobile** | Single column; contact channels above the form if phone/email are the primary path; form fields 52px; sticky send is not used. |
| **14. Accessibility** | Topic select labelled; message counter associated; error summary focused; success announced. Do not use a CAPTCHA that is keyboard-inaccessible; if bot protection is invisible, provide a fallback contact path. |
| **15. Related P0** | P0-SF-07, P0-SF-09 (policy links), P0-B2B-01 (prospect path) |

---

### PG-PUB-12 — FAQ · `/faq`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Answer recurring pre-purchase and policy questions with approved content and accessible disclosure. |
| **2. Target user** | Visitor with a specific question; customer checking delivery, eggless or custom-cake process. |
| **3. Entry points** | Header/footer, product page, checkout help, contact page, search engine. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[h1 + intro]` `[12-col: topic nav 3 / accordion list 9]` `[still need help panel]` `[footer]` |
| **5. Content hierarchy** | 1) Topics. 2) Questions. 3) Answers. 4) Contact fallback. |
| **6. Components** | CMP-01/02/03, CMP-38 accordion, CMP-57 topic nav, CMP-36, CMP-18. |
| **7. Actions** | **Primary:** expand a question. **Secondary:** jump to topic, contact support. |
| **8. Navigation** | Breadcrumb: Home / FAQ. Topic anchors update the URL hash. Expanding does not navigate. |
| **9. Data needed** | Approved FAQ entries grouped by topic, display order, last-reviewed date, optional related policy link. FAQPage structured data only when content is approved and visible. |
| **10. Empty state** | No approved FAQ: "Answers are being finalised" + Contact. Do not publish placeholder Q&A. |
| **11. Loading state** | Static; none required. |
| **12. Error state** | Page-level error with Contact. |
| **13. Mobile** | Topic nav becomes a horizontally wrapping chip row; accordion full width; answers 16px/1.6. |
| **14. Accessibility** | Accordion uses buttons with `aria-expanded` and `aria-controls`; panel labelled by the button; keyboard operable; no `details`-only styling that hides focus. Heading order: h1, topic h2, question h3 (or button inside h3). |
| **15. Related P0** | P0-SF-08, P0-SF-09, P0-SF-12 |

---

### PG-PUB-13 — Policy pages · `/policies/shipping-delivery`, `/policies/cancellation-refund`, `/policies/privacy`, `/policies/terms`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Publish approved policy content with a stable, linkable structure and an honest "not final" state. |
| **2. Target user** | Customer checking delivery, cancellation, privacy or terms; B2B buyer; compliance reviewer. |
| **3. Entry points** | Footer, checkout, product page, contact, FAQ, order confirmation, registration consent. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[h1 + last-updated + status note if provisional]` `[12-col: TOC 3 (sticky) / prose 8]` `[related policies]` `[contact panel]` `[footer]` |
| **5. Content hierarchy** | 1) Policy title and effective date. 2) Summary (optional). 3) Sections. 4) Contact. |
| **6. Components** | CMP-01/02/03, CMP-58 prose with TOC, CMP-59 last-updated/status, CMP-18, CMP-34. |
| **7. Actions** | **Primary:** none. **Secondary:** jump to section, contact, open related policy. |
| **8. Navigation** | Breadcrumb: Home / Policies / {Policy}. TOC anchors are shareable. No modal policies; checkout links open the page in a new tab only if the form state is preserved (prefer same-tab with state retention). |
| **9. Data needed** | Published `content_pages` record per slug, version/effective date, structured blocks, SEO fields, publication status. |
| **10. Empty state** | If content is unpublished or still TBD: render a clear "This policy is being finalised" page with the reason category and a contact link; mark `noindex` until approved. Never present placeholder legal text as final. |
| **11. Loading state** | Static; none required. |
| **12. Error state** | Unknown slug: 404 with policy index/contact. Fetch failure: error panel with Contact; do not show a cached draft. |
| **13. Mobile** | TOC becomes a collapsible "On this page" disclosure at the top; prose 20px margins; tables inside policy content scroll horizontally with a visible affordance. |
| **14. Accessibility** | Semantic headings, lists and tables; TOC is a labelled nav; last-updated is a `<time>` element; links are descriptive (no "click here"); 200% zoom supported. |
| **15. Related P0** | P0-SF-09, P0-SF-07, P0-SF-12, P0-B2C-04 (checkout consent), P0-B2B-02 (registration consent) |

---

## 5. B2C cart, checkout and account pages

### PG-B2C-01 — Cart · `/cart`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let the customer review, correct and validate the intended order before entering checkout. |
| **2. Target user** | B2C customer or guest with at least one line; returning customer with a persisted cart (persistence model TBD). |
| **3. Entry points** | Add-to-cart confirmation, header cart icon, product page, browser back from checkout, saved/shared cart link only if the approved model supports it. |
| **4. Layout — desktop** | `[header]` `[h1 "Your cart" + item count]` `[12-col: lines 8 / summary 4 sticky top 96]` `[line list: 112px image, name, variant, unit price, quantity, line total, remove]` `[warnings above the relevant line]` `[summary: subtotal, delivery "calculated at checkout", tax if configured, total, checkout CTA, continue shopping, payment note]` `[trust strip: secure payment, server-confirmed prices]` `[footer]` |
| **5. Content hierarchy** | 1) What is in the cart. 2) Any problem with a line. 3) Total. 4) Checkout. 5) Continue shopping. |
| **6. Components** | CMP-01/02/03, CMP-21 cart item, CMP-22 cart summary, CMP-12 price, CMP-13 quantity, CMP-60 inline alert, CMP-36, CMP-19 availability note. |
| **7. Actions** | **Primary:** Proceed to checkout (disabled when no valid line remains). **Secondary:** change quantity, remove line, continue shopping, apply nothing (no coupon field in P0). Removal is immediate but undoable within the session where technically feasible. |
| **8. Navigation** | No breadcrumb. Header cart count reflects the current server cart after reconciliation. Checkout requires a valid cart; the button explains why it is disabled. Back from checkout returns here with lines intact. |
| **9. Data needed** | Cart and items (`carts`, `cart_items`), variant and product snapshot, media, unit price hint, availability, line total, subtotal, configured delivery/tax rules (or null), currency. The cart is not a price authority. |
| **10. Empty state** | "Your cart is empty" + one sentence + Browse shop. Hide the summary entirely; do not show a ₹0 total. A guest with an expired cart sees the same state with an explanation. |
| **11. Loading state** | Line skeletons at the final 112px height; summary skeleton with the total hidden. Quantity changes show a pending state on that line only; the rest of the cart stays interactive. |
| **12. Error state** | Price changed: inline warning on the line, old → new price, "Update cart to continue", checkout blocked until acknowledged. Unavailable: line flagged, quantity frozen, remove offered. Server failure: banner "We couldn't update your cart" + Retry, optimistic quantity reverted. Session expired: "Your cart session ended" + restore path if available, otherwise Shop. |
| **13. Mobile** | Lines stack: image 80px left, details right, quantity and remove below. Summary becomes an order-total block above a sticky 72px action bar (total + Checkout). The bar must not cover the last line or the footer; it hides at the footer. Quantity steppers 44px. |
| **14. Accessibility** | Cart is a list; quantity input has a visible or accessible label including the product name. Removing announces the new count and total. The disabled checkout button has a described reason. Sticky bar respects scroll padding so focused controls are not hidden. |
| **15. Related P0** | P0-B2C-03, P0-B2C-05, P0-B2C-04 (entry), P0-B2C-10 (delivery note) |

**Pricing rule:** the cart shows display hints and clearly waits for checkout to confirm. If the server has already revalidated, the line may show "Price confirmed"; never claim "final" before order creation.

---

### PG-B2C-02 — Checkout · `/checkout`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Collect approved contact and fulfilment details, confirm a valid delivery slot and total, and hand off to payment without losing context. |
| **2. Target user** | B2C customer or guest with a valid cart; account requirement is an open decision, so both modes must be designable. |
| **3. Entry points** | Cart "Proceed to checkout", browser back from payment, resumed checkout link if supported. |
| **4. Layout — desktop** | `[minimal checkout header: wordmark, secure label, help link — no full nav]` `[stepper: 1 Contact & delivery · 2 Date & time · 3 Review & pay]` `[12-col: form 7 / order summary 5 sticky top 96]` `[sticky summary: lines collapsed to count, subtotal, delivery, tax, total, edit cart link]` `[footer slim]` |
| **5. Content hierarchy** | 1) Progress. 2) Current fields. 3) Order summary and total. 4) Trust/security. 5) Support. |
| **6. Components** | CMP-23 checkout form, CMP-24 address form, CMP-25 stepper, CMP-22 summary, CMP-12/12b prices, CMP-60 alert, CMP-61 secure payment note, CMP-62 field group. |
| **7. Actions** | **Primary:** Continue to date & time → Continue to review → Pay securely. **Secondary:** edit cart, back a step, save address (P1 unless accounts require it), contact support. |
| **8. Navigation** | Steps are in-page, not separate routes. Completed steps are editable by click and by "Edit" links on review. Browser Back moves to the previous step before leaving the page where possible. Leaving checkout with entered data triggers a confirm only if data would be lost. |
| **9. Data needed** | Cart, contact fields, fulfilment method options, configured serviceability rules, saved addresses if accounts enabled, totals preview, tax/delivery configuration, terms version, payment provider readiness. All field requirements are TBD except the approved contact/fulfilment intent. |
| **10. Empty state** | Empty/invalid cart: "Your cart is empty" + Shop, no form. Checkout not configured (no fulfilment method or no valid slot): a blocking info panel explains and offers contact — never a fake form. |
| **11. Loading state** | Cart validation on entry shows a top progress line and a disabled form until validated; field-level async checks show inline spinners. Payment handoff shows a full-width pending state with "Opening secure payment…" and a cancel/return path. |
| **12. Error state** | Field errors with summary and preserved input. Out of area: block with a clear message and no unapproved service map. Price change: review panel shows old → new total and requires "Accept new total". Slot expired: return to step 2 with the reason. Payment failed/cancelled: order preserved, retry offered, no duplicate order. Session expired: explain and preserve what is safe. Server error: retry idempotently. |
| **13. Mobile** | Stepper compresses to "Step 2 of 3 · Date & time" with a progress bar. Summary collapses to a one-line total that expands. Sticky action bar: total + primary action. Inputs 52px, 16px text. Address fields full width. Payment handoff leaves the browser for the provider and returns to a processing state. |
| **14. Accessibility** | Stepper is a list with `aria-current="step"` and text states. Step change moves focus to the new `h2` and announces it. Error summary is focused on submit failure and links to fields. Order summary total changes are announced politely, not as an alert on every keystroke. Payment iframe/modal must have a labelled exit and be keyboard reachable. |
| **15. Related P0** | P0-B2C-04, P0-B2C-05, P0-B2C-06, P0-B2C-10, P0-B2C-07 |

**Step 1 fields (approved intent; exact required set TBD):**

| Group | Fields | Notes |
| --- | --- | --- |
| Contact | Email, phone | Used for order updates; no marketing consent pre-ticked |
| Fulfilment | Delivery / pickup radio | Only methods configured by admin are shown |
| Address (delivery only) | Recipient name, phone, address line 1, line 2 (optional), landmark (optional), city, state, PIN | PIN drives serviceability; no auto-detection without consent |
| Notes | Delivery instructions (optional) | Character limit from configuration |
| Account | "Continue as guest" or sign-in prompt | Rendered only according to the approved account mode; neither is implied |

**Step 3 review must restate:** contact, full address, selected date and window, item lines with variants and quantities, subtotal, delivery, tax (if configured), total, terms consent, cancellation/refund policy link, and the exact amount to be paid.

---

### PG-B2C-03 — Delivery date and time selection ⟨step 2 of `/checkout`⟩

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let the customer choose a valid delivery date and window from admin-configured availability, with no invented or silently substituted options. |
| **2. Target user** | B2C customer who has entered a serviceable address or chosen pickup. |
| **3. Entry points** | Checkout step 1 "Continue", stepper "Date & time", "Change date" from review, return from an expired-slot error. |
| **4. Layout — desktop** | `[step heading + serviceability summary]` `[date grid: 7 columns × up to 2 rows of date tiles, horizon from configuration]` `[available windows for the selected date: radio rows with window, fee if configured, cutoff note]` `[no-slot panel when applicable]` `[Continue + Back]` `[summary rail persists]` |
| **5. Content hierarchy** | 1) Which address/method is being served. 2) Date. 3) Window. 4) Any cutoff/fee note. 5) Continue. |
| **6. Components** | CMP-26 delivery date selector, CMP-27 delivery slot selector, CMP-25 stepper, CMP-60 alert, CMP-22 summary. |
| **7. Actions** | **Primary:** Continue to review. **Secondary:** change address, choose another date, contact support. Continue disabled until a date and slot are selected and revalidated. |
| **8. Navigation** | Back returns to step 1 with fields preserved. Changing the address invalidates the selected slot and says so before discarding it. The selected slot is restated on step 3. |
| **9. Data needed** | `delivery_zones`, `delivery_slots` (zone, date, start/end, availability, optional capacity display), `delivery_settings` (cutoff, advance notice, holidays, fees), serviceability result for the address. Only configured valid slots are returned. |
| **10. Empty state** | No configured dates/slots for this address: "No delivery times are available for this address" + explanation category (outside area / no slots configured / fully booked only if capacity is real) + contact. Never show a greyed invented slot. |
| **11. Loading state** | Date grid skeleton while options load; selecting a date shows inline slot skeletons; Continue disabled. Changing address shows a validating state on the address summary. |
| **12. Error state** | Slot became unavailable: "That time was just taken. Please choose another." with the previous selection cleared, not substituted. Cutoff passed: explain and show the next valid date. Slot tampering/invalid ID: reject server-side, return to step 2. Options fetch failure: retry panel; do not fall back to cached stale slots without a visible timestamp. |
| **13. Mobile** | Date tiles 2 columns (or 4 narrow columns at ≥390px), 56px height, full date label ("Mon 24 Nov"). Slots as full-width radio rows ≥52px. Continue in the sticky action bar. The date grid is fully visible (no horizontal scroll). |
| **14. Accessibility** | Dates are a `radiogroup` with real radio inputs or a listbox pattern with arrow-key support; each tile's accessible name includes the full date and availability. Disabled dates use `aria-disabled` and an adjacent reason, not colour. Slot rows are radios with window text and fee. Selection is announced with the resulting fee. Timezone is stated once. |
| **15. Related P0** | P0-B2C-10, P0-B2C-04, P0-B2C-05 |

**Honesty rules:** do not display "only X slots left" unless an approved capacity model exists (P1). Do not imply same-day delivery unless configured. Do not show a calendar month with unavailable days styled as available.

---

### PG-B2C-04 — Order confirmation · `/order/confirmation/[reference]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Confirm what was ordered, what was paid, when it will be fulfilled, and how to get help — using verified server state only. |
| **2. Target user** | Customer immediately after payment; guest returning through verified secure order access; customer checking a pending payment. |
| **3. Entry points** | Payment return, secure order-access link in notification (if configured), verified order-access challenge, browser refresh. |
| **4. Layout — desktop** | `[minimal header]` `[status hero: icon + h1 + one sentence + reference + copy + date]` `[12-col: order document 8 / help + delivery 4]` `[items table, totals, delivery details, selected slot]` `[payment status panel + fulfilment status panel, separate]` `[support panel]` `[continue shopping]` `[slim footer]` |
| **5. Content hierarchy** | 1) Is my order confirmed/paid? 2) Reference. 3) What I ordered. 4) When/where. 5) Payment vs fulfilment. 6) Help. |
| **6. Components** | CMP-46 status panel, CMP-48 reference, CMP-63 order document, CMP-64 order status indicator, CMP-47 summary, CMP-51 line table, CMP-65 support panel. |
| **7. Actions** | **Primary:** context-dependent — "View order" when signed in, "Retry payment" when payment failed and retry is safe, otherwise "Continue shopping". **Secondary:** copy reference, contact support, print/save, open policy. |
| **8. Navigation** | No breadcrumb. A guest sees a "Keep this reference" note, but the reference alone is not access: the secure link plus verified contact channel is the access path. Signed-in customers get a link to `/account/orders/[id]`. No navigation that could leak another order. |
| **9. Data needed** | Order by opaque public reference, owner/token authorisation result, recipient-verification state, items snapshot, totals snapshot, delivery snapshot and slot, order status, payment status, fulfilment status, payment attempts summary (safe), support channel, created time. |
| **10. Empty state** | Not applicable; unknown reference is an error/not-found, not an empty confirmation. |
| **11. Loading state** | Status panel skeleton with the reference area reserved; no "Paid" or "Confirmed" text before verification resolves. Payment return shows "Confirming your payment…" with a spinner and an explanation that this can take a moment. |
| **12. Error state** | Unknown reference or token: safe non-enumerating not-found with Home/Contact, no hint about whether it exists. Unauthorised or unverified: verification gate or the same safe response; never reveal order existence. Payment pending beyond the expected window: "We're still confirming your payment" + reference + support; never claim failure or success prematurely. Payment failed: "Payment was not completed" + retry if the order is still valid + support. |
| **13. Mobile** | Status hero first, reference wraps, line items stacked (name, variant, qty × price, total), totals below, status panels stacked with payment first. Actions full width. No sticky bar. |
| **14. Accessibility** | Status is text + icon, not colour. The heading reflects the true state ("Order confirmed", "Payment processing", "Payment not completed"). Copy-reference confirmation is announced. Line table has a caption and scoped headers. Print styles preserve status and reference. |
| **15. Related P0** | P0-B2C-07, P0-B2C-08, P0-B2C-06, P0-B2C-10 |

---

### PG-B2C-05 — Account overview · `/account` (conditional)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Give a signed-in customer a calm home for orders, profile and support. |
| **2. Target user** | Signed-in B2C customer. Only exists if the account model is enabled. |
| **3. Entry points** | Header account icon, order confirmation, footer, post-login redirect. |
| **4. Layout — desktop** | `[header]` `[account shell: sidebar 240 (Overview, Orders, Addresses P1, Profile) + content 9 cols]` `[greeting + account email]` `[recent order card or empty]` `[default address card or empty]` `[business account link if the user is a business member]` `[help panel]` `[footer]` |
| **5. Content hierarchy** | 1) Recent order/status. 2) Orders link. 3) Profile/address. 4) Business crossover. 5) Help. |
| **6. Components** | CMP-01/02/03, CMP-66 account nav, CMP-67 record card, CMP-64 status, CMP-36, CMP-65, CMP-34. |
| **7. Actions** | **Primary:** View recent order (or Start shopping). **Secondary:** view all orders, edit profile, sign out, open business account. |
| **8. Navigation** | Account sidebar with `aria-current`. No breadcrumb. Sign-out returns to the homepage and clears the session. |
| **9. Data needed** | Profile (name, email, phone), recent orders, default address if saved, business membership summary, notification preferences if approved. |
| **10. Empty state** | New account: "Welcome" + "You haven't placed an order yet" + Shop. Address: "No saved address" + Add (P1) or "Addresses are saved at checkout" if saved addresses are deferred. |
| **11. Loading state** | Card skeletons at final dimensions; sidebar static. |
| **12. Error state** | Section-level retry for orders/address; profile failure shows a safe fallback with contact. Session expired: sign-in prompt with return path. |
| **13. Mobile** | Sidebar becomes a horizontal tab row or a menu list above content; cards stack; no fixed sidebar. |
| **14. Accessibility** | Account nav is a labelled nav list. Greeting heading is `h1`; card titles `h2`. Status chips include text. Sign-out is a button, not a link styled as navigation. |
| **15. Related P0** | P0-B2C-09 (conditional), P0-B2C-08, P0-B2B-12 (business crossover) |

**Conditional rule:** accounts are optional; guest checkout and verified guest order access always remain available. If the optional account feature is not enabled, this route must not ship as an empty shell: it returns not-found or is absent from navigation.

---

### PG-B2C-06 — Order history · `/account/orders` (conditional)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let a customer find and reopen their own orders. |
| **2. Target user** | Signed-in customer with at least one order. |
| **3. Entry points** | Account overview, header account menu, confirmation page, footer. |
| **4. Layout — desktop** | `[header]` `[account shell]` `[h1 "Orders"]` `[filters: status group, date range — only if useful]` `[table: reference, date, items count, total, payment, fulfilment, action]` `[pagination]` `[footer]` |
| **5. Content hierarchy** | 1) Most recent order. 2) Status. 3) Total. 4) Detail. |
| **6. Components** | CMP-01/02/03, CMP-66, CMP-68 order list, CMP-64, CMP-17, CMP-36. |
| **7. Actions** | **Primary:** View order. **Secondary:** filter, paginate, contact support. No reorder in P0 B2C (not specified). |
| **8. Navigation** | Account sidebar. Row click opens `/account/orders/[id]`; the reference is also a link for keyboard/screen-reader clarity. |
| **9. Data needed** | Orders for the authenticated profile only: reference, created date, item count, total, payment status, fulfilment status, channel. |
| **10. Empty state** | "No orders yet" + Shop. If filters return nothing: "No orders match these filters" + Clear filters. |
| **11. Loading state** | Table/list skeleton with 5 rows; header and filters visible. |
| **12. Error state** | "We couldn't load your orders" + Retry + Contact. Never show another customer's rows or a cached list after a session change. |
| **13. Mobile** | Table becomes cards: reference + date, status chips, total, View. Filters in a sheet. No horizontal scroll. |
| **14. Accessibility** | Table with caption and scoped headers, or a definition-style card list. Status is text. Pagination is labelled. Dates include the year. |
| **15. Related P0** | P0-B2C-09 (conditional), P0-B2C-08 |

---

### PG-B2C-07 — Order detail · `/account/orders/[id]` (conditional)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Show the full, owner-authorised state of one order, including separate payment and fulfilment progress. |
| **2. Target user** | The customer who owns the order. |
| **3. Entry points** | Order history, confirmation "View order", support link. |
| **4. Layout — desktop** | `[header]` `[account shell]` `[order header: reference, date, channel, status chips, actions]` `[12-col: document 8 / context 4]` `[items, totals, delivery address and slot]` `[payment panel]` `[fulfilment timeline]` `[support]` `[footer]` |
| **5. Content hierarchy** | 1) Current payment and fulfilment state. 2) What was ordered. 3) Delivery. 4) Totals. 5) History. 6) Help. |
| **6. Components** | CMP-01/02/03, CMP-66, CMP-63, CMP-64, CMP-51, CMP-69 timeline, CMP-65. |
| **7. Actions** | **Primary:** Contact support (or Retry payment when the order is payable and retry is approved). **Secondary:** print/save, copy reference, view policy. No cancellation in P0 unless the policy is approved. |
| **8. Navigation** | Account sidebar; breadcrumb "Orders / {reference}" on desktop. Back returns to the list with filters preserved. |
| **9. Data needed** | Order owned by the profile: snapshots, totals, delivery, slot, payment attempts (status only), payment status, fulfilment status, status history, support channel. |
| **10. Empty state** | Not applicable; a missing or unauthorised order returns the safe not-found state. |
| **11. Loading state** | Document skeleton; status chips hidden until resolved. |
| **12. Error state** | Unauthorised/unknown: identical safe not-found, no existence leak. Transient failure: Retry. Payment detail unavailable: show order-level payment status with "Details unavailable" and support — never invent a transaction. |
| **13. Mobile** | Single column; status chips wrap; timeline vertical; items stacked; address collapsible. |
| **14. Accessibility** | Status timeline is an ordered list with text states. Payment and fulfilment are separate labelled regions (`aria-labelledby`). Reference is copyable and readable. |
| **15. Related P0** | P0-B2C-08, P0-B2C-09 (conditional), P0-B2C-06, P0-B2C-07 |

---

### PG-B2C-08 — Sign in · `/login` (conditional)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Authenticate a customer for optional account features without implying that an account is required to order. |
| **2. Target user** | Returning customer; guest who chose to sign in; customer redirected from a protected page. |
| **3. Entry points** | Header account, checkout account prompt (if enabled), order access, direct link. |
| **4. Layout — desktop** | `[minimal header]` `[centred auth card 440px: h1, method, fields, primary, secondary, help]` `[slim footer]` |
| **5. Content hierarchy** | 1) Why sign in. 2) Method. 3) Fields. 4) Recovery. 5) Guest alternative if enabled. |
| **6. Components** | CMP-70 auth card, CMP-71 form field, CMP-60 alert, CMP-72 password field. |
| **7. Actions** | **Primary:** Sign in. **Secondary:** reset password, create account, continue as guest (guest checkout is confirmed), contact support. |
| **8. Navigation** | Return to the originally requested private page after success (validated internal path only). No open redirect. |
| **9. Data needed** | Auth method configuration, rate-limit state, safe return path. No password is ever logged or echoed. |
| **10. Empty state** | Not applicable. |
| **11. Loading state** | Button pending state; fields disabled; no layout shift. |
| **12. Error state** | Invalid credentials: generic "Email or password is incorrect" (no account enumeration). Rate limited: wait message. Network: Retry. Locked/disabled: support path. |
| **13. Mobile** | Card full width with 20px margins; inputs 52px; password visibility toggle 44px; keyboard `email`/`current-password`. |
| **14. Accessibility** | Labels visible; error summary and field errors; `autocomplete` correct; show-password button has an accessible name and pressed state; focus moves to the error summary. |
| **15. Related P0** | P0-B2C-09 (conditional), P0-B2C-08, P0-ADM-01 (separate admin auth) |

---

### PG-B2C-09 — Profile · `/account/profile` (conditional)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let a signed-in customer review and maintain their own contact details without exposing order or payment data. |
| **2. Target user** | Signed-in B2C customer; only exists if the account model is enabled. |
| **3. Entry points** | Account sidebar, account overview, checkout "edit profile" if enabled. |
| **4. Layout — desktop** | `[header]` `[account shell]` `[h1 "Profile"]` `[form card 640px: full name, email, phone, password section]` `[save bar]` `[footer]` |
| **5. Content hierarchy** | 1) Identity. 2) Contact. 3) Security. 4) Save. |
| **6. Components** | CMP-01/02/03, CMP-66, CMP-84 settings section, CMP-71 fields, CMP-72 password, CMP-60, CMP-53. |
| **7. Actions** | **Primary:** Save changes. **Secondary:** change password, sign out, contact support. Email change may require re-verification; the UI must show pending verification rather than claim success. |
| **8. Navigation** | Account sidebar; breadcrumb Account / Profile. Unsaved changes prompt. |
| **9. Data needed** | Profile name, email, phone, email-verification state, session context. No order or payment data on this page. |
| **10. Empty state** | Not applicable; missing profile fields show empty inputs with labels, not "N/A". |
| **11. Loading state** | Form skeleton; save disabled until loaded. |
| **12. Error state** | Field errors; email already in use; verification pending; save failure preserves input; session expired prompt. |
| **13. Mobile** | Single column, 52px inputs, save full width at the end. |
| **14. Accessibility** | Labels visible; `autocomplete` correct; success announced; password change explained; no password value is ever displayed. |
| **15. Related P0** | P0-B2C-09 (conditional), P0-B2C-08 |

---

### PG-B2C-10 — Authorised quote detail and acceptance · `/account/quotes/[quoteId]` (conditional)

> **Access:** requires a signed-in customer who is authorised for the quote. `quoteId` identifies the record but is not an access credential. An unauthorised or unknown quote receives the same safe not-found response. The route is private, `noindex`, excluded from the sitemap and never publicly cached. Guests use `/quotes/[secureToken]` (PG-PUB-08) with recipient verification instead.

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let an authorised account customer review a custom-cake quote and accept or decline it before expiry, without exposing another customer's quote. |
| **2. Target user** | Signed-in B2C customer entitled to the quote. Accounts are optional; guests use the secure link. |
| **3. Entry points** | Quote notification for a signed-in customer, account overview quote card, support link. There is no public quote list route in P0. |
| **4. Layout — desktop** | `[header]` `[account shell]` `[document 840px: brand line, "Quotation", reference, status chip, validity, customer/event summary, quoted lines table, terms, total, accept/decline actions]` `[help panel]` `[footer]` |
| **5. Content hierarchy** | 1) Status and validity. 2) What is quoted. 3) Total and terms. 4) Accept/decline. 5) Help. |
| **6. Components** | CMP-01/02/03, CMP-66 account nav, CMP-46 status panel, CMP-48 reference, CMP-50 quote document, CMP-51 line table, CMP-52 accept/decline bar, CMP-53 confirmation dialog, CMP-69 timeline, CMP-60 form states. |
| **7. Actions** | **Primary:** Accept quote (confirmation naming amount, validity and consequence). **Secondary:** decline with optional reason, contact support, print/save. Accept is unavailable unless the quote is `quoted`, inside validity and owned by the customer. |
| **8. Navigation** | Account sidebar with `aria-current`; breadcrumb Account / Quote {reference}. Opening the URL without authorisation returns the safe not-found state. Accept/decline updates in place; conversion, when it happens, links to the resulting order. |
| **9. Data needed** | Quote scoped to the authenticated customer: status, issued/validity dates, quoted lines, subtotal/tax/delivery if configured, total, terms snapshot, event summary, acceptance metadata, conversion state. Never another customer's contact or quote data. |
| **10. Empty state** | Not applicable; an unknown, unauthorised or deleted quote uses the safe not-found state. |
| **11. Loading state** | Document skeleton; actions hidden until authorisation, status and validity resolve. |
| **12. Error state** | Unauthenticated: sign-in with validated internal return path. Unauthorised/unknown: identical safe not-found, no existence leak. Expired: readable document, disabled Accept, "Expired on {date}" + Request a new quote. Accepted/declined/withdrawn/converted: state shown, no re-acceptance. Accept failure: preserve state, Retry, never imply success. |
| **13. Mobile** | Account navigation becomes a menu/tab row; document single column; lines stack as description, quantity × unit price, line total; total above the action bar; accept/decline full width. No horizontal scrolling. |
| **14. Accessibility** | Document headings and a real line table with caption; status and validity are text; confirmation dialog is labelled and describes the amount; focus moves to the document heading on load and the status heading after an action. |
| **15. Related P0** | P0-B2B-10, P0-ADM-14, P0-B2C-09 (conditional) |

**Quote rules:** only a confirmed `quoted` state can be accepted or declined; `accepted` is not payment. Acceptance records the accepted terms and prevents later silent repricing. `declined`, `expired`, `withdrawn` and `converted_to_order` are terminal. Quote validity and deposit/payment timing remain TBD.

---

## 6. B2B portal pages

### PG-B2B-01 — Wholesale landing · `/wholesale`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Explain the wholesale proposition, eligibility and verification path, and convert the right businesses into an application — without exposing protected prices. |
| **2. Target user** | Café, restaurant, hotel, retailer, wholesaler, event planner or corporate buyer in Varanasi. |
| **3. Entry points** | Header "Wholesale", homepage B2B band, footer, search engine (indexable), direct link. |
| **4. Layout — desktop** | `[header]` `[hero: h1, 2-line proposition, Apply / Talk to us, 3:2 image]` `[who it's for: 6 audience chips/cards]` `[how pricing works: 3 columns — fixed wholesale, quantity tiers, negotiated pricing]` `[MOQ and ordering explainer]` `[verification steps: 4-step horizontal]` `[range by category]` `[FAQ 4 items]` `[closing CTA band]` `[footer]` |
| **5. Content hierarchy** | 1) What this is. 2) Who it is for. 3) How pricing works. 4) How to get access. 5) What we supply. 6) Questions. 7) Apply. |
| **6. Components** | CMP-01/02/03, CMP-32, CMP-73 audience grid, CMP-74 pricing-structure cards, CMP-40 process steps, CMP-06 category card, CMP-38, CMP-60, CMP-34. |
| **7. Actions** | **Primary:** Apply for a trade account → `/wholesale/register`. **Secondary:** Talk to us → `/contact`; read FAQ; sign in (for existing businesses). No "View prices" action; protected pricing is never teased. |
| **8. Navigation** | Header uses storefront nav with "Wholesale" current. Breadcrumb: Home / Wholesale. Cross-links to Shop for personal orders and Contact. |
| **9. Data needed** | Published landing content, confirmed categories, approved audience descriptions, verification status names, FAQ entries. No prices, MOQ values, tier boundaries or lead times. |
| **10. Empty state** | If applications are closed: replace the primary CTA with "Applications are paused" + contact, and keep the explanation visible. If categories are unavailable: omit the range section. |
| **11. Loading state** | Static/SSG; no skeleton. |
| **12. Error state** | Page-level error with Home/Contact; the application link must not point to a broken route — if registration is unavailable, disable with an explanation. |
| **13. Mobile** | Hero text first, image second; audience cards 2-up; pricing structures stack; steps vertical; FAQ accordion; sticky "Apply" bar is optional and must not obscure content. |
| **14. Accessibility** | Steps are an ordered list. Pricing cards use headings, not colour, to distinguish structures. No price-like placeholder. FAQ accordion follows CMP-38. External links are marked. |
| **15. Related P0** | P0-B2B-01, P0-B2B-02, P0-B2B-03, P0-B2B-05–07, P0-SF-12 |

**Content prohibitions:** no example prices, no "up to X% off", no minimum order figure, no approval-time promise, no customer logos without permission.

---

### PG-B2B-02 — Business application · `/wholesale/register`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Capture a complete, valid business application and create a `submitted` record with a clear next step. |
| **2. Target user** | Business owner or authorised representative applying for a trade account. |
| **3. Entry points** | Wholesale landing primary CTA, footer, direct link, sales follow-up. |
| **4. Layout — desktop** | `[header]` `[stepper: 1 Business · 2 Contact & account · 3 Review & submit]` `[12-col: form 8 / context rail 4]` `[context: what happens next, what you'll need, no GSTIN required by default]` `[footer]` |
| **5. Content hierarchy** | 1) What is required. 2) Business identity. 3) Contact and account. 4) Review. 5) Submit. |
| **6. Components** | CMP-25 stepper, CMP-75 business application form, CMP-62 field group, CMP-71 fields, CMP-60 alert, CMP-47 summary, CMP-45 context panel. |
| **7. Actions** | **Primary:** Continue → Submit application. **Secondary:** back, save draft (only if approved), sign in instead. Submission is idempotent and disabled while pending. |
| **8. Navigation** | Steps in-page. Back preserves input. On success, go to `/wholesale/application-status`. Leaving with unsaved data prompts only if data loss is real. |
| **9. Data needed** | Business name, type (approved list), contact person, email, phone, address, city, state, PIN, intended purchasing context (type + notes), optional GSTIN only if approved later, account credentials if the account model requires them, consent versions. |
| **10. Empty state** | Not applicable; if applications are closed, show a closed panel with contact and no form. |
| **11. Loading state** | Submit pending with preserved dimensions; duplicate-email check shows inline pending then result. |
| **12. Error state** | Field-level errors + summary; duplicate application: explain and link to application status or sign-in; invalid phone/email/PIN; rate limit; server failure preserves all input. |
| **13. Mobile** | Single column, 52px inputs, business type as native select, purchasing context as select + notes, review as labelled rows. No sticky submit. |
| **14. Accessibility** | Fieldset/legend for business identity and contact groups; required marked in text; `autocomplete` where applicable; error summary focus; review step allows editing each group with clear links. |
| **15. Related P0** | P0-B2B-02, P0-B2B-03, P0-SF-07 (alternative contact) |

**Field rules:** GSTIN and documents are **not shown by default**. If the founder later requires them, they appear as an optional step with purpose and retention explained, never as a hidden requirement. Account credentials appear only if the approved application model requires authentication at submission.

---

### PG-B2B-03 — Application status · `/wholesale/application-status`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Tell the applicant exactly where the application stands and what they must do next, including supplying missing information. |
| **2. Target user** | Applicant or business member who submitted an application. |
| **3. Entry points** | Post-submission redirect, notification link, header/footer for signed-in applicants, direct link. |
| **4. Layout — desktop** | `[header]` `[h1 "Application status"]` `[status hero: status chip, business name, submitted date, one-sentence meaning]` `[timeline: Submitted → Under review → Decision]` `[requested information panel when `needs_information`]` `[application summary]` `[help/contact]` `[footer]` |
| **5. Content hierarchy** | 1) Current status. 2) What it means. 3) Action required. 4) Submitted details. 5) Help. |
| **6. Components** | CMP-46 status panel, CMP-69 timeline, CMP-47 summary, CMP-60 alert, CMP-76 requested-info form, CMP-65 support. |
| **7. Actions** | **Primary:** context-dependent — Provide information (`needs_information`), Go to catalogue (`approved`), Apply again (`rejected` only if allowed). **Secondary:** contact support, sign out, view submitted application. |
| **8. Navigation** | No breadcrumb. Approved state links to `/wholesale/catalogue` and `/business`. Rejected state explains the reason category without exposing internal notes. |
| **9. Data needed** | Own application: status, submitted snapshot, reviewer-visible reason/requested fields, decision date, business name, membership state. No internal reviewer identity or notes. |
| **10. Empty state** | No application for this account: "No application found" + Start an application + Contact. A signed-out visitor is asked to sign in, without revealing whether an application exists. |
| **11. Loading state** | Status skeleton; do not flash "Submitted" before the real status resolves. |
| **12. Error state** | Load failure: retry + contact. Withdrawn/closed application: explain. Suspended business: "Access is suspended" + reason category + contact, no catalogue link. |
| **13. Mobile** | Status hero, action panel, timeline vertical, summary stacked. Requested-info form single column. |
| **14. Accessibility** | Status and timeline use text + icon; `aria-current="step"` for the current stage; requested-information alert uses `role="alert"` on load only if it requires action; headings reflect status. |
| **15. Related P0** | P0-B2B-03, P0-B2B-02, P0-B2B-04, P0-B2B-12 |

---

### PG-B2B-04 — Wholesale catalogue · `/wholesale/catalogue`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let an approved business browse B2B-eligible products with correct wholesale pricing signals and quantity rules. |
| **2. Target user** | Approved business member with an active membership. |
| **3. Entry points** | Application approval, business header, dashboard, quote request, direct link. |
| **4. Layout — desktop** | `[business header]` `[context bar: business name, "Wholesale prices", switch business if permitted]` `[h1 + intro]` `[toolbar: search, category filter, availability, sort]` `[12-col: filter rail 3 / grid 9, 3-up]` `[pagination]` `[quote request band]` `[business footer]` |
| **5. Content hierarchy** | 1) Price context. 2) Products. 3) Quantity rules. 4) Add/quote. |
| **6. Components** | CMP-01b business header, CMP-14/15/16/17, CMP-77 b2b product card, CMP-78 b2b price display, CMP-79 MOQ note, CMP-36, CMP-80 quote CTA band. |
| **7. Actions** | **Primary:** open product / add to bulk cart (single-variant products only). **Secondary:** filter, sort, request a quote, view cart. |
| **8. Navigation** | Business header: Catalogue, Quotes, Orders, Profile. No storefront footer. Breadcrumb: Business / Catalogue. Access denial returns a safe 403 page, not a redirect that hides the reason. |
| **9. Data needed** | Published B2B-visible products, category, media, active variants, resolved or base wholesale price, MOQ/step, availability, tier configuration existence (not invented values), business context, membership role. |
| **10. Empty state** | No B2B-visible products: "No wholesale products are available yet" + contact. Filters return nothing: clear-filters state. No B2C-only product may appear. |
| **11. Loading state** | Protected shell renders first; grid skeleton; price cells show a "Resolving price…" placeholder, never a stale or zero price. |
| **12. Error state** | Access denied: 403 with contact and sign-out. Price resolution failure: product cards show "Price unavailable — contact us" and disable add; never fall back to B2C price. Session expiry: re-authenticate with return path. |
| **13. Mobile** | Context bar persists. Grid 2-up; filters in sheet; quote CTA band stacks. Price + MOQ shown without truncation. |
| **14. Accessibility** | Price and MOQ are text, not title-only. Card link name includes product and pack/variant. Filter state announced. Business context is a labelled region. |
| **15. Related P0** | P0-B2B-04, P0-B2B-05, P0-B2B-06, P0-B2B-08, P0-B2B-12 |

**Price-states (must be implemented as distinct UI):**

| State | Display | Add to cart |
| --- | --- | --- |
| `override_applied` | Applied unit price + source label "Negotiated" with the validity window shown where useful | Enabled if MOQ met |
| `tier_applied` | Applied unit price + source label ("Tier 5+" etc.) | Enabled if MOQ met |
| `base_only` | Base wholesale price + source label "Wholesale"; no eligible override or tier for the current quantity | Enabled at base price; the server revalidates at checkout |
| `missing` | "Price unavailable" + contact | Disabled |
| `unavailable` | "Currently unavailable" | Disabled |

Only one source applies; sources never stack. An expired or inapplicable override falls through to the applicable tier and then base wholesale. No tier boundary or override value is invented.

---

### PG-B2B-05 — Wholesale product detail · `/wholesale/products/[slug]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Give an approved buyer the pack/variant detail, quantity rules and price architecture needed to order or request a quote. |
| **2. Target user** | Approved business member. |
| **3. Entry points** | Catalogue card, quote builder, repeat order, direct link. |
| **4. Layout — desktop** | `[business header + context bar]` `[breadcrumb]` `[12-col: gallery 6 / buy panel 6]` `[pricing architecture: B2B pricing table with tiers, MOQ, step]` `[product detail accordions]` `[quote CTA]` `[related B2B products]` `[business footer]` |
| **5. Content hierarchy** | 1) Product and pack. 2) Applied/base price. 3) Quantity rules. 4) Tier structure. 5) Add or quote. 6) Detail. |
| **6. Components** | CMP-01b, CMP-09, CMP-11, CMP-13, CMP-73b b2b pricing table, CMP-78, CMP-79, CMP-20b add-to-bulk-cart, CMP-80, CMP-38, CMP-18. |
| **7. Actions** | **Primary:** Add to bulk cart (validated). **Secondary:** request a quote for this item, change variant, view tier table, contact. |
| **8. Navigation** | Breadcrumb: Catalogue / {Category} / {Product}. Back preserves catalogue filters. Quote request carries the item and quantity into PG-B2B-11. |
| **9. Data needed** | Product, variants, B2B media, fixed wholesale price, tier rows (min/max/price or null), MOQ/step/max, availability, lead time only if configured, pricing precedence state. |
| **10. Empty state** | Product exists but has no B2B price: show detail + "Price unavailable" and a quote request path. No add. |
| **11. Loading state** | Gallery + panel skeleton; pricing table skeleton rows; add disabled until price resolves. |
| **12. Error state** | Unpublished/ineligible: safe 404/403. Price failure: contact path, no B2C fallback. Add failure: inline error, quantity preserved. MOQ/step violation: inline explanation with the next valid quantity. |
| **13. Mobile** | Gallery, title, price, MOQ note, quantity, add; sticky bar with price + add. Tier table becomes stacked rows ("{from}–{to} units · {price} each"). |
| **14. Accessibility** | Tier table has caption and headers; applied price change announced; quantity constraints described in text, not only by input min/max; quote CTA is a link. |
| **15. Related P0** | P0-B2B-04, P0-B2B-05, P0-B2B-06, P0-B2B-07, P0-B2B-08, P0-B2B-10 |

---

### PG-B2B-06 — Bulk cart · `/wholesale/cart`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Review a multi-line wholesale basket, resolve MOQ/step and price issues, and proceed to a validated B2B checkout. |
| **2. Target user** | Approved business member building a recurring or large order. |
| **3. Entry points** | Catalogue add, product add, repeat order, business header cart, quote conversion (only if approved). |
| **4. Layout — desktop** | `[business header]` `[h1 "Bulk cart" + line count]` `[12-col: lines 9 / summary 3 sticky]` `[table-like lines: product/pack, applied unit price + source, quantity stepper + MOQ note, line total, remove]` `[issue panel: MOQ, step, price change, unavailable]` `[summary: subtotal, delivery at checkout, tax if configured, total, checkout, request quote]` `[business footer]` |
| **5. Content hierarchy** | 1) Line integrity. 2) Applied price and source. 3) Quantity rules. 4) Total. 5) Checkout or quote. |
| **6. Components** | CMP-01b, CMP-21b b2b cart line, CMP-22, CMP-73b pricing, CMP-79, CMP-60, CMP-80, CMP-36. |
| **7. Actions** | **Primary:** Proceed to B2B checkout. **Secondary:** update quantity, remove, request a quote, continue shopping, contact. |
| **8. Navigation** | Business header; breadcrumb Catalogue / Cart. Checkout blocked while any line is invalid, with the reason and a jump link to the line. |
| **9. Data needed** | Business cart, lines, variant, applied price + source, MOQ/step/max, availability, line totals, subtotal, configured delivery/tax, business minimum order if configured. |
| **10. Empty state** | "Your bulk cart is empty" + Browse wholesale catalogue + Request a quote. No summary. |
| **11. Loading state** | Line skeletons preserving the table grid; totals hidden until resolved; quantity pending state per line. |
| **12. Error state** | MOQ below: "Minimum order is {n} {unit}" (value from config) and next valid quantity action. Step violation: next valid quantity. Price changed: old → new + accept. Unavailable: remove or request quote. Server failure: revert optimistic change + retry. |
| **13. Mobile** | Lines become stacked cards with a labelled price/qty/total; summary above sticky checkout bar. MOQ note always visible. No horizontal table. |
| **14. Accessibility** | Each line is a labelled group with the product name in the quantity and remove labels. Applied price source is text. Errors are linked to the line and summarised at the top. Total changes announced politely. |
| **15. Related P0** | P0-B2B-08, P0-B2B-09, P0-B2B-05–07, P0-B2B-10 |

---

### PG-B2B-07 — B2B checkout · `/wholesale/checkout`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Complete a validated bulk order with delivery/date selection, commercial review and payment handoff. |
| **2. Target user** | Approved business member with a valid bulk cart. |
| **3. Entry points** | Bulk cart checkout, repeat order review, resumed checkout if supported. |
| **4. Layout — desktop** | `[minimal business header + business context]` `[stepper: 1 Delivery · 2 Date & time · 3 Review & pay]` `[form 7 / summary 5 sticky]` `[review restates business, address, slot, lines, totals, terms]` `[business footer slim]` |
| **5. Content hierarchy** | 1) Business context. 2) Delivery details. 3) Slot. 4) Commercial totals. 5) Payment. |
| **6. Components** | CMP-25, CMP-24, CMP-26, CMP-27, CMP-22, CMP-60, CMP-61, CMP-73b. |
| **7. Actions** | **Primary:** Continue → Pay securely. **Secondary:** edit cart, back, contact, request a quote instead. |
| **8. Navigation** | In-page steps; no storefront nav. Back preserves state. Leaving prompts only when data would be lost. |
| **9. Data needed** | Business and membership, cart, delivery address, serviceability, configured slots, totals with applied price sources, payment configuration, terms version, invoice/tax fields only if approved. |
| **10. Empty state** | Invalid cart: explanation + catalogue link. B2B checkout not configured: blocking panel + contact; never a fake payment path. |
| **11. Loading state** | Validation progress; payment handoff pending state; totals skeleton. |
| **12. Error state** | Field errors; out of area; slot taken; price change requiring acceptance; account suspended mid-checkout (block with contact); payment failure with preserved order and retry; duplicate submission idempotent. |
| **13. Mobile** | As B2C checkout; summary shows business name and total; stacked lines; sticky total + action. |
| **14. Accessibility** | Same obligations as PG-B2C-02. Pricing source labels are text. Business context is announced once, not on every step. |
| **15. Related P0** | P0-B2B-09, P0-B2C-06, P0-B2C-10, P0-B2B-04, P0-B2B-12 |

**Explicit exclusions:** no purchase-order number field, no credit terms, no invoice download, no tax-exemption UI until the founder approves those policies.

---

### PG-B2B-08 — Business dashboard · `/business`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Give an approved business a working overview of orders, quotes and account state with the next useful action. |
| **2. Target user** | Approved business owner or member. |
| **3. Entry points** | Approval redirect, business header, direct link, notification. |
| **4. Layout — desktop** | `[business header]` `[business context bar]` `[h1 "Business account" + business name + verification chip]` `[quick actions: New order, Request a quote, View orders]` `[12-col: recent orders 7 / open quotes 5]` `[profile completeness or action panel]` `[support]` `[business footer]` |
| **5. Content hierarchy** | 1) Account status. 2) Next action. 3) Recent orders. 4) Open quotes. 5) Profile. |
| **6. Components** | CMP-01b, CMP-67 record card, CMP-64 status, CMP-69 timeline (compact), CMP-36, CMP-65, CMP-80. |
| **7. Actions** | **Primary:** New order → catalogue. **Secondary:** view all orders, open quote, request quote, edit profile, contact support, sign out. |
| **8. Navigation** | Business header with Dashboard current. No storefront footer. Suspended business sees a restricted shell with only status and contact. |
| **9. Data needed** | Business profile and verification status, membership role, recent orders (5), open quotes (5), counts awaiting action, support channel. |
| **10. Empty state** | No orders: "No orders yet" + Browse catalogue. No quotes: "No quote requests yet" + Request a quote. Both empty: a single "Start with the catalogue" panel, not two empty cards. |
| **11. Loading state** | Card skeletons; header and business name render first. |
| **12. Error state** | Section-level retry. If the business is suspended between requests: replace content with a suspension panel and contact. Never show cached prices. |
| **13. Mobile** | Quick actions full width; cards stack; recent orders as compact rows; no fixed sidebar. |
| **14. Accessibility** | Business name and status in the `h1` region. Quick actions are links/buttons with clear names. Status text + icon. |
| **15. Related P0** | P0-B2B-12, P0-B2B-09, P0-B2B-10, P0-B2B-11, P0-B2B-03 |

---

### PG-B2B-09 — Business orders · `/business/orders`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Let a business find, filter and reopen its own orders, and start a repeat order. |
| **2. Target user** | Approved business member. |
| **3. Entry points** | Dashboard, business header, order notification, direct link. |
| **4. Layout — desktop** | `[business header]` `[h1 "Orders"]` `[filters: status (payment/fulfilment), date range, search reference]` `[table: reference, placed, items, total, payment, fulfilment, action]` `[pagination]` `[business footer]` |
| **5. Content hierarchy** | 1) Recent orders. 2) Status separation. 3) Total. 4) Detail/reorder. |
| **6. Components** | CMP-01b, CMP-68, CMP-64, CMP-17, CMP-36, CMP-81 reorder action. |
| **7. Actions** | **Primary:** View order. **Secondary:** repeat order (from row or detail), filter, paginate. Repeat never places an order directly; it builds a revalidated cart. |
| **8. Navigation** | Business header; breadcrumb Business / Orders. |
| **9. Data needed** | Business-scoped orders only: reference, date, line count, total, payment status, fulfilment status, reorder eligibility hint. |
| **10. Empty state** | "No orders yet" + Browse catalogue. Filtered empty: clear filters. |
| **11. Loading state** | Table skeleton; filters visible. |
| **12. Error state** | Retry panel; tenant-scope failure returns 403, never a partial list. |
| **13. Mobile** | Cards with reference/date, status chips, total, View; repeat inside detail to avoid accidental bulk actions. |
| **14. Accessibility** | Payment and fulfilment are separate labelled columns with text; sortable headers where implemented; pagination labelled. |
| **15. Related P0** | P0-B2B-11, P0-B2B-12, P0-B2B-09 |

---

### PG-B2B-10 — Business order detail · `/business/orders/[id]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Show the full business order and provide a safe repeat-order path with current-price revalidation. |
| **2. Target user** | Business member who owns the order. |
| **3. Entry points** | Business order list, dashboard, notification. |
| **4. Layout — desktop** | `[business header]` `[order header: reference, date, status chips]` `[12-col: document 8 / actions + context 4]` `[items with applied price source, MOQ/step snapshot]` `[delivery + slot]` `[payment and fulfilment panels]` `[timeline]` `[repeat order panel: what will be revalidated]` `[support]` |
| **5. Content hierarchy** | 1) Status. 2) Items and applied prices. 3) Delivery. 4) Repeat action. 5) History/help. |
| **6. Components** | CMP-01b, CMP-63, CMP-64, CMP-51, CMP-69, CMP-81, CMP-65, CMP-60. |
| **7. Actions** | **Primary:** Repeat order. **Secondary:** contact support, print/save, copy reference, view policy. Repeat opens a review state showing changed prices, MOQ or unavailable lines before adding to cart. |
| **8. Navigation** | Breadcrumb Business / Orders / {reference}. Back preserves list filters. |
| **9. Data needed** | Order snapshot, applied price source, delivery snapshot, statuses, history, current eligibility of each line for reorder (published, B2B-visible, available, current MOQ/price). |
| **10. Empty state** | Not applicable; unknown/unauthorised returns safe not-found. |
| **11. Loading state** | Document skeleton; repeat action disabled until eligibility resolves. |
| **12. Error state** | Cross-tenant access denied (403, no existence leak). Repeat failure: itemised reasons, nothing added silently; "Add available items to cart" is explicit. |
| **13. Mobile** | Single column; items stacked; repeat panel after items; status panels stacked. |
| **14. Accessibility** | Repeat review is a labelled region/table; changes are text ("Price increased from ₹— to ₹—"). No auto-focus steal. |
| **15. Related P0** | P0-B2B-11, P0-B2B-12, P0-B2B-09 |

---

### PG-B2B-11 — Quotes and new request · `/business/quotes`

| Field | Specification |
| --- | --- |
| **1. Purpose** | List the business's quotes, expose their statuses, and provide a structured way to request a new quote. |
| **2. Target user** | Approved business member. |
| **3. Entry points** | Business header, dashboard, catalogue/product quote CTA, quote notification. |
| **4. Layout — desktop** | `[business header]` `[h1 "Quotes" + "New quote request" primary]` `[status filter: All, Submitted, Under review, Needs information, Quoted, Accepted, Declined, Expired, Withdrawn, Converted]` `[quote list/table: reference, type, status, requested date, event date, item count, quoted total if quoted, validity, action]` `[pagination]` `[business footer]` `[new request panel/dialog]` |
| **5. Content hierarchy** | 1) Current quote states. 2) Validity and next action. 3) Request action. 4) Help. |
| **6. Components** | CMP-82 quote card, CMP-83 quote request form, CMP-46 status, CMP-36, CMP-17, CMP-68 list/table variant. |
| **7. Actions** | **Primary:** New quote request. **Secondary:** filter, open quote detail, contact. A request is a form, not an instant price; acceptance happens on `/business/quotes/[quoteId]`. |
| **8. Navigation** | Business header; breadcrumb Business / Quotes. Selecting a quote navigates to `/business/quotes/[quoteId]`; browser back returns to the list with filters preserved. The quote reference alone is not access. |
| **9. Data needed** | Business quotes for the active membership: opaque quoteId, reference, type, status, requested date, event date, item count, quoted total (if quoted), validity, last update. Product/variant data for the request builder. |
| **10. Empty state** | "No quote requests yet" + Request a quote. A filter with no matches: "No quotes in this status" + Clear filter. |
| **11. Loading state** | List skeleton; request form opened only after product data resolves. |
| **12. Error state** | List retry; request submit failure preserves items; expired/declined/withdrawn/converted quotes remain visible with their state, not hidden; product unavailable in the builder is flagged with replacement/removal. |
| **13. Mobile** | Quote list becomes record cards (reference, status, validity, total, open); filter in a sheet; request form full screen. No detail panel and no horizontal scrolling. |
| **14. Accessibility** | List uses a table with caption or a labelled list; filters are labelled; links have accessible names including the quote reference; status is text, not colour. |
| **15. Related P0** | P0-B2B-10, P0-B2B-12, P0-B2B-08 |

**New quote request fields:** product/variant (searchable select), quantity, requested delivery date, delivery location (business address default), notes, optional reference file (if enabled). No price is shown, because the quote is the price.

---

### PG-B2B-12 — Quote detail and acceptance · `/business/quotes/[quoteId]`

> **Access:** requires an approved business account, an active membership and tenant scope checked server-side on every request. `quoteId` identifies the quote but is never an access credential; a member of another business receives the same safe not-found response. The route is private, `noindex` and excluded from the sitemap. Guests use `/quotes/[secureToken]`; an authorised B2C customer uses `/account/quotes/[quoteId]`.

| Field | Specification |
| --- | --- |
| **1. Purpose** | Present a B2B quote as a commercial document and capture an authorised accept/decline before expiry. |
| **2. Target user** | Approved business member authorised to accept commercial terms. The exact member role matrix remains TBD. |
| **3. Entry points** | Quote list, quote notification, business dashboard. |
| **4. Layout — desktop** | `[business header]` `[breadcrumb]` `[document panel: header, reference, status, validity, business details, lines, terms, totals]` `[action bar: Accept quote / Decline / Contact]` `[timeline/audit]` `[business footer]` |
| **5. Content hierarchy** | 1) Status and validity. 2) Lines and total. 3) Terms. 4) Accept/decline. 5) History. |
| **6. Components** | CMP-50 quote document, CMP-51 line table, CMP-52 action bar, CMP-53 confirmation dialog, CMP-46, CMP-69, CMP-48, CMP-60. |
| **7. Actions** | **Primary:** Accept quote (confirmation naming amount, validity and next step). **Secondary:** decline with optional reason, contact, print/save. Only a `quoted` quote inside its validity can be accepted or declined. |
| **8. Navigation** | Breadcrumb Business / Quotes / {reference}; back preserves list filters. Accept/decline updates in place after server confirmation. A converted quote links to the resulting order. Missing/other-tenant quotes use the safe not-found state; the reference alone never opens the document. |
| **9. Data needed** | Quote scoped to the active business: status, lines, terms snapshot, validity, acceptance metadata, business membership/authorisation, conversion state, timeline. Never another business's quote or protected price data. |
| **10. Empty state** | Not applicable; an unknown, unauthorised or deleted quote uses the safe not-found state. |
| **11. Loading state** | Document skeleton; actions hidden until membership, status and validity resolve. |
| **12. Error state** | Expired: readable document, disabled Accept, "Expired on {date}" + request new. Declined/withdrawn/converted: state shown, no re-acceptance. Accept failure: preserve state, Retry, never imply success. Unauthorised member role: actions disabled with a safe explanation. `accepted` does not mean paid and must not display a paid status. |
| **13. Mobile** | Single column from 320px; lines stack (description, quantity × unit price, line total); total above the action bar; accept/decline full width. No horizontal scrolling. |
| **14. Accessibility** | Document headings and table semantics; confirmation dialog describes consequences; status announced after action; validity date is `<time>`; focus moves to the status heading after accept/decline. |
| **15. Related P0** | P0-B2B-10, P0-B2B-12, P0-ADM-14 |

**Quote rules:** confirmed states are `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`; `declined`, `expired`, `withdrawn` and `converted_to_order` are terminal. Acceptance records the accepted terms and prevents silent repricing. Conversion preserves the snapshotted quoted prices/terms and is idempotent. Quote validity, deposit/payment timing and the member permission matrix remain TBD.

---

### PG-B2B-13 — Business profile · `/business/profile`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Show and maintain the business's account details, members and access context. |
| **2. Target user** | Approved business owner or member with profile permission. |
| **3. Entry points** | Business header, dashboard, application status. |
| **4. Layout — desktop** | `[business header]` `[h1 "Business profile"]` `[sections: Business details, Contact, Members (TBD), Security, Preferences (TBD)]` `[read-only notice where change requires review]` `[business footer]` |
| **5. Content hierarchy** | 1) Verified business identity. 2) Contact. 3) Access/members. 4) Security. 5) Preferences. |
| **6. Components** | CMP-84 settings section, CMP-71/72 fields, CMP-60, CMP-53 dialog, CMP-36. |
| **7. Actions** | **Primary:** Save changes (per section). **Secondary:** request a change that requires review, manage members (only if approved), change password, sign out. |
| **8. Navigation** | Business header; breadcrumb Business / Profile. Unsaved changes prompt on leave. |
| **9. Data needed** | Business profile, verification status, contact person, address, membership list (if approved), role, notification preferences (if approved). |
| **10. Empty state** | Members not enabled: hide the section entirely, do not show a fake empty table. No preferences approved: omit. |
| **11. Loading state** | Section skeletons; save buttons disabled until loaded. |
| **12. Error state** | Field errors; save failure preserves input; business suspended: read-only with contact; permission denied: sections hidden or disabled with a reason. |
| **13. Mobile** | Sections stack; one column; save bar at the end of each section, not sticky across sections. |
| **14. Accessibility** | Each section is a labelled region with its own heading and save status. Success announced. Destructive member removal confirmed. |
| **15. Related P0** | P0-B2B-12, P0-B2B-03, P0-B2B-02 |

---

## 7. Admin pages

All routes in this section are on the dedicated Admin host `admin.bakinfy.com` and use root-level paths. Path names such as `/login`, `/quotes/[quoteId]`, `/products` and `/locations` are distinct from the same path names on `shop.bakinfy.com` or `locations.bakinfy.com`.

### 7.0 Admin shell (applies to PG-ADM-01 to PG-ADM-16)

| Element | Specification |
| --- | --- |
| Frame | 240px navy sidebar + 64px top bar + ivory canvas. Content max 1600px, 32px padding at ≥1024px. |
| Sidebar | Grouped navigation (Trade, Catalogue, Experience, System), active item with white 3px marker and raised surface, collapse to icon rail at 1024–1279px, drawer below 1024px. |
| Top bar | Breadcrumb or page context, environment label (`Staging`/`Production`) when applicable, help, account menu. No global search in P0. |
| Page header | `h1`, one-line context (counts, scope), primary action right-aligned, secondary actions to its left. |
| Save bar | Editors show a sticky bottom bar only when there are unsaved changes: "Unsaved changes" + Discard + Save. Never autosave sensitive fields. |
| Density | Tables 14px, row 48px, inputs 48px, 16px input text. Section spacing 24–32px. |
| Motion | No entrance animations. Only drawers, dialogs, toasts and pending states animate. |
| Footer | None. A small build/version string may appear in Settings, not on every page. |
| Access | Every route server-gated. Unauthenticated → PG-ADM-17. Unauthorised → 403 panel inside the shell, naming the required role only if safe. |

---

### PG-ADM-01 — Overview · `admin.bakinfy.com/dashboard`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Show the operator what needs action now and where to go next, not vanity metrics. |
| **2. Target user** | Any authorised staff member; content varies by role if the matrix distinguishes. |
| **3. Entry points** | Admin root, sidebar Overview, post-login redirect. |
| **4. Layout — desktop** | `[sidebar]` `[top bar]` `[page header "Overview" + date/time + refresh]` `[configuration notices, only when true]` `[5 KPI tiles]` `[12-col: Needs attention 7 / Recent activity 5]` `[quick actions]` |
| **5. Content hierarchy** | 1) Blocking configuration problems. 2) Work needing action. 3) Counts. 4) Recent audit. 5) Shortcuts. |
| **6. Components** | CMP-85 admin sidebar, CMP-86 page header, CMP-87 stat tile, CMP-88 attention list, CMP-89 audit list, CMP-60 alert, CMP-36, CMP-90 skeleton. |
| **7. Actions** | **Primary:** context-dependent quick action (New product if catalogue role; View orders if order role). **Secondary:** open any attention item, refresh, view audit log. |
| **8. Navigation** | Sidebar Overview current. Attention items deep-link to the filtered list or record. Back returns here. |
| **9. Data needed** | Orders by channel and status (counts), pending payment, awaiting fulfilment, pending applications, quotes awaiting response, availability/slot exceptions, recent audit events. Only if the role permits. No revenue in P0. |
| **10. Empty state** | "Nothing needs attention" with a check icon + links to catalogue/orders. KPI tiles show 0, not a dash, when the query succeeded. No sample data. |
| **11. Loading state** | Tile skeletons; attention list skeleton; header and notices render immediately. |
| **12. Error state** | Per-section error with Retry. If all sections fail, a page-level panel with request ID and retry — never zero-filled tiles that look like real data. |
| **13. Mobile** | Sidebar drawer; tiles 2-up (5th full width); attention list first; recent activity collapsed. |
| **14. Accessibility** | Tiles are links with descriptive names ("12 orders awaiting fulfilment", not "12"). Counts update via polite live region only on manual refresh. Notices use `role="status"`. |
| **15. Related P0** | P0-ADM-01, P0-ADM-02, P0-ADM-10, P0-ADM-11, P0-ADM-13, P0-ADM-14, P0-ADM-15 |

**Configuration notices (only when the underlying condition is true):**

- "Delivery is not configured. Checkout cannot offer dates or slots." → `/delivery`
- "B2B pricing values are not configured. Add only founder-supplied tiers/overrides; confirmed precedence is active override > applicable tier > base wholesale, with no stacking." → `/products` pricing guidance
- "No published products are visible on the storefront." → `/products`

---

### PG-ADM-02 — Products list · `/products`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Find, filter and open products, and perform safe publication actions. |
| **2. Target user** | `super_admin`, `catalogue_manager`; other roles read-only or denied. |
| **3. Entry points** | Sidebar Products, overview attention, content links, post-save redirect. |
| **4. Layout — desktop** | `[shell]` `[page header "Products" + count + New product]` `[toolbar: search, status, category, channel, availability, clear]` `[table: product (thumb+name+slug), category, status, channels, B2C price, B2B price, availability, updated, actions]` `[pagination]` |
| **5. Content hierarchy** | 1) Product identity. 2) Status. 3) Channel visibility. 4) Price presence. 5) Edit. |
| **6. Components** | CMP-85/86, CMP-91 admin data table, CMP-92 filter toolbar, CMP-93 status chip, CMP-94 row actions, CMP-17, CMP-36, CMP-53. |
| **7. Actions** | **Primary:** New product. **Secondary:** edit, preview, publish/unpublish, archive (confirmation with reason), filter, sort, paginate. No bulk actions in P0. |
| **8. Navigation** | Sidebar Products current. Row opens `/products/[id]`. Preview opens the storefront product in a new tab only when published or via a signed preview link. |
| **9. Data needed** | Product name, slug, primary media thumb, category, status, channel flags, presence/value of B2C/B2B prices, availability state, updated time, actor. Price columns must respect role permissions. |
| **10. Empty state** | No products at all: "No products yet" + Create product. Filtered empty: "No products match these filters" + Clear. Never seed demo products. |
| **11. Loading state** | Table skeleton with 8 rows; toolbar interactive. |
| **12. Error state** | Table error panel + Retry. Permission denied: 403 panel. Archive failure: inline error on the row + reason preserved. |
| **13. Mobile** | Stacked records: name + thumb, status + channels, price summary, updated, Edit. Filters in a sheet. No horizontal scroll. |
| **14. Accessibility** | Table caption, scoped headers, `aria-sort`; row action menu labelled with the product name; status chips include text; archive dialog names the product and consequence. |
| **15. Related P0** | P0-ADM-03, P0-ADM-08, P0-ADM-02 |

---

### PG-ADM-03 — Create product · `/products/new`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Create a valid draft with the minimum identity, category and description needed to continue to media, variants and pricing. |
| **2. Target user** | `catalogue_manager`, `super_admin`. |
| **3. Entry points** | Products list "New product", overview quick action. |
| **4. Layout — desktop** | `[shell]` `[page header "New product" + Discard]` `[12-col: form 8 / publication checklist 4 sticky]` `[sections: Identity, Classification, Description, Eggless & dietary, SEO preview]` `[sticky save bar]` |
| **5. Content hierarchy** | 1) Name/slug. 2) Category. 3) Description. 4) Eggless flag (fixed true, read-only with explanation). 5) Save draft. |
| **6. Components** | CMP-85/86, CMP-95 product editor, CMP-96 field group, CMP-97 slug field, CMP-98 publication checklist, CMP-99 save bar, CMP-60, CMP-53. |
| **7. Actions** | **Primary:** Save draft (creates the product and redirects to the edit screen with media/variants/pricing). **Secondary:** discard, preview (disabled until saved), cancel. Publish is not available until the checklist passes. |
| **8. Navigation** | Sidebar Products current; breadcrumb Products / New product. Leaving with unsaved changes prompts. After save, redirect to `/products/[id]?tab=media` with a success toast. |
| **9. Data needed** | Categories for selection (visible and hidden, labelled), SEO defaults, current staff role. No price or stock fields on this step. |
| **10. Empty state** | No categories exist: blocking panel "Create a category first" + link; the form is disabled. |
| **11. Loading state** | Category select skeleton; save button pending; slug availability check pending inline. |
| **12. Error state** | Field-level errors (name, slug uniqueness, category, description length); server failure preserves input; slug conflict offers a suggested variant (not auto-applied). |
| **13. Mobile** | Single column; checklist collapses to an accordion below the form; save bar full width. |
| **14. Accessibility** | Required marked; slug helper explains the URL effect; checklist items are text + icon; error summary focus; read-only eggless flag explains why it cannot be changed. |
| **15. Related P0** | P0-ADM-03, P0-ADM-04 (category dependency), P0-ADM-08 |

---

### PG-ADM-04 — Edit product · `/products/[id]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Manage the full product record — content, media, variants, prices, channels, availability and SEO — and publish it safely. |
| **2. Target user** | `catalogue_manager`, `super_admin`; price sections may be restricted. |
| **3. Entry points** | Products list, post-create redirect, overview attention, content cross-link. |
| **4. Layout — desktop** | `[shell]` `[record header: name, status chip, channels, updated by/when + Preview / Publish / Archive]` `[tabs: Details · Media · Variants & pricing · Channels & availability · SEO · History]` `[content 9 cols + context/checklist 3]` `[sticky save bar]` |
| **5. Content hierarchy** | 1) Status and next action. 2) Tab content. 3) Publication readiness. 4) History. |
| **6. Components** | CMP-85/86/95, CMP-100 tabs, CMP-101 media selector, CMP-102 variant editor, CMP-73b pricing table, CMP-103 channel matrix, CMP-104 availability control, CMP-98 checklist, CMP-99 save bar, CMP-105 history list, CMP-53. |
| **7. Actions** | **Primary:** Save changes; Publish when valid. **Secondary:** preview, archive, duplicate (only if approved — not in P0), revert unsaved changes. Publishing and archiving are confirmed and audited. |
| **8. Navigation** | Breadcrumb Products / {name}. Tabs are in-page and reflected in `?tab=` for reload/share. Unsaved changes block tab switches with a confirm. Archive returns to the list. |
| **9. Data needed** | Product, media (ordered, alt text), variants, B2C/B2B prices, tiers, override references, channel flags, availability, SEO fields, audit history, category list. |
| **10. Empty state** | Tab-specific: no media → upload prompt; no variants → "Add the first variant"; no prices → "No price configured for this channel" with a warning; no history → "No changes recorded yet". |
| **11. Loading state** | Tab skeleton; header renders from the product shell; save disabled until loaded. |
| **12. Error state** | Field errors per tab with a badge on the tab; publish failure lists every blocking field with links; price conflict (overlapping tiers/validity) explained; save failure preserves input; stale version (optimistic concurrency) prompts reload/diff. |
| **13. Mobile** | Tabs become a scrollable tab bar with a "More" overflow; form single column; checklist below; save bar fixed. Media reorder uses move buttons, not drag. |
| **14. Accessibility** | Tabs follow the ARIA tabs pattern with arrow keys and `aria-selected`; tab error badges have text; drag reorder has keyboard move up/down alternatives; price table headers scoped; audit history is a list with `<time>`. |
| **15. Related P0** | P0-ADM-03, P0-ADM-04, P0-ADM-05, P0-ADM-06, P0-ADM-07, P0-ADM-08, P0-ADM-09, P0-ADM-02 |

**Tab contents**

| Tab | Fields | Key rules |
| --- | --- | --- |
| Details | Name, slug, category, short/long description, eggless (read-only true), verified ingredients, allergens, storage, SEO preview | Ingredients/allergens only when verified; a "verified by" note is required to save them |
| Media | Upload, order, primary flag, alt text, remove | Alt text required for informative images; invalid type/size rejected; removal confirmed |
| Variants & pricing | Variant label, SKU (optional), active state, B2C price, B2B fixed price, quantity tiers, overrides reference | Precedence banner; no automatic best-price claim; overlapping tiers rejected; every price change audited with reason |
| Channels & availability | B2C visible, B2B visible, availability state | Channels independent; B2B visibility does not grant access; no stock counts unless a real model exists |
| SEO | SEO title, meta description, canonical slug, OG image | Length hints, no keyword stuffing, preview |
| History | Publish/archive, price changes, media changes, actor/time/reason | Read-only |

**Publish checklist (all required):** name/slug, category, description, at least one image with alt text (or approved fallback), at least one active variant where variant-based, a valid price for every enabled channel, eggless flag, availability state. SKU optional. Publishing with missing items is blocked, not warned.

---

### PG-ADM-05 — Categories · `/categories`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Manage category structure, visibility, featured status, ordering and content without code changes. |
| **2. Target user** | `catalogue_manager`, `super_admin`. |
| **3. Entry points** | Sidebar Categories, product editor "manage categories", content featured-categories tab. |
| **4. Layout — desktop** | `[shell]` `[page header "Categories" + New category]` `[reorder hint: "Order controls storefront and B2B navigation"]` `[table: order controls, name, slug, visibility, featured, products, updated, actions]` `[editor drawer 560px]` `[pagination if long]` |
| **5. Content hierarchy** | 1) Order. 2) Visibility. 3) Featured. 4) Edit. |
| **6. Components** | CMP-85/86, CMP-91, CMP-106 order controls, CMP-107 visibility toggle, CMP-108 category editor drawer, CMP-53, CMP-36, CMP-60. |
| **7. Actions** | **Primary:** New category. **Secondary:** edit, move up/down, toggle visibility, toggle featured, delete (guarded). Reorder saves immediately with audit; visibility toggles save immediately with a pending state. |
| **8. Navigation** | Sidebar Categories current. Editor opens in a drawer without losing list filters. Closing with unsaved changes prompts. |
| **9. Data needed** | Categories with name, slug, description, image, visibility, featured, sort order, product count, SEO fields, updated. |
| **10. Empty state** | "No categories yet" + Create category. A category with no products shows count 0 and can still be hidden. |
| **11. Loading state** | Table skeleton; reorder disabled until loaded. |
| **12. Error state** | Reorder failure reverts and explains; duplicate slug error; delete blocked when products exist ("Move or archive products first"); visibility failure reverts toggle. |
| **13. Mobile** | Records stacked; order controls as up/down buttons; editor full-screen drawer; no drag. |
| **14. Accessibility** | Up/down buttons have names including the category; position announced after move ("Moved to position 2 of 5"); toggles have labels and states; delete dialog names the category. Drag-and-drop is optional and never the only method. |
| **15. Related P0** | P0-ADM-04, P0-ADM-15, P0-ADM-02 |

**Category editor fields:** name, slug, description, image + alt, visibility, featured, SEO title/description, sort order (read-only when using move controls), content blocks (optional).

---

### PG-ADM-06 — Orders · `/orders`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Give staff one queue for B2C and B2B orders with clear payment and fulfilment separation. |
| **2. Target user** | `order_manager`, `support` (read-only or limited), `super_admin`. |
| **3. Entry points** | Sidebar Orders, overview tiles, search by reference, business/order links. |
| **4. Layout — desktop** | `[shell]` `[page header "Orders" + count]` `[tabs: All · B2C · B2B]` `[toolbar: search reference/email/business, payment status, fulfilment status, date range, clear]` `[table: reference, channel, customer/business, placed, slot, total, payment, fulfilment, actions]` `[pagination]` |
| **5. Content hierarchy** | 1) Reference/channel. 2) Who. 3) When. 4) Money. 5) Two statuses. 6) Open. |
| **6. Components** | CMP-85/86, CMP-91, CMP-92, CMP-93, CMP-64, CMP-17, CMP-36, CMP-109 channel badge. |
| **7. Actions** | **Primary:** open order. **Secondary:** filter, sort, copy reference, paginate. No inline status mutation from the list in P0; status changes happen on the detail page with a reason. |
| **8. Navigation** | Sidebar Orders current; tabs update `?channel=`. Row opens `/orders/[id]`. Back preserves filters and page. |
| **9. Data needed** | Order reference, channel, customer name/email or business name, placed time, delivery date/window, total, payment status, fulfilment status. Minimised PII in the list. |
| **10. Empty state** | "No orders yet" (or "No orders in this view" with Clear). Never sample orders. |
| **11. Loading state** | Table skeleton; tabs and filters visible. |
| **12. Error state** | Retry panel; 403 for unauthorised channel scope; stale statuses flagged with "Updated elsewhere — refresh". |
| **13. Mobile** | Cards: reference + channel, customer/business, total, two status chips, placed date. Filters in a sheet. |
| **14. Accessibility** | Payment and fulfilment columns are separately labelled; status text + icon; table sort states; reference is copyable via a labelled button. |
| **15. Related P0** | P0-ADM-10, P0-ADM-11, P0-ADM-12, P0-ADM-02 |

---

### PG-ADM-07 — Order detail · `/orders/[id]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Inspect an order's immutable snapshot and payment history, and manage fulfilment status with an audit trail. |
| **2. Target user** | `order_manager`, `super_admin`; `support` with restricted actions. |
| **3. Entry points** | Orders list, dashboard, customer/business record, notification. |
| **4. Layout — desktop** | `[shell]` `[order header: reference, channel, placed, total, two status chips + actions]` `[12-col: document 8 / context rail 4]` `[items snapshot]` `[totals]` `[delivery address + slot snapshot]` `[payment attempts table]` `[fulfilment timeline]` `[notes]` `[audit]` |
| **5. Content hierarchy** | 1) Identity and status. 2) Items and totals. 3) Delivery. 4) Payment evidence. 5) Fulfilment history. 6) Notes/audit. |
| **6. Components** | CMP-85/86, CMP-63, CMP-64, CMP-51, CMP-69, CMP-110 payment attempts table, CMP-111 notes panel, CMP-112 status transition dialog, CMP-48, CMP-65. |
| **7. Actions** | **Primary:** Update fulfilment status (dialog with allowed transitions, reason required). **Secondary:** add internal note, copy reference, contact customer/business, print. Payment status is **read-only**; there is no "mark as paid". Refund action is absent until policy approval. |
| **8. Navigation** | Breadcrumb Orders / {reference}. Back preserves filters. Cross-links to business/customer records (permission-gated). |
| **9. Data needed** | Order, line snapshots, totals snapshot, address/slot snapshot, payment attempts (provider refs, status, amount, failure summary — no card data), payment status, fulfilment status, status history, notes, audit, customer/business minimal identity. |
| **10. Empty state** | No notes: "No internal notes". No payment attempts: "No payment attempts recorded". No history beyond creation: show the creation event. |
| **11. Loading state** | Header skeleton then sections; status actions disabled until history loads. |
| **12. Error state** | Load failure retry; transition rejected (invalid from current state) explains the valid options; concurrent update prompts refresh; missing snapshot marks the field "Not recorded" rather than blank. |
| **13. Mobile** | Status and actions first; items stacked; totals; delivery; payment attempts as cards; history vertical. |
| **14. Accessibility** | Status regions labelled; timeline list; payment table caption; dialog describes the transition and consequence; reason field required with an error; after success, focus moves to the updated status heading. |
| **15. Related P0** | P0-ADM-10, P0-ADM-11, P0-ADM-12, P0-ADM-02, P0-B2C-06 (payment evidence) |

**Payment/fulfilment separation:** the header shows two distinct chips with labels ("Payment: Paid", "Fulfilment: Preparing"). A single combined "Status" field is prohibited.

---

### PG-ADM-08 — Businesses · `/businesses`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Triage business applications and accounts by status and open the verification record. |
| **2. Target user** | `super_admin`, `order_manager` or a designated verification role; support read-only. |
| **3. Entry points** | Sidebar Businesses, overview pending applications. |
| **4. Layout — desktop** | `[shell]` `[page header "Businesses" + count]` `[tabs: All · Submitted · Under review · Needs information · Approved · Rejected · Suspended]` `[toolbar: search name/email/phone, city, date]` `[table: business, type, contact, city, submitted, status, orders, actions]` `[pagination]` |
| **5. Content hierarchy** | 1) Business. 2) Status. 3) Age. 4) Reviewer action. |
| **6. Components** | CMP-85/86, CMP-91, CMP-92, CMP-93, CMP-113 application status chip, CMP-17, CMP-36. |
| **7. Actions** | **Primary:** open application. **Secondary:** filter, search, paginate. No bulk approval. |
| **8. Navigation** | Sidebar Businesses current; tabs `?status=`; row opens `/businesses/[id]`. |
| **9. Data needed** | Business name, type, contact person, email, city, submitted date, verification status, order count (if permitted). No documents by default. |
| **10. Empty state** | "No applications yet" or "No businesses in this status" + Clear. |
| **11. Loading state** | Table skeleton; status counts may load separately. |
| **12. Error state** | Retry; 403; concurrent decision conflict prompts refresh. |
| **13. Mobile** | Cards: business, type/city, status, submitted, Open. |
| **14. Accessibility** | Status tabs expose counts in their names; table headers scoped; status text; row link name includes business. |
| **15. Related P0** | P0-ADM-13, P0-B2B-03, P0-ADM-02 |

---

### PG-ADM-09 — Business verification · `/businesses/[id]`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Review an application, request missing information, approve, reject or suspend with an audited reason, and manage permitted pricing. |
| **2. Target user** | Authorised verification role; pricing section restricted further. |
| **3. Entry points** | Businesses list, overview, quote/order business link. |
| **4. Layout — desktop** | `[shell]` `[business header: name, status, submitted, contact + actions]` `[12-col: application snapshot 7 / decision panel 5]` `[timeline]` `[pricing assignment section]` `[members]` `[related orders/quotes]` `[audit]` |
| **5. Content hierarchy** | 1) Status and what it means. 2) Application facts. 3) Decision. 4) Pricing. 5) History. |
| **6. Components** | CMP-85/86, CMP-114 decision panel, CMP-69, CMP-47, CMP-73b pricing, CMP-115 override editor, CMP-93, CMP-60, CMP-53, CMP-105. |
| **7. Actions** | **Primary:** context-dependent decision — Start review, Request information (reason + fields required), Approve (confirmation), Reject (reason required), Suspend/Reactivate (reason required). **Secondary:** add note, contact applicant, copy business ID. |
| **8. Navigation** | Breadcrumb Businesses / {name}. Decision updates the header status without leaving the page. Back returns to the filtered list. |
| **9. Data needed** | Application snapshot, status history, reviewer notes (internal), requested-info reason, business profile, membership, permitted pricing/overrides, related orders/quotes counts, audit. Documents only if approved and present. |
| **10. Empty state** | No pricing assigned: "No negotiated pricing" + Add override (if role permits). No members: "No members linked" (not a fake row). No related orders: "No orders yet". |
| **11. Loading state** | Header + snapshot skeleton; decision actions disabled until status resolves. |
| **12. Error state** | Decision conflict (already decided) prompts refresh; reason missing blocks submit; approval failure preserves the panel; pricing overlap error names the conflicting window; 403 hides restricted sections with an explanation. |
| **13. Mobile** | Status + decision panel first, then snapshot, pricing, members, history. Dialogs full-screen for decisions. |
| **14. Accessibility** | Decision dialog states the business and consequence; required reason has a visible label; status change announced; timeline current step marked; pricing table headers scoped. |
| **15. Related P0** | P0-ADM-13, P0-ADM-06, P0-ADM-02, P0-B2B-03, P0-B2B-07 |

**Price precedence banner (required on this page when overrides exist):** "Confirmed precedence: active negotiated override > applicable quantity tier > base wholesale. Only one source applies; prices do not stack. Overrides are validated against business, variant, validity, quantity and channel." Link to the internal pricing reference, not a public page.

---

### PG-ADM-10 — Quote queue · `/quotes`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Operate one queue for B2C custom-cake enquiries and B2B quote requests, ordered by what needs a response. |
| **2. Target user** | `order_manager`, `support` (triage), `super_admin`; pricing approval may be restricted. |
| **3. Entry points** | Sidebar Quotes, overview "quotes awaiting response", business/customer record. |
| **4. Layout — desktop** | `[shell]` `[page header "Quotes" + count]` `[tabs: All · Custom cakes (B2C) · Wholesale (B2B)]` `[status filters: Submitted · Under review · Needs information · Quoted · Accepted · Declined · Expired · Withdrawn · Converted]` `[toolbar: search reference/customer/business, event date, validity]` `[table: reference, type, customer/business, event/requested date, items, value, validity, status, actions]` `[pagination]` |
| **5. Content hierarchy** | 1) What needs a response. 2) Type and customer. 3) Dates. 4) Value/validity. 5) Status. |
| **6. Components** | CMP-85/86, CMP-91, CMP-92, CMP-93, CMP-116 quote type badge, CMP-17, CMP-36. |
| **7. Actions** | **Primary:** open quote. **Secondary:** filter, search, sort by oldest awaiting response, paginate. No bulk send. |
| **8. Navigation** | Sidebar Quotes current; tabs/status in query params; row opens `/quotes/[quoteId]`. |
| **9. Data needed** | Quote reference, type, customer/business, event/requested date, item count, quoted total (if any), validity, status, last activity. |
| **10. Empty state** | "No quote requests yet"; filtered empty + Clear. Distinguish "nothing awaiting response" as a positive state. |
| **11. Loading state** | Table skeleton; filters visible. |
| **12. Error state** | Retry; 403; a quote expiring while open shows a stale banner and refresh. |
| **13. Mobile** | Usable from 320px: cards show reference/type, customer, event date, status and validity; filters in a sheet; no horizontal scrolling. |
| **14. Accessibility** | Type and status are text badges; table caption; sort control labelled; dates include year. |
| **15. Related P0** | P0-ADM-14, P0-B2B-10, P0-ADM-02 |

---

### PG-ADM-11 — Quote detail · `/quotes/[quoteId]`

> **Access:** private admin route behind `/login`; role-gated, `noindex`, excluded from the sitemap and never linked publicly. `quoteId` is an internal record identifier, not a customer access credential.

| Field | Specification |
| --- | --- |
| **1. Purpose** | Assess feasibility, move a quote through the confirmed states, send secure terms, record customer decisions and convert only an accepted quote to an order with quoted terms preserved. |
| **2. Target user** | Authorised quote manager; conversion may require a higher role. The role matrix remains TBD. |
| **3. Entry points** | Quote queue, notification, business/customer record, overview. |
| **4. Layout — desktop** | `[shell]` `[quote header: reference, type, status, customer/business, event date + actions]` `[12-col: request detail 5 / quote builder 7]` `[request: items, notes, reference images, contact preference]` `[builder: lines, terms, validity, totals]` `[secure-link status and revoke action]` `[timeline/audit]` `[internal notes]` |
| **5. Content hierarchy** | 1) Request. 2) Feasibility/state. 3) Quote lines and terms. 4) Send/secure link. 5) Acceptance/conversion. 6) History. |
| **6. Components** | CMP-85/86, CMP-117 request panel, CMP-118 quote builder, CMP-51 line editor, CMP-119 validity field, CMP-69, CMP-111 notes, CMP-53, CMP-60, CMP-46. |
| **7. Actions** | **Primary:** context-dependent — Start review, Request information, Send quote, Record decline/expiry/withdrawal, Convert to order (only when `accepted`). **Secondary:** save draft, preview customer view, revoke secure quote link, add note, contact customer, download/print quote. Every send/transition/convert is confirmed and audited. |
| **8. Navigation** | Breadcrumb Quotes / {reference}. State changes update in place. Conversion navigates to the created order with a success panel; duplicate conversion is blocked idempotently. Only documented transitions are offered; terminal states cannot reopen. |
| **9. Data needed** | Request: type, customer/business, event/requested date, items, notes, reference media (signed URLs), contact preference. Quote: lines, unit prices, tax/delivery if configured, terms snapshot, validity, status, state history, responder, secure-link status/revocation, accepted terms and conversion link. |
| **10. Empty state** | No quote drafted: builder shows an empty line editor with "Add the first line". No reference images: omit the gallery. No notes: "No internal notes". |
| **11. Loading state** | Request loads first; builder skeleton; send/transition/convert disabled until totals, validity and state validate. |
| **12. Error state** | Invalid line (quantity/price/description) blocks send with field errors; validity in the past blocks send; send failure preserves the draft; invalid transition is rejected with a reason; conversion failure explains and does not create a partial order; only an accepted quote can convert; duplicate conversion returns the same order; unauthorised actions are hidden/disabled with a safe reason. |
| **13. Mobile** | Usable from 320px: quote header wraps; request panel is an accordion; builder is single column; line editor becomes stacked cards; send/transition/convert sits in a sticky bottom bar with confirmation; no horizontal scrolling. |
| **14. Accessibility** | Line editor table/cards have labelled inputs including the line number; totals update announced politely; validity is a date field with a hint; dialogs describe the consequence; state changes are announced; reference images have alt text or are marked decorative; focus moves to the new status heading. |
| **15. Related P0** | P0-ADM-14, P0-B2B-10, P0-ADM-12 (order creation), P0-ADM-02 |

**Quote rules enforced by the UI:** states are `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`. Valid transitions follow `docs/06` §8; `declined`, `expired`, `withdrawn` and `converted_to_order` are terminal. A quote cannot be sent without at least one line, a total, terms and a validity date. A B2C custom-cake quote never creates a direct-purchase product. Conversion preserves snapshotted quoted terms and line prices; it does not re-price from live lists and does not imply payment. The secure customer link is revocable without deleting the quote.

---

### PG-ADM-12 — Customers · `/customers`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Support lookup with minimised personal data and read-only context. |
| **2. Target user** | `support`, `order_manager`, `super_admin`; scope-limited. |
| **3. Entry points** | Sidebar Customers, order detail customer link, search. |
| **4. Layout — desktop** | `[shell]` `[page header "Customers"]` `[search: email, phone, name or order reference — explicit submit]` `[results table: name, email (masked), phone (masked), orders, last order, actions]` `[detail drawer 560px]` `[privacy notice]` |
| **5. Content hierarchy** | 1) Search. 2) Match. 3) Minimal context. 4) Related orders. |
| **6. Components** | CMP-85/86, CMP-04 search, CMP-91, CMP-120 customer drawer, CMP-60, CMP-36. |
| **7. Actions** | **Primary:** search. **Secondary:** open customer, open related order, copy reference. No editing of customer data from admin in P0 (support policy TBD). |
| **8. Navigation** | Sidebar Customers current. Results do not load until a query is submitted (no browsable customer list). Drawer closes with focus return. |
| **9. Data needed** | Profile name, masked email/phone in the list, full contact in the authorised drawer, order count, last order date, business membership. Access audited. |
| **10. Empty state** | Before search: an instruction panel, not an empty table. No matches: "No customer found" + check the reference + contact policy. |
| **11. Loading state** | Search button pending; result skeleton. |
| **12. Error state** | Search failure retry; rate limit; 403 with explanation; multiple matches list rather than guessing. |
| **13. Mobile** | Search first; results as cards; drawer full-screen. |
| **14. Accessibility** | Search has a label and described scope; masked values are not read as complete data; drawer heading receives focus. |
| **15. Related P0** | P0-ADM-10, P0-ADM-11, P0-ADM-02, P0-ADM-13 (business context) |

---

### PG-ADM-13 — Content · `/content`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Manage the homepage hero/banner, featured sections, featured categories, content pages and their SEO, with preview and publish. |
| **2. Target user** | `super_admin`, content editor role if approved; `catalogue_manager` may manage featured categories. |
| **3. Entry points** | Sidebar Content, overview content notices, homepage "edit" shortcut (role-gated). |
| **4. Layout — desktop** | `[shell]` `[page header "Content" + Preview site]` `[tabs: Homepage · Featured sections · Featured categories · Pages · SEO]` `[tab content]` `[editor drawer or inline panel]` `[publish bar when changes exist]` |
| **5. Content hierarchy** | 1) What is live. 2) What is scheduled/draft. 3) Edit. 4) Preview. 5) Publish. |
| **6. Components** | CMP-85/86, CMP-100 tabs, CMP-121 hero editor, CMP-122 section list/editor, CMP-123 featured category picker, CMP-124 page editor, CMP-101 media, CMP-98 checklist, CMP-53, CMP-60. |
| **7. Actions** | **Primary:** Publish changes. **Secondary:** save draft, preview, reorder, add section, deactivate, discard. Publishing is confirmed, audited and invalidates the public cache tag. |
| **8. Navigation** | Sidebar Content current; tabs in `?tab=`; editing a section opens a drawer; preview opens a signed preview of the homepage or page in a new tab (noindex). Unsaved changes prompt. |
| **9. Data needed** | Homepage sections (type, heading, body, media, CTA, references, order, active window), featured categories, content pages (slug, title, blocks, SEO, status), published/draft state, last editor/time, category and product references. |
| **10. Empty state** | No featured sections: "No homepage sections yet" + Add section. No featured categories: "No featured categories selected" + Choose. No content pages: "No pages yet" + Create (policy pages require approved content). |
| **11. Loading state** | Tab skeleton; preview disabled until content loads. |
| **12. Error state** | Invalid CTA target, missing alt text, unpublished product/category reference, broken block, duplicate slug; publish blocked with a list; cache invalidation failure reported with retry (publish may still be live — state clearly). |
| **13. Mobile** | Tabs scroll; editors full-screen; reorder via move buttons; publish in a sticky bar. |
| **14. Accessibility** | Tabs pattern; reorder buttons named; section list is an ordered list with position announced; media alt required; preview link labelled; publish dialog describes what becomes public. |
| **15. Related P0** | P0-ADM-15, P0-SF-11, P0-ADM-04, P0-ADM-02 |

**Homepage tab:** announcement strip (text, link, active window), hero (eyebrow, heading, subheading, image + alt, primary CTA label/target, secondary CTA label/target), fact strip (only approved facts), and section visibility. Fallback copy is explicit, not blank.

**Featured sections:** ordered list with type (editorial split, product rail, category rail, quote band, custom-cake band), heading, body, media, CTA, referenced products/categories, active window, active toggle. Publishing a section with an unpublished reference blocks or omits that item — the UI must state which.

**Featured categories:** multi-select from visible categories, ordered, with active window. Hidden categories cannot be featured.

**Pages:** list of policy/about/kitchen/FAQ pages with status, last updated, editor. Structured blocks only; no raw HTML.

---

### PG-ADM-14 — Delivery · `/delivery`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Configure the only dates, zones and slots that checkout may offer, and make the absence of configuration visible. |
| **2. Target user** | `super_admin`, operations role; pricing/fee changes may be restricted. |
| **3. Entry points** | Sidebar Delivery, overview configuration notice, checkout support escalation. |
| **4. Layout — desktop** | `[shell]` `[page header "Delivery"]` `[status banner: "Checkout is disabled until a valid method, zone and slot exist" when true]` `[tabs: Zones · Dates & slots · Settings]` `[zones table]` `[slot calendar/list + add slot]` `[settings form]` `[save bar]` |
| **5. Content hierarchy** | 1) Is delivery configurable/valid? 2) Zones. 3) Dates/slots. 4) Cutoff/notice/fees. 5) Save. |
| **6. Components** | CMP-85/86, CMP-125 zone table, CMP-126 slot calendar/list, CMP-127 slot editor, CMP-128 delivery settings form, CMP-99 save bar, CMP-60, CMP-53. |
| **7. Actions** | **Primary:** Save configuration. **Secondary:** add/edit zone, add slot, mark slot unavailable, copy day (if approved), deactivate zone. Fee and cutoff changes require confirmation and audit. |
| **8. Navigation** | Sidebar Delivery current; tabs in-page; zone/slot editors in drawers; unsaved changes prompt. |
| **9. Data needed** | Zones (name, PIN/area rules, fee if configured, active), slots (zone, date, start/end, capacity optional, availability), settings (cutoff, advance notice, slot length, holidays, same-day rules, fees). All values may be empty/TBD. |
| **10. Empty state** | No zones: "No delivery zones configured" + Add zone, with the checkout-disabled notice. No slots for a date: "No slots configured for this date" + Add slot. No capacity model: do not show a capacity column as if it were active. |
| **11. Loading state** | Zone table skeleton; slot list skeleton; settings disabled until loaded. |
| **12. Error state** | Overlapping zone rules, invalid date, end before start, fee negative, cutoff outside operating hours: field-level explanation; save failure preserves input; concurrent edit conflict prompts refresh. |
| **13. Mobile** | Zones as cards; slot dates as a vertical list; settings single column; save bar fixed. |
| **14. Accessibility** | Calendar/list has a text alternative; slot rows are labelled by date and window; time inputs have visible format hints; fee inputs have currency context; status of save announced. |
| **15. Related P0** | P0-ADM-15, P0-B2C-10, P0-B2B-09, P0-ADM-02 |

**Hard rule:** the UI must never pre-fill a plausible fee, cutoff, PIN or slot length. Empty means "Not configured", and the checkout consequence is shown.

---

### PG-ADM-15 — Settings · `/settings`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Maintain store, contact, policy, SEO and operational settings with auditable changes. |
| **2. Target user** | `super_admin`; other roles read-only or denied by section. |
| **3. Entry points** | Sidebar Settings, overview notices, content/policy links. |
| **4. Layout — desktop** | `[shell]` `[page header "Settings"]` `[left nav: Store · Contact · Policies · SEO · Operations · Notifications · Access]` `[form 8 cols]` `[context/help 4]` `[save bar]` |
| **5. Content hierarchy** | 1) Section. 2) Current value or "Not configured". 3) Consequence. 4) Save. |
| **6. Components** | CMP-85/86, CMP-84 settings section, CMP-71 fields, CMP-60, CMP-99, CMP-129 settings nav. |
| **7. Actions** | **Primary:** Save section. **Secondary:** discard, view public page, test notification (only if a provider exists and the action is safe). |
| **8. Navigation** | Sidebar Settings current; sections in `?section=`; unsaved changes prompt. |
| **9. Data needed** | Store name/legal name (if approved), contact channels, address, hours, policy publication state, SEO defaults, timezone/currency (read-only until approved), notification provider status, staff roles. Secrets never rendered. |
| **10. Empty state** | Unconfigured values display "Not configured" with an explanation of the consequence (for example, contact page shows the form only). No placeholder phone/address. |
| **11. Loading state** | Section skeleton; save disabled. |
| **12. Error state** | Validation; save failure preserves; permission denied per section; provider test failure with safe error; audit failure prevents claiming success. |
| **13. Mobile** | Settings nav becomes a select or accordion; single column; save at section end. |
| **14. Accessibility** | Section nav labelled; read-only fields marked; success announced; no secret is ever shown in plain text; test actions have explicit names. |
| **15. Related P0** | P0-ADM-01, P0-ADM-02, P0-SF-07, P0-SF-09, P0-SF-12, P0-B2C-10 |

---

### PG-ADM-16 — Audit log · `/audit-log`

| Field | Specification |
| --- | --- |
| **1. Purpose** | Provide a read-only, filterable record of sensitive actions for accountability and support. |
| **2. Target user** | `super_admin`; other roles may see their own scope only. |
| **3. Entry points** | Sidebar Audit log, overview recent activity, record "view history". |
| **4. Layout — desktop** | `[shell]` `[page header "Audit log" + read-only note]` `[toolbar: actor, action, entity type, date range, request ID, clear]` `[table: time, actor, action, entity, reason, request ID]` `[detail drawer with safe diff]` `[pagination]` |
| **5. Content hierarchy** | 1) Time. 2) Who. 3) What. 4) On what. 5) Why. 6) Trace ID. |
| **6. Components** | CMP-85/86, CMP-91, CMP-92, CMP-130 audit detail drawer, CMP-17, CMP-36. |
| **7. Actions** | **Primary:** open event detail. **Secondary:** filter, paginate, copy request ID. No edit, delete or export in P0. |
| **8. Navigation** | Sidebar Audit log current. Record pages link here with a preset entity filter. |
| **9. Data needed** | Actor, action, entity type/id, safe before/after or diff, reason, request ID, timestamp. No secrets, full payment payloads or sensitive documents. |
| **10. Empty state** | "No audit events match these filters" + Clear. Never show synthetic events. |
| **11. Loading state** | Table skeleton; filters visible. |
| **12. Error state** | Retry; 403; detail fetch failure keeps the row and shows a safe error. |
| **13. Mobile** | Cards: action + entity, actor, time, reason; detail full-screen. |
| **14. Accessibility** | Time uses `<time>` with a full timestamp; diff uses text labels, not colour; table caption; drawer heading focused. |
| **15. Related P0** | P0-ADM-12, P0-ADM-13, P0-ADM-06, P0-ADM-15, P0-ADM-02 |

---

### PG-ADM-17 — Admin sign-in · `/login`

> **Access:** `admin.bakinfy.com/login` is the only staff entry point and is separate from public customer/business registration. There is no public admin registration route. Unauthenticated Admin-host requests redirect here with a validated internal return path; the route is `noindex`, excluded from the sitemap and never linked publicly.

| Field | Specification |
| --- | --- |
| **1. Purpose** | Authenticate staff securely and deny access to everyone else, without revealing admin internals. |
| **2. Target user** | Staff with an approved role. |
| **3. Entry points** | Direct `admin.bakinfy.com/login` URL, bookmarked Admin page, expired session, sign-out. |
| **4. Layout — desktop** | `[centred card 440px on ivory: wordmark, "Staff sign-in", email, password, sign in, help]` `[no sidebar, no admin navigation]` |
| **5. Content hierarchy** | 1) Staff-only framing. 2) Credentials. 3) Sign in. 4) Help. |
| **6. Components** | CMP-70 auth card, CMP-71/72 fields, CMP-60, CMP-61 security note. |
| **7. Actions** | **Primary:** Sign in. **Secondary:** reset credentials (via approved process), contact system owner. No self-registration. |
| **8. Navigation** | On success, redirect to the originally requested Admin-host path (validated internal path only) or `admin.bakinfy.com/dashboard`. On failure, stay with a safe error. Sign-out returns here and clears the session. Admin navigation is absent until authenticated. |
| **9. Data needed** | Auth configuration, safe return path, rate-limit state. No customer data. |
| **10. Empty state** | Not applicable. |
| **11. Loading state** | Button pending; fields disabled; no layout shift. |
| **12. Error state** | Generic invalid-credentials message; rate limit with wait; locked account with support path; network retry; expired session explained on return. |
| **13. Mobile** | Usable from 320px: full-width card with safe side margins, 52px inputs, password toggle 44px, no horizontal scrolling. |
| **14. Accessibility** | Visible labels, `autocomplete`, error summary, focus management, show-password toggle with state. No CAPTCHA that blocks keyboard users. |
| **15. Related P0** | P0-ADM-01, P0-ADM-02 |

### PG-ADM-18 — Locations · `/locations` (founder-approved)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Find, review, order and publish outlet records that feed the Locations application. |
| **2. Target user** | Authorised Admin staff with location publish permission; exact role TBD. |
| **3. Entry points** | Admin sidebar Experience → Locations, overview location exceptions, outlet detail back link. |
| **4. Layout — desktop** | `[admin shell]` `[page header "Locations" + New outlet]` `[filter bar: status · city · type · search]` `[data table: outlet · city · type · status · updated · actions]` `[pagination]` |
| **5. Content hierarchy** | 1) Publication status. 2) Outlet identity and city. 3) Outlet type. 4) Last update/actor. 5) Preview/publish/archive actions. |
| **6. Components** | CMP-85 table, CMP-86 toolbar, CMP-107 visibility toggle, CMP-113 status chip, CMP-132 outlet preview card, CMP-130 audit drawer. |
| **7. Actions** | **Primary:** New outlet. **Secondary:** filter, preview published state, publish/archive (permission + audit), reorder. Destructive archive requires confirmation. |
| **8. Navigation** | Sidebar Locations current; detail opens `/locations/[id]`; preview opens approved published URL on Locations host in a new context; unsaved ordering changes prompt. |
| **9. Data needed** | Published/draft/archived outlet records, city, type, publication timestamps, audit summary. No customer or order data. |
| **10. Empty state** | "No outlets match these filters" with Clear filters and New outlet. If no outlets exist at all, explain that none have been configured; do not show a fake outlet. |
| **11. Loading state** | Skeleton table rows and disabled filters with stable layout. |
| **12. Error state** | Inline load error with Retry; publish/archive failure explains the blocking field and keeps the record unchanged. |
| **13. Mobile** | From 320px: filters collapse into a disclosure; records become cards with status, city and actions; no horizontal scroll except a genuinely 2D audit table with labelled scrolling. |
| **14. Accessibility** | Table headers/filters labelled; status is text + icon; actions have outlet names in accessible names; focus managed after publish/archive; audit drawer traps/restores focus. |
| **15. Related P0** | P0-LOC-04, P0-ADM-02 |

### PG-ADM-19 — Location editor · `/locations/[id]` (founder-approved)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Create or edit an outlet and publish only verified, approved information. |
| **2. Target user** | Authorised Admin location editor; publish permission is separately checked. |
| **3. Entry points** | New outlet from PG-ADM-18, existing outlet row, preview link, duplicate/confirmation dialog. |
| **4. Layout — desktop** | `[admin shell]` `[header: name · status · Save · Publish]` `[left 8 cols: Identity · Address · Contact · Hours · Services · Accessibility · Media · SEO]` `[right 4 cols: publish checklist · preview · audit]` |
| **5. Content hierarchy** | 1) Status and publish gates. 2) Identity/slug/type. 3) Address/city. 4) Contact/hours/services. 5) Media/SEO. 6) Audit. |
| **6. Components** | CMP-131–135, CMP-71/72 fields, CMP-84 section panel, CMP-99 media, CMP-119 validity-style date fields where applicable, CMP-60 confirmation, CMP-130 audit detail. |
| **7. Actions** | **Primary:** Save draft; Publish when checklist passes. **Secondary:** preview, archive, view public page, discard. Publish/archive is confirmation-gated and audited. |
| **8. Navigation** | Save stays with a success summary; publish navigates to PG-ADM-18 with propagation status; unsaved changes guard; preview never exposes draft data publicly. |
| **9. Data needed** | Outlet fields from `docs/06` §7A, approved media references, SEO fields, audit/actor. Hours, services, accessibility and city coverage are TBD until approved. |
| **10. Empty state** | New record shows labelled empty fields and a checklist; no values are inferred from the central kitchen, Commerce or another outlet. |
| **11. Loading state** | Field skeletons and disabled publish action while record/constraints resolve. |
| **12. Error state** | Field-level validation, slug conflict, missing publish gate, media rejection and save conflict; input preserved; no partial publish. |
| **13. Mobile** | Single-column sections from 320px; publish checklist sticky at top; 52px inputs; save bar reachable by keyboard; no hidden required fields. |
| **14. Accessibility** | Fieldsets/legends, associated errors, labelled checklist items, visible focus, aria-live save/publish status, dialog focus management. |
| **15. Related P0** | P0-LOC-04, P0-ADM-02, P0-ADM-15 |

---

## 7A. Locations pages (founder-approved)

These page specs apply to `locations.bakinfy.com` and render only Admin-published records. They contain no cart, account, checkout, price or Admin state and never promise delivery or pickup.

### PG-LOC-01 — Locations home · `/` (founder-approved)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Introduce BAKINFY locally and route visitors to published outlets or approved city pages. |
| **2. Target user** | Anonymous visitor arriving from Corporate, Commerce, search or direct link. |
| **3. Entry points** | Corporate/Commerce Locations links, search result, direct URL, Locations header. |
| **4. Layout — desktop** | `[Locations header]` `[brand intro + finder entry]` `[featured published outlets]` `[approved city links]` `[Commerce/Corporate links]` `[Locations footer]` |
| **5. Content hierarchy** | 1) Find a location. 2) Featured published outlets. 3) Approved cities. 4) Shop/About links. 5) Policies. |
| **6. Components** | CMP-01/02/03 shell where shared, CMP-131 finder entry, CMP-132 outlet card, CMP-134 optional map/address fallback, CMP-31/32 editorial block. |
| **7. Actions** | **Primary:** Find a location. **Secondary:** open a featured outlet or city; browse products on Commerce. No cart/checkout action. |
| **8. Navigation** | Locations header current Home; breadcrumb none; outbound links are absolute canonical URLs; no session/token is passed. |
| **9. Data needed** | Published featured outlets and approved cities from `docs/06` §7A, approved brand copy. No product prices. |
| **10. Empty state** | If no outlets are published, show "Locations are being published — contact us" with Corporate contact link; no fake outlet or city. |
| **11. Loading state** | Skeleton cards/finder; stable layout. |
| **12. Error state** | Retryable public-load error with Corporate contact path; never invent an outlet. |
| **13. Mobile** | Finder full-width; outlet cards single-column; footer collapses; no horizontal map that blocks content. |
| **14. Accessibility** | One h1; labelled finder; card headings link to outlet detail; map has address fallback; no hover-only information. |
| **15. Related P0** | P0-LOC-01, P0-SF-12 |

### PG-LOC-02 — Location directory · `/locations` (founder-approved)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Help a visitor find a published outlet with a basic city/area text lookup. |
| **2. Target user** | Anonymous visitor with local intent. |
| **3. Entry points** | Locations home finder, header "Find a location", city page, Corporate/Commerce deep link. |
| **4. Layout — desktop** | `[header]` `[h1 + city/area text lookup]` `[result count]` `[outlet card grid]` `[optional static map panel]` `[pagination]` `[footer]` |
| **5. Content hierarchy** | 1) Text lookup. 2) Result count. 3) Outlet cards with name, classification, city and address. 4) Map/address fallback. 5) Empty/help. |
| **6. Components** | CMP-131 finder, CMP-132 outlet card, CMP-134 map/directions fallback, CMP-05 skip link. |
| **7. Actions** | **Primary:** Look up city/area. **Secondary:** clear lookup, open outlet, directions, browse products. No faceted filter, radius search or fulfilment action. |
| **8. Navigation** | Breadcrumb Home → Find a location; lookup text in a query parameter; back preserves query; outbound Commerce link is absolute. |
| **9. Data needed** | Published outlets, city/area, `outlet_type` classification and approved address from `docs/06` §7A. No stock, price, delivery slot or customer data. |
| **10. Empty state** | "No published outlets match" with clear lookup and contact link; never widen to unpublished records. |
| **11. Loading state** | Skeleton cards and disabled lookup; result count pending. |
| **12. Error state** | Retry; if map fails keep list/address usable. |
| **13. Mobile** | Lookup full-width above results; cards single-column; map optional and below cards; 44px controls; query state preserved. |
| **14. Accessibility** | Labelled text input with optional listbox suggestions, live result count, labelled cards, keyboard map fallback, visible focus. |
| **15. Related P0** | P0-LOC-02, P0-SF-12 |

### PG-LOC-03 — Outlet detail · `/locations/[slug]` (founder-approved)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Present verified facts about one published outlet and provide safe directions/contact. |
| **2. Target user** | Anonymous visitor who selected an outlet. |
| **3. Entry points** | Directory card, home featured outlet, city page, search result, shared link. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[outlet name + type]` `[address/hours/contact/services panel]` `[directions/map panel]` `[related published outlets]` `[footer]` |
| **5. Content hierarchy** | 1) Outlet name and `outlet_type` classification. 2) Address and published hours. 3) Approved contact. 4) Configured services and verified accessibility. 5) Directions and related outlets. |
| **6. Components** | CMP-133 outlet detail, CMP-134 map/directions, CMP-132 related outlet card, CMP-31 editorial block. |
| **7. Actions** | **Primary:** Directions (consent-aware) or Call where approved. **Secondary:** copy address, browse products on Commerce, back to city/directory. |
| **8. Navigation** | Breadcrumb Home → (City) → Outlet; unknown/draft/archived returns safe not-found; no account/cart exit. |
| **9. Data needed** | Published outlet fields from `docs/06` §7A only. Unconfigured hours/contact/services are omitted or labelled not published. |
| **10. Empty state** | If optional fields are unconfigured, show an explicit "Not published" label or omit the row; do not fabricate. |
| **11. Loading state** | Skeleton detail panel; map shell with address visible. |
| **12. Error state** | Directions/map failure keeps address and external-map fallback; outlet data failure returns retry or safe not-found. |
| **13. Mobile** | Single-column details; sticky "Directions" action only if configured; address copy accessible; no full-screen map trap. |
| **14. Accessibility** | Structured address, hours as definition list/text, labelled external links, focus management on map dialog, no colour-only open/closed claim. |
| **15. Related P0** | P0-LOC-03, P0-SF-12 |

### PG-LOC-04 — City/area page · `/city/[citySlug]` (founder-approved)

| Field | Specification |
| --- | --- |
| **1. Purpose** | Present approved local information and all published outlets for one served city. |
| **2. Target user** | Anonymous visitor with city-level intent. |
| **3. Entry points** | Locations home city link, directory city filter, search result, cross-link from outlet. |
| **4. Layout — desktop** | `[header]` `[breadcrumb]` `[city intro — approved copy]` `[published outlet grid]` `[finder link]` `[Commerce/Corporate links]` `[footer]` |
| **5. Content hierarchy** | 1) City name/approved intro. 2) Published outlets. 3) Find a location. 4) Shop/About links. |
| **6. Components** | CMP-31 editorial block, CMP-132 outlet card, CMP-131 finder entry, CMP-134 optional map. |
| **7. Actions** | **Primary:** Open a published outlet. **Secondary:** browse products on Commerce, contact Corporate. No service-area promise. |
| **8. Navigation** | Breadcrumb Home → City; unapproved/empty city returns safe not-found; links use canonical Locations URLs. |
| **9. Data needed** | Approved city page and published outlets from `docs/06` §7A. No invented local facts, delivery coverage or keyword pages. |
| **10. Empty state** | A city page must not exist without a published outlet; if all outlets are archived, return not-found and remove the link. |
| **11. Loading state** | Skeleton intro and cards. |
| **12. Error state** | Retry with directory link; no fabricated city copy. |
| **13. Mobile** | Single-column cards; intro reflows; city links wrap; 44px targets. |
| **14. Accessibility** | One h1; landmark regions; card headings are links; no map-only information; canonical metadata. |
| **15. Related P0** | P0-LOC-04, P0-SF-12 |

---

## 8. Cross-page states

These states apply to every page and must be designed once, then reused.

| State | Trigger | Required presentation |
| --- | --- | --- |
| 404 Not found | Unknown slug/reference, unpublished content | Storefront/business shell preserved; h1 "We couldn't find that page"; links to Home, Shop, Contact. Private routes use a safe not-found that does not reveal existence. |
| 403 Forbidden | Authenticated but unauthorised | Shell preserved; h1 "You don't have access"; one sentence naming the required permission only if safe; link back. Never a raw error code alone. |
| 500 / unexpected | Server failure | Shell preserved; h1 "Something went wrong"; request ID; Retry; support link. No stack trace, SQL or internal IDs. |
| Offline | Browser offline | Inline banner "You're offline"; queued actions disabled; retry when online. No fake success. |
| Maintenance | Configured maintenance window | Branded page with status, expected window only if approved, contact. Admin remains reachable where safe. |
| Session expired | Auth/session invalid | Modal or page explaining, with sign-in and return path; form data preserved only if safe. |
| Rate limited | Public form/search/auth | Inline message with the server-provided wait; retry disabled until then. |
| Stale data | Concurrent edit or expired cache | Banner with "Updated elsewhere — refresh"; do not overwrite silently. |
| Unsaved changes | Leaving an editor | Confirmation dialog: Stay / Discard. Never auto-save sensitive fields. |
| Upload pending/failed | Media, reference image | Progress, filename, cancel, retry, remove; failure explains type/size. |
| Print | Order, quote, policy | Print stylesheet: hide navigation and actions, preserve status, reference, totals, terms and page breaks. |
| Reduced motion | User preference | Remove transforms, keep state changes; no autoplay. |
| Forced colours | User preference | Focus, borders and status text remain visible; icons not colour-only. |

---

## 9. Route decisions and remaining proposals

The canonical route map in `docs/02` is the single route contract. The former RG-01–RG-03 gaps are resolved as canonical routes; their page specs have been converted from state-based fallbacks to dedicated routes. Guest order access no longer needs a new route because access is governed by a secure token plus recipient verification on the canonical confirmation route.

### 9.1 Resolved route decisions

| Experience | Canonical route | Page spec | Access rule |
| --- | --- | --- | --- |
| Customer custom-cake quote detail/acceptance | `/quotes/[secureToken]` | PG-PUB-08 | Private, noindex; token identifies the quote, recipient must be verified before details or actions; revocable token, no PII in URL |
| Authorised account quote detail/acceptance | `/account/quotes/[quoteId]` | PG-B2C-10 | Signed-in customer must be authorised for the quote; `quoteId` is not an access credential |
| B2B quote detail/acceptance | `/business/quotes/[quoteId]` | PG-B2B-12 | Approved business membership and tenant scope checked server-side |
| Admin sign-in | `admin /login` | PG-ADM-17 | Only staff entry; no public admin registration; unauthenticated Admin-host requests redirect here |
| Admin quote detail | `/quotes/[quoteId]` | PG-ADM-11 | Renamed from `[id]` for consistency; no route-count change |
| Dedicated Admin host | `admin.bakinfy.com/*` | PG-ADM-01–19 | Founder-approved root-level Admin routes; no `/admin/*` alias or duplicate canonical route |
| Locations as separate app | `locations.bakinfy.com/*` | PG-LOC-01–04 | Not a Corporate route group; published records only |
| Reserved Corporate namespaces | `www.bakinfy.com/careers`, `/blog`, `/blog/[slug]` | Not specified | P1; no empty route ships until approved |

### 9.2 Remaining proposals (not P0 commitments)

| # | Experience | Current specification | Proposal / note |
| --- | --- | --- | --- |
| RG-04 | Checkout steps | In-page steps of `/checkout` (canonical decision) | No dedicated step route is proposed; refresh recovery depends on the approved cart/session implementation |
| RG-06 | Policies index | Not specified; footer links the four policy routes directly | `/policies` is optional and not required by P0; adding it needs approved content |
| RG-07 | Account addresses | `/account/addresses` is P1 (TBD) | Existing canonical route; out of P0 design scope |

**Resolved:** RG-01–RG-03 and RG-05. No route addition is required before implementation planning. Elevated notification and support workflows are served by the canonical routes above.

---

## 10. Coverage check against the canonical route map

| Canonical route | Priority | Specified | Notes |
| --- | --- | --- | --- |
| `/` | P0 | PG-PUB-01 | — |
| `/shop` | P0 | PG-PUB-02 | — |
| `/categories/[slug]` | P0 | PG-PUB-03 | — |
| `/products/[slug]` | P0 | PG-PUB-05 | — |
| `/search` | P0 | PG-PUB-04 | noindex |
| `/custom-cakes` | P0 | PG-PUB-06/07 | Confirmation is a state; the quote is a canonical route below |
| `/quotes/[secureToken]` | P0 | PG-PUB-08 | Private, noindex; verification gate before details |
| `/about` | P0 | PG-PUB-09 | — |
| `/our-kitchen` | P0 | PG-PUB-10 | — |
| `/contact` | P0 | PG-PUB-11 | — |
| `/faq` | P0 | PG-PUB-12 | — |
| `/policies/shipping-delivery` | P0 | PG-PUB-13 | — |
| `/policies/cancellation-refund` | P0 | PG-PUB-13 | — |
| `/policies/privacy` | P0 | PG-PUB-13 | — |
| `/policies/terms` | P0 | PG-PUB-13 | — |
| `/cart` | P0 | PG-B2C-01 | — |
| `/checkout` | P0 | PG-B2C-02/03 | Delivery step is in-page |
| `/order/confirmation/[reference]` | P0 | PG-B2C-04 | — |
| `/account` | Conditional | PG-B2C-05 | Absent if accounts deferred |
| `/account/orders` | Conditional | PG-B2C-06 | Absent if accounts deferred |
| `/account/orders/[id]` | Conditional | PG-B2C-07 | Absent if optional accounts not enabled |
| `/account/quotes/[quoteId]` | Conditional | PG-B2C-10 | Customer authorisation required; noindex |
| `/account/addresses` | P1 | Not specified | Out of P0 design scope |
| `/account/profile` | Conditional | PG-B2C-09 | Absent if accounts deferred |
| `/login` | Conditional | PG-B2C-08 | Conditional |
| `/wholesale` | P0 | PG-B2B-01 | Indexable |
| `/wholesale/register` | P0 | PG-B2B-02 | noindex |
| `/wholesale/application-status` | P0 | PG-B2B-03 | noindex |
| `/wholesale/catalogue` | P0 | PG-B2B-04 | Protected |
| `/wholesale/products/[slug]` | P0 | PG-B2B-05 | Protected |
| `/wholesale/cart` | P0 | PG-B2B-06 | Protected |
| `/wholesale/checkout` | P0 | PG-B2B-07 | Protected |
| `/business` | P0 | PG-B2B-08 | Protected |
| `/business/orders` | P0 | PG-B2B-09 | Protected |
| `/business/orders/[id]` | P0 | PG-B2B-10 | Protected |
| `/business/quotes` | P0 | PG-B2B-11 | Quote list and new request |
| `/business/quotes/[quoteId]` | P0 | PG-B2B-12 | Approved membership required; noindex |
| `/business/profile` | P0 | PG-B2B-13 | Protected |
| `admin /dashboard` | P0 | PG-ADM-01 | Admin host overview; no `/admin` prefix |
| `admin /login` | P0 | PG-ADM-17 | Separate staff sign-in; no public registration; noindex |
| `admin /products` | P0 | PG-ADM-02 | — |
| `admin /products/new` | P0 | PG-ADM-03 | — |
| `admin /products/[id]` | P0 | PG-ADM-04 | — |
| `admin /categories` | P0 | PG-ADM-05 | — |
| `admin /orders` | P0 | PG-ADM-06 | — |
| `admin /orders/[id]` | P0 | PG-ADM-07 | — |
| `admin /businesses` | P0 | PG-ADM-08 | — |
| `admin /businesses/[id]` | P0 | PG-ADM-09 | — |
| `admin /quotes` | P0 | PG-ADM-10 | — |
| `admin /quotes/[quoteId]` | P0 | PG-ADM-11 | Distinct from Commerce `/quotes/[secureToken]` |
| `admin /customers` | P0 | PG-ADM-12 | — |
| `admin /content` | P0 | PG-ADM-13 | Hero/featured sections are tabs |
| `admin /delivery` | P0 | PG-ADM-14 | — |
| `admin /settings` | P0 | PG-ADM-15 | — |
| `admin /audit-log` | P0 | PG-ADM-16 | — |
| `admin /locations` | P0 | PG-ADM-18 | Outlet list; distinct from Locations `/locations` |
| `admin /locations/[id]` | P0 | PG-ADM-19 | Outlet editor |
| `admin /offers` | P1 | Not specified | P1; must not appear in P0 navigation |
| `locations /` | P0 | PG-LOC-01 | Separate host |
| `locations /locations` | P0 | PG-LOC-02 | Published outlets only |
| `locations /locations/[slug]` | P0 | PG-LOC-03 | Published outlet only |
| `locations /city/[citySlug]` | P0 | PG-LOC-04 | Approved city only |

**Result:** all 56 baseline canonical routes are covered by 53 baseline page/state specifications. After the founder-approved UDE amendment, all **62 host-qualified canonical routes** are covered by **59 page/state specifications**, including `/our-kitchen`, the four added/resolved quote/admin routes, the root-level Admin routes, the two Admin location routes and the four Locations routes. Conditional account routes are specified with explicit behaviour: accounts are optional and the verified guest path is always available. P1 routes are deliberately excluded.

---

## 11. Page-specification review checklist

Before implementation, confirm for every page:

- [ ] The primary action is identifiable without scrolling on mobile.
- [ ] Empty, loading, error and disabled states are specified and reachable.
- [ ] Every price, date, quantity and status is labelled and sourced from configuration or the server.
- [ ] No invented product, price, review, testimonial, MOQ, delivery rule or policy appears in any state.
- [ ] The page works at 320px without horizontal scroll or clipped primary actions.
- [ ] Keyboard-only completion is possible for the page's primary task.
- [ ] Focus moves to the new heading after navigation, step change, dialog open or status change.
- [ ] Payment and fulfilment statuses are separate wherever both appear.
- [ ] Private data has an explicit access-denied state that does not leak existence.
- [ ] Reduced-motion and 200% zoom behaviour are defined.

## 12. Related documents

- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [18 — Component specifications](18-component-specifications.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [22 — Visual assets and content guide](22-visual-assets-and-content-guide.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
