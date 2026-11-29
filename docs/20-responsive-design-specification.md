# 20 — Responsive Design Specification

> Status: Phase 02.1 specification extended by the UDE amendment. No layout is implemented. This document defines how the BAKINFY Corporate, Commerce (B2C/B2B), Admin and Locations applications reflow between 320px and wide desktop, and what must be verified before a page is accepted.

## 1. Purpose and scope

This document translates the layout intentions in `docs/16` and `docs/17` into breakpoint behaviour for:

- page shells and navigation;
- editorial, catalogue, product, cart, checkout and confirmation layouts;
- enquiry, content and account pages;
- B2B dashboard, catalogue, quote and account pages;
- Corporate editorial/policy pages and Locations home, directory, outlet and city pages;
- admin lists, detail views, editors, location publication and settings;
- forms, tables, dialogs, drawers, media, feedback and touch behaviour.

It does not change the visual tokens in `docs/16`. Where a breakpoint detail was not previously stated, it is recorded as a scoped refinement in §15.

## 2. Breakpoint model

| Token | Min width | Primary intent | Mandatory test widths |
| --- | --- | --- | --- |
| `base` | 320 | Small phone floor | 320 |
| `xs` | 400 | 2-up product cards become viable | 375, 390, 430 |
| `sm` | 640 | Large phone / small tablet | 640 |
| `md` | 768 | Tablet; 2-column forms, 3-up grids | 768 |
| `lg` | 1024 | Laptop; desktop nav, rails, admin sidebar | 1024 |
| `xl` | 1280 | Wide desktop | 1280, 1366 |
| `2xl` | 1536 | Very wide; capped containers | 1440, 1920 |

Rules:

1. Mobile-first CSS. Base styles target 320; enhancements are `min-width` queries only.
2. No JavaScript-only layout switching. If a table becomes cards, CSS and markup change at the same breakpoint.
3. The page must not require horizontal scrolling at any width from 320 upward. The only permitted exception is a genuinely two-dimensional admin table that cannot become a record card; it must use a clearly labelled horizontal scroll region with a sticky identifier column and keyboard access.
4. Browser zoom to 200% must behave like a ~640px viewport and remain fully usable.
5. Content must survive the longest approved string, not the shortest sample.
6. Container caps from `docs/16` apply: content 1280, wide 1440, prose 720, form 640, checkout 1120, admin 1600.

## 3. Global reflow principles

| Principle | Requirement |
| --- | --- |
| Reading order | DOM order is the mobile order. Desktop columns must not reorder content in a way that changes meaning. |
| Primary action | Visible without horizontal scroll; on mobile reachable without covering the field being edited. |
| Line length | Body copy 45–75 characters; prose max 720px; no full-width paragraphs above 768. |
| Density | Admin may be denser; customer pages keep 16px body and generous targets. |
| Images | `next/image` with explicit dimensions, `sizes` per breakpoint, and art direction only where the crop changes meaning. |
| Sticky elements | At most one sticky bar per viewport region; sticky summary only ≥1024; mobile action bars respect safe areas. |
| Tables | Real tables ≥1024; stacked records below, with labels preserved. Genuinely 2D admin tables may use labelled horizontal scrolling under §8.2. |
| Dialogs | Centred modal ≥640; bottom sheet or full-screen below. |
| Focus | Visible at every breakpoint, including over imagery and sticky bars. |
| Motion | Reduced motion removes transforms/slides but keeps state changes legible. |

### 3.1 Safe areas and viewport height

- Use `100dvh` (with `100vh` fallback) for full-height drawers and sheets; do not rely on `100vh` alone on mobile browsers.
- Respect `env(safe-area-inset-top/bottom/left/right)` on fixed bars, drawers and sheets.
- Sticky mobile action bars include the safe-area inset in their height; content gets matching bottom padding.
- Orientation change must not lose form state, close a dialog unexpectedly or clip a sticky bar.

### 3.2 Touch, pointer and hover

| Input | Rule |
| --- | --- |
| Touch | 44×44px minimum target for customer actions; 48px preferred for primary controls. |
| Admin dense controls | 32px visual controls are wrapped to a 44px hit area or separated by ≥8px. |
| Hover | Enhancement only. No information, action or menu is hover-only. |
| Focus | Visible 2px ring with offset; never removed without an equivalent. |
| Drag | Always paired with buttons (reorder, gallery, upload). Drag is never the only method. |
| Gestures | Swipe is optional; previous/next buttons and a counter are always present. |
| Text selection | Enabled in prose and references; disabled only on button labels, never on order data. |

## 4. Shell behaviour

### 4.1 Storefront shell

| Region | 320–639 | 640–1023 | 1024+ |
| --- | --- | --- | --- |
| Announcement | Wraps to 2 lines; dismiss 44px | One line | One line |
| Header | 64px; wordmark, cart, menu | 64px; wordmark, search icon, account, cart, menu | 72px; wordmark, nav, search, account, cart |
| Primary nav | Drawer | Drawer | Horizontal, max 7 items |
| Search | Full-screen overlay | Full-screen overlay | Overlay anchored below header |
| Footer | Accordion groups or stacked | 2 columns | 4 columns |
| Page padding | 20px | 32px | 48px, container-capped |

**Refinement:** `docs/16` states a 72px global header. The implemented specification is 72px at ≥1024 and 64px below 1024 to protect 320px content height. This is a responsive refinement, not a new visual language.

### 4.2 Business shell

| Region | 320–1023 | 1024+ |
| --- | --- | --- |
| Context bar | 32px: business name + wholesale label, truncates to one line with full name available via accessible text | 32px, full name |
| Header | 64px: menu, title, support, cart | 72px: nav, support, cart, account |
| Nav | Drawer | Horizontal: Catalogue, Quotes, Orders, Profile |
| Restricted state | Context bar remains; only status + contact links | Same |

Business pages never show storefront promotional bands, announcement strips or consumer offers.

### 4.3 Checkout shell

| Region | 320–1023 | 1024+ |
| --- | --- | --- |
| Header | Minimal 56–64px: wordmark, secure-payment note, help | Minimal 64px |
| Content | Single column | Form 7 cols + summary 5 cols |
| Summary | Collapsible above the form; collapsed by default after step 1 | Sticky rail |
| Action bar | Sticky bottom with total + primary action | Inline primary action |
| Footer | Slim: policies + contact | Slim |

### 4.4 Admin shell

Admin is a confirmed 320px-capable surface, not a desktop-only fallback. Every P0 admin task must be completable at 320px.

| Region | 320–1023 | 1024–1279 | 1280+ |
| --- | --- | --- | --- |
| Sidebar | Collapsible drawer, 280px max (never wider than viewport minus 24px), focus-trapped, close and Escape supported | Icon rail 64px with tooltips/labels on focus | 240px expanded |
| Header | 56px, menu + page title + account; title wraps, never truncates an action | 56px | 56px |
| Content | Full width, 16px padding at ≥360 and 12px at 320; single column | Fluid, 24px padding | Max 1600, 32px padding |
| Filters | Sheet or collapsible panel | Inline toolbar, may wrap | Inline toolbar |
| Forms | Single column; 52px inputs; no side-by-side label/field pairs | 1–2 columns for short related fields | 2 columns where specified |
| Tables | Stacked record cards below 768; genuine 2D tables use clearly labelled horizontal scroll with sticky identifier column | Compact table | Full table |
| Page actions | Wrap below title; primary full-width in a sticky bar if needed, with bottom scroll padding | Inline | Inline |

Admin density never removes labels or status text. A collapsed sidebar still exposes every item via an accessible name. Focus is visible, hit targets are at least 44px, and no action requires hover or horizontal scrolling.

### 4.5 Account shell (conditional)

| Region | <1024 | 1024+ |
| --- | --- | --- |
| Navigation | Horizontal scroll-free tab row or disclosure | Sidebar 240px |
| Content | Single column | Content 8 cols + context 4 cols |
| Order detail | Stacked sections | Document + support rail |

Accounts are optional; guest checkout and verified guest access remain available. If the optional account feature is not enabled, these routes and this shell are absent, not rendered empty.

### 4.6 Corporate shell

| Region | <768 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Header | Menu + wordmark; drawer with Shop, Wholesale, Locations, About, Kitchen, Contact, FAQ | Condensed row with menu | 72px editorial row |
| Content | Single column, 16px side padding | 2-column editorial sections where copy allows | 1280px container, 12-column editorial grid |
| Hero | Stacked image then copy; one primary CTA visible | Side-by-side | Editorial asymmetry, one h1 |
| Footer | Accordion groups | 2-column | 4-column |
| Commerce state | None | None | None |

Corporate must not reveal cart/account/Admin state or duplicate product detail grids.

### 4.7 Locations shell

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Header | Menu + wordmark; no cart/account | Condensed row | 72px: home, find a location, cities, Shop, Wholesale, About |
| Finder | Full-width disclosure above results | Inline search + filters | Toolbar with live result count |
| Results | Single-column outlet cards; map below list | 2-column cards | 3-column cards + optional side map |
| Outlet detail | Single column; sticky Directions only if configured | Two-column details/map | Document + map/context rail |
| Footer | Accordion | 2-column | Slim multi-column |
| Commerce state | None | None | None |

The Locations shell remains useful without a map provider or coordinates: the address and external-map fallback are always present.

## 5. Page-family layouts

### 5.1 Homepage (PG-PUB-01)

| Section | 320–399 | 400–639 | 640–1023 | 1024+ |
| --- | --- | --- | --- | --- |
| Hero | Text first, 4:5 image, stacked CTAs | Text, 4:5 image | Text 6 / image 6 | Text 5 / image 7, wide container |
| Fact strip | 1 per row or horizontal scroll with visible edges | 2×2 | 4-up | 4-up |
| Category rail | 2-up | 2-up | 3-up | 5-up |
| Featured products | 1-up (<400 only if text truncates), otherwise 2-up | 2-up | 3-up | 4-up |
| Editorial bands | Stacked, text then media | Stacked | Alternating 6/6 | Alternating 5/7 |
| Custom cake band | Stacked with single CTA | Stacked | 2 columns | 2 columns |
| Wholesale band | Stacked, no prices | Stacked | 2 columns | 2 columns |

The hero heading is constrained by content length in admin; at 320px a 48px display heading may wrap to four lines, and that is acceptable. It must not clip or force horizontal scroll.

### 5.2 Catalogue and search (PG-PUB-02/03/04)

| Region | 320–399 | 400–767 | 768–1023 | 1024–1279 | 1280+ |
| --- | --- | --- | --- | --- | --- |
| Intro | Stacked, h1 + 1 paragraph | Stacked | Stacked or 2 columns | 2 columns | 2 columns |
| Toolbar | Filters button + sort select | Filters + sort | Filters + sort + count | Rail + toolbar | Rail + toolbar |
| Filters | Bottom sheet | Bottom sheet | Bottom sheet | Sticky rail 240px | Sticky rail 240px |
| Grid | 1-up | 2-up | 3-up | 4-up | 4-up |
| Card text | Full name, price | Full | Full | Full | Full |
| Pagination | Prev/next + "Page x of y" | Prev/next + pages | Pages | Pages | Pages |

No filter state may be lost when the sheet closes, the viewport rotates or the user navigates back.

### 5.3 Product detail (PG-PUB-05)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Gallery | Full width, swipeable strip, counter | 7 cols, thumbs below | 7 cols, vertical thumbs |
| Purchase panel | Below gallery; price, options, quantity, CTA | 5 cols | 5 cols, sticky |
| Sticky action | Price + Add to cart, appears after purchase panel scrolls away | Optional | Not used |
| Details/accordion | Full width | Full width | 7 cols aligned with gallery |
| Related | 2-up rail | 3-up | 4-up |

The sticky mobile bar must not cover the variant selector, quantity field or footer links; it disappears when the purchase panel is on screen.

### 5.4 Cart (PG-B2C-01)

| Region | 320–1023 | 1024+ |
| --- | --- | --- |
| Lines | Stacked cards: image 88px, name, variant, price, quantity, remove | Table-like rows |
| Summary | Below lines, full width | Sticky rail 5 cols |
| Checkout action | Sticky bottom bar when the summary is off-screen | In summary |
| Empty | Centred, 1 CTA | Centred |

Line totals and warnings must remain visible without horizontal scroll.

### 5.5 Checkout (PG-B2C-02/03)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Stepper | "Step 2 of 3" + progress bar | Labelled horizontal | Labelled horizontal |
| Form | 1 column, 52px controls | 1 column, two columns only for short pairs | 7 cols |
| Date tiles | 2-up | 4-up | 7-up |
| Slots | Full-width rows | Full-width rows | Full-width rows in form column |
| Summary | Collapsible above form | Collapsible above form | Sticky 5 cols |
| Pay action | Sticky bar with total | Inline at review | Inline at review |

At 320px, a date tile must show weekday, day and month without truncation; if it cannot, the tile becomes a full-width row.

### 5.6 Confirmation and order detail (PG-B2C-04/07)

| Region | 320–1023 | 1024+ |
| --- | --- | --- |
| Status hero | Stacked icon, h1, reference, copy | 8 cols with help panel 4 |
| Order document | Stacked lines with labels | Table |
| Totals | Full width, aligned right | Document column |
| Payment / fulfilment | Two stacked panels | Two panels side by side within document |
| Actions | Full-width print/support | Inline |

### 5.7 Enquiry, contact and content (PG-PUB-06/09–13)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Enquiry form | 1 column | 1 column, 640 max | Form 7 + context 5 |
| Context panel | Below form | Below form | Sticky rail |
| Prose | 20px margins, 68ch | 32px margins | TOC 240 + prose 720 |
| TOC | Disclosure above prose | Disclosure | Sticky sidebar |
| Tables in prose | Stacked or scroll with affordance | Table | Table |

### 5.8 Account (conditional) (PG-B2C-05–09)

| Region | 320–1023 | 1024+ |
| --- | --- | --- |
| Overview | Stacked cards | 2-column record cards |
| Order list | Cards | Table |
| Profile | 1 column | Form 640 + help |
| Auth card | Full width, 20px margins | 440px centred |

### 5.9 B2B dashboard and catalogue (PG-B2B-04/06–10)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Dashboard | Stacked stats | 2-up stats | 4-up stats + rail |
| Catalogue | 2-up cards | 3-up | 3-up + filter rail |
| B2B pricing table | Stacked rows | Stacked rows | Table |
| Cart | Stacked lines | Stacked lines | Rows + summary rail |
| Reorder review | Full-screen dialog | Dialog | Dialog 720px |

### 5.10 B2B quotes (PG-B2B-11/12)

| Region | 320–1023 | 1024+ |
| --- | --- | --- |
| List/detail | List, then detail page/sheet | Master 5 / detail 7 |
| Quote document | Stacked lines | Table |
| Accept bar | Sticky bottom | Sticky within detail |
| Request form | Full-screen page | Page or 720px dialog |

### 5.11 Admin lists (PG-ADM-02/05/06/08/10/12/16/18)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Toolbar | Search + Filters button; from 320px, no filter row wider than the viewport | Search + filters | Inline filters |
| Table | Stacked record cards with 3–5 priority fields + disclosure | Compact table | Full table |
| Row actions | Visible primary + overflow, each ≥44px | Visible primary + overflow | Same |
| Pagination | Prev/next + count | Pages | Pages |

Priority fields per list are defined in `docs/17` and must not be dropped on mobile.

### 5.12 Admin detail, editor and settings (PG-ADM-03/04/07/09/11/13/14/15/17/19)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Header actions | Wrap; primary full width at 320 with no clipped label | Inline | Inline |
| Tabs | Scrollable with visible affordance or a labelled select | Scrollable | Full |
| Form sections | Single column from 320; 52px inputs | 1–2 columns for short fields | 2 columns where specified |
| Context/history rail | Below main content | Below | 4-col rail |
| Save bar | Fixed bottom from 320 with bottom scroll padding | Fixed bottom | Sticky bottom of content |
| Checklist | Accordion above save bar | Collapsible | Sticky rail |

The save bar must not cover the last field: editors need bottom scroll padding equal to bar height + 16px.

### 5.13 Locations home, directory and city (PG-LOC-01/02/04)

| Region | 320–399 | 400–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- | --- |
| Finder | Full-width field + disclosure filters | Full-width field + inline chips | Inline toolbar | Toolbar + result count |
| Result count | Above cards, live region | Above cards | Inline | Inline |
| Outlet cards | 1-up, stacked | 1-up, generous spacing | 2-up | 3-up; optional side map |
| Map | Below cards, text address first | Below cards | Side panel optional | Side panel optional |
| City intro | Single column | Single column | 2-column with outlet list | Editorial grid |
| Empty/error | Inline below finder | Inline | Centred panel | Centred panel |

Filters must not require horizontal scrolling. A map failure never removes the address card. City pages never render a grid of unapproved cities.

### 5.14 Outlet detail (PG-LOC-03)

| Region | 320–767 | 768–1023 | 1024+ |
| --- | --- | --- | --- |
| Header | Breadcrumb + h1 wrap; type badge below | Inline | Inline |
| Detail panels | Stacked: address, hours, contact, services, accessibility | 2-column panels | Document 8 cols + map/context 4 cols |
| Directions | Sticky bottom action only if configured | Inline in panel | Inline in panel |
| Map | Below detail; text address always visible | Below or side | Side panel |
| Related outlets | 1-up | 2-up | 3-up |

No sticky action may cover a contact link or the last detail row. Unconfigured fields are omitted or explicitly labelled not published at every width.

## 6. Component reflow rules

| Component | <640 | 640–1023 | 1024+ |
| --- | --- | --- | --- |
| CMP-01 header | 64px; menu + wordmark + cart | 64px; + search/account | 72px; full nav |
| CMP-02 desktop nav | Hidden | Hidden | Visible |
| CMP-03 mobile drawer | min(88vw, 360px) | Same | Not rendered |
| CMP-06 category card | 2-up | 3-up | 5-up on home |
| CMP-07 product card | 1-up <400, 2-up ≥400 | 2–3-up | 4-up |
| CMP-09 gallery | Thumbs below | Below | Vertical |
| CMP-14 filter rail | Bottom sheet | Bottom sheet | Sticky rail |
| CMP-17 pagination | Prev/next + page count | Pages | Pages |
| CMP-21 cart line | Stacked | Stacked | Row |
| CMP-22 summary | Collapsible | Collapsible | Sticky |
| CMP-25 stepper | Compact | Labelled | Labelled |
| CMP-26 date selector | 2-up | 4-up | 7-up |
| CMP-27 slot selector | Full rows | Full rows | Full rows |
| CMP-34 footer | Stacked/accordion | 2 columns | 4 columns |
| CMP-38 accordion | Full width | Full width | Full width |
| CMP-51 line table | Stacked labels | Table | Table |
| CMP-53 dialog | Full-screen sheet <480 | Centred | Centred |
| CMP-73b pricing table | Stacked | Stacked | Table |
| CMP-85 admin sidebar | Drawer from 320 | Drawer until 1024 | Rail 1024–1279, expanded ≥1280 |
| CMP-91 admin table | Cards | Compact | Full |
| CMP-100 tabs | Scroll | Scroll | Full |
| CMP-110 payment table | Cards | Compact | Full |
| CMP-118 quote builder | Stacked line cards | Stacked | Table + totals |
| CMP-126 slot calendar | List | List | Calendar + list |
| CMP-131 location finder | Disclosure + full-width field | Inline field + chips | Toolbar with live count |
| CMP-132 outlet card | 1-up | 2-up ≥768 | 3-up |
| CMP-133 outlet detail | Stacked panels, sticky Directions | 2-column panels | Document + map rail |
| CMP-134 map/directions | Text fallback below detail | Side or below | Side panel |
| CMP-135 admin location editor | Single column, sticky checklist | 1–2 columns | Sections + audit rail |

## 7. Forms

1. Single column below 768. Two columns only for short, related pairs (city/PIN, start/end time, first/last name if used) at ≥768.
2. Labels above controls at every width. No placeholder-only labels, no floating labels.
3. Control heights: 48px default, 52px checkout/enquiry. Text inputs ≥16px to prevent iOS zoom.
4. Field errors appear below the field and in a summary at the top after submit. The summary receives focus.
5. Long forms are grouped by fieldsets with visible legends; on mobile, groups stack without sticky headers that consume the viewport.
6. `inputMode` and `autocomplete` are set per field; date fields use native controls where possible.
7. Help text and counters wrap; counters are not positioned where they can overlap the text.
8. The submit button is full width below 640 and at least 48px high.
9. Upload drop zones are optional; a real file button is always present and keyboard-operable.
10. A sticky save/submit bar must not cover the focused field when the virtual keyboard opens.

## 8. Tables and dense data

### 8.1 Customer-facing tables

- Order, quote and summary tables become stacked definition rows below 768 with explicit labels.
- Totals remain right-aligned or labelled; they are never truncated.
- A quote/order line exposes description, quantity, unit price and line total at every width.

### 8.2 Admin tables

- ≥1024: real table, sticky header within the scroll container, caption, scoped headers, `aria-sort`.
- 768–1023: compact table with priority columns and a disclosure for secondary fields.
- 320–767: stacked record cards. Each card keeps reference, status, amount/date and the primary action.
- Horizontal scroll is permitted only when the data is genuinely two-dimensional (for example a matrix of dates × variants) and cannot be reflowed into labels. It needs a visible text label, a focusable scroll container, a sticky identifier column and a keyboard-scrollable region. The primary action must never require horizontal scroll.
- Bulk selection is not offered in P0 unless a bulk action exists; selection controls must remain 44px.

## 9. Dialogs, drawers and sheets

| Surface | <480 | 480–639 | ≥640 |
| --- | --- | --- | --- |
| Confirmation dialog | Full-screen sheet, safe-area padding | Centred 400px | Centred 400–560px |
| Filter sheet | Full-height bottom sheet | Bottom sheet | Not used |
| Navigation drawer | 88vw, left | 360px | Not used |
| Admin detail drawer | Full-screen | 560px right | 560px right |
| Lightbox | Full-screen | Full-screen | Full-screen with controls |
| Quote request | Full-screen page | Page | Page/dialog |

Rules: one overlay at a time; no nested dialogs; Escape closes unless a destructive action is mid-flight; focus trapped and restored; body scroll locked; drag-to-dismiss optional and never the only close method; the page beneath is inert.

## 10. Media and typography reflow

### 10.1 Images

| Context | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| Hero | 4:5 art direction | 4:5 or 3:2 | 16:9 or 3:2 per approved art |
| Category card | 3:2 | 3:2 | 3:2 |
| Product card | 4:5 | 4:5 | 4:5 |
| PDP gallery | 4:5 | 4:5 | 4:5 |
| Editorial | 3:2 or 4:5 | 3:2 | 3:2 |
| Admin thumbnail | 56×56 | 56×56 | 64×64 |

- Always set width/height or aspect-ratio to prevent CLS.
- `sizes` matches the rendered grid at each breakpoint; do not ship a 1600px image into a 320px card.
- Art direction is allowed only when the crop changes meaning (hero). Otherwise use one crop with `object-position`.
- Placeholders use a branded solid/blur, never a stock photo.
- Images that fail to load show a labelled fallback tile.

### 10.2 Type and spacing

- The type scale is fixed in `docs/16`; it does not shrink below the mobile endpoint.
- At 320px, `display-xl` may wrap to 4 lines; line-height stays 0.95 and the container must not clip descenders.
- Long unbroken strings (references, emails, URLs) use `overflow-wrap: anywhere` inside bounded containers.
- Section spacing compresses at mobile but never inverts (desktop must not be tighter than mobile for the same section).
- Prose line length is capped at 68–72ch; headings use `text-wrap: balance` where supported, with normal wrapping as fallback.

## 11. State layouts

| State | Mobile | Desktop |
| --- | --- | --- |
| Loading | Skeletons matching the stacked layout; no spinner-only page | Skeletons matching columns |
| Empty | Centred, 1 action, full width | Centred, max 420px |
| Error | Inline panel + Retry; sticky actions hidden | Panel in the content region |
| Partial | Per-section status; no global success | Same |
| Offline | Persistent top banner; forms disabled with reason | Same |
| Stale | Banner above the affected region | Same |

No state may introduce horizontal scroll or shift the primary action off-screen.

## 12. Viewport, browser and input support

| Item | Requirement |
| --- | --- |
| Minimum width | 320 CSS px |
| Zoom | 200% without loss of content or function |
| Orientation | Portrait and landscape; no state loss |
| Browsers | Current Chrome, Safari, Firefox, Edge; iOS Safari and Android Chrome |
| CSS | Modern evergreen features; provide fallbacks for `dvh`, `:has`, container queries if used |
| Fonts | `next/font`, swap; no layout shift from late font swap |
| Reduced motion | `prefers-reduced-motion` honoured globally |
| Forced colours | Focus, borders and status text remain visible |
| Virtual keyboard | Sticky bars do not cover the focused field; viewport resizes without overlap |
| Print | Order/quote/policy print layouts defined; actions hidden |

## 13. Verification matrix

Every build phase must verify at 320, 390, 430, 768, 1024, 1280, 1366 and 1440 for the routes in scope.

| Page family | 320 | 390 | 430 | 768 | 1024 | 1280 | 1440 | Zoom 200% |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Catalogue/search | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Product detail | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Cart | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Checkout | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Confirmation/order | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Enquiry/content | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Account (if enabled) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| B2B catalogue/cart | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| B2B quotes | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Admin sign-in | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Admin list | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Admin editor/detail | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Corporate editorial/policy | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Locations home/directory/city | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Locations outlet detail | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Admin is confirmed as usable from 320px. Verification must cover every P0 admin task at 320px: navigation drawer open/close, single-column forms, record-card lists, labelled 2D-table scrolling, visible focus, 44px actions and sticky action bars that do not cover the last field.

Checks per route:

- no horizontal scroll at any tested width;
- primary action visible and reachable;
- no overlap with sticky bars, safe areas or the virtual keyboard;
- every table has a usable stacked or compact form;
- every dialog is dismissible and focus returns;
- text is not truncated in a way that hides price, date, status or reference;
- images have correct `sizes` and no CLS;
- loading, empty, error and stale states reflow correctly.

## 14. Anti-patterns

1. Hiding a required action on mobile behind hover or a long-press.
2. Horizontal scroll for product grids, checkout, order totals or filters.
3. A desktop table squeezed into 320px by shrinking text below 14px.
4. Fixed-height hero or card that clips longer approved copy.
5. Sticky header + sticky filter + sticky action bar consuming most of a phone viewport.
6. A modal inside a modal; a drawer that opens a second drawer.
7. Reordering DOM content visually so screen-reader and keyboard order diverge.
8. Breaking form state on orientation change or keyboard open.
9. Using viewport width to decide data or permissions; permissions are server-side at every width.
10. Assuming a phone is touch-only or a desktop is mouse-only.
11. Making outlet information available only through a map; the address must remain readable when maps are blocked.

## 15. Scoped refinements and open decisions

| Refinement | Detail |
| --- | --- |
| Header height | 72px ≥1024, 64px below; refines the single 72px statement in `docs/16` |
| Product grid at 360–399 | 1-up until 400px, then 2-up; prevents truncation and 44px target collisions |
| Admin at 320 | **CONFIRMED supported width**: collapsible nav, single-column forms, record cards, labelled 2D scrolling only |
| Account routes | Conditional on the optional account feature; guest checkout and verified guest access always remain available |
| Hindi/Devanagari | Not designed; the current scale assumes Latin and must not be treated as bilingual-ready |
| Admin mobile operation | **CONFIRMED requirement**; all P0 admin tasks must be completable at 320px |
| Print collateral | Only order, quote and policy print are specified; marketing collateral is out of scope |
| Locations map fallback | Text address is mandatory at every width; interactive map is optional and consent/provider dependent |

## 16. Related documents

- [04 — UI/UX design specification](04-ui-ux-design-specification.md)
- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
