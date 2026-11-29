# 23 — UI/UX Acceptance Criteria

> Status: Phase 02.1 specification extended by the UDE amendment. These criteria extend the product acceptance catalogue in `docs/11` with design, responsive, accessibility and state requirements. They are not evidence of implementation. Every baseline P0, AC and T ID is preserved exactly; no requirement has been renumbered. Phase 02.1 added `SC-01`–`SC-08`; the UDE amendment adds `SC-09`–`SC-15`, Locations `P0/AC/T-LOC-01–04`, `PG-LOC-01–04`, `PG-ADM-18–19`, `CMP-131–135` and `IX-36–39`.

## 1. How to use this document

A P0 requirement is design-accepted only when:

1. its product acceptance criterion (`AC-*`) passes;
2. its primary test case (`T-*`) passes;
3. every UI/UX criterion in §3 for that row passes;
4. the page-level definition of done in §4 passes;
5. the cross-cutting checks in §5 pass;
6. no contradiction in §7 is unresolved in a way that affects the screen.

Design acceptance is a review gate, not a substitute for functional, security, payment or accessibility testing.

## 2. Coverage summary

| Group | P0 IDs | Count | Page specs |
| --- | --- | --- | --- |
| Public storefront | P0-SF-01 … P0-SF-12 | 12 | PG-PUB-01–13 |
| B2C | P0-B2C-01 … P0-B2C-10 | 10 | PG-B2C-01–10 + public discovery pages |
| B2B | P0-B2B-01 … P0-B2B-12 | 12 | PG-B2B-01–13 |
| Admin | P0-ADM-01 … P0-ADM-15 | 15 | PG-ADM-01–17 |
| Locations (founder-approved) | P0-LOC-01 … P0-LOC-04 | 4 | PG-LOC-01–04, PG-ADM-18–19 |
| **Baseline total** | | **49** | **53 page/state specs** |
| **Post-amendment total** | | **53** | **59 page/state specs** |

All 49 baseline primary AC/T IDs and the 4 proposed `AC-LOC`/`T-LOC` IDs from `docs/11` are referenced below. Cross-cutting suites `T-X-01…T-X-10`, supporting checks `SC-01`–`SC-15` and interactions `IX-01`–`IX-39` are referenced. All 56 baseline canonical routes and, after approval, all 62 host-qualified routes are covered by `docs/17` §10.

## 3. P0 acceptance map

### 3.1 Public storefront

| P0 | Page(s) | Components | Interaction | Responsive | Accessibility | UX acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| **P0-SF-01** | PG-PUB-01 | CMP-01, 06, 07, 31–35 | IX-01 | Hero reflows 320→1440; categories 2/3/5-up; no horizontal scroll | One h1; landmarks; CTA names; hero contrast; no motion-only content | Every section is data-driven or omitted; provisional tagline is marked until approved; Shop, Wholesale and custom-cake CTAs are distinct; no fake product, review, price or urgency. **AC-SF-01 / T-SF-01** |
| **P0-SF-02** | PG-PUB-02 | CMP-08, 14–17, 36, 90 | IX-04 | 1/2/3/4-up grid; filter sheet below 1024 | List semantics; labelled sort/filters; focus after filtering | Only published, B2C-visible products appear; filter/sort/page state is in the URL; empty, loading and error states are reachable; pagination has real links. **AC-SF-02 / T-SF-02** |
| **P0-SF-03** | PG-PUB-03 | CMP-06, 08, 14–18, 36 | IX-04 | Intro stacks; grid 2/3/4; no clipped breadcrumbs | Breadcrumb semantics; h1; category image alt | Visible category renders intro and eligible products; hidden/missing category returns not-found without leaking products; empty filter state preserves context. **AC-SF-03 / T-SF-03** |
| **P0-SF-04** | PG-PUB-05 | CMP-09–13, 19, 20 | IX-05, IX-06 | Gallery then purchase panel; sticky bar appears only after purchase panel; 44px targets | Gallery buttons labelled; variant radio group; price/availability announced; sticky bar does not obscure focus | Gallery, description, eggless fact, valid variants, server price and availability render correctly; unavailable/quote-only products never show add-to-cart; invalid variant is rejected without a stale price. **AC-SF-04 / T-SF-04** |
| **P0-SF-05** | PG-PUB-04 | CMP-04, 08, 36, 37 | IX-03 | Full-screen search overlay below 768; results grid reflows | Labelled search; focused h1; result count announced; escape clears then closes | Search returns only eligible published products; no-result and rate-limit states are usable; draft/B2B-only data never leaks; suggestions are real categories only. **AC-SF-05 / T-SF-05** |
| **P0-SF-06** | PG-PUB-09, PG-PUB-10 | CMP-32, 54, 55, 58, 59 | IX-01 | Editorial stacks; prose 68ch; TOC disclosure | Headings, alt text, blockquote/cite, readable measure | About and Our Kitchen render approved copy and licensed assets only; unpublished facts are omitted, not softened; no stock kitchen or invented heritage. **AC-SF-06 / T-SF-06** |
| **P0-SF-07** | PG-PUB-11 | CMP-56, 60, 65 | IX-15 (form pattern) | 640px form, single column; 52px controls | Labels, error summary, success announcement, accessible bot protection | Approved channels only; form is labelled and rate-limited; no message is reported sent without server acceptance; failure preserves input. **AC-SF-07 / T-SF-07** |
| **P0-SF-08** | PG-PUB-12 | CMP-38, 57, 58 | IX-01 | Accordion full width; 44px headers | Button headers, `aria-expanded`, no hidden policy copy | Only approved questions and answers render; accordion is keyboard-operable; no unverified claim is introduced by FAQ copy. **AC-SF-08 / T-SF-08** |
| **P0-SF-09** | PG-PUB-13 | CMP-58, 59, 60 | IX-01 | 720px prose; TOC disclosure below 1024 | Semantic headings, table headers, `<time>`, visible provisional status | Each policy is either approved or shows "being finalised" with contact and `noindex`; no placeholder legal text is presented as final; effective date is real or "not recorded". **AC-SF-09 / T-SF-09** |
| **P0-SF-10** | All public pages | CMP-01, 02, 03, 05 | IX-01, IX-02 | Desktop nav ≥1024; drawer below; 64/72px header; safe areas | Skip link; labelled navs; `aria-expanded`; `aria-current`; focus return | Shop, Wholesale, Custom Cakes, About, Search, Account and Cart are reachable at every width; no dead links; current page is marked; mobile drawer closes on navigation. **AC-SF-10 / T-SF-10** |
| **P0-SF-11** | PG-PUB-01, PG-ADM-13 | CMP-121–124 | IX-30 | Sections reflow; preview at 320 and desktop | Reference errors explained; alt required; reorder announced | Featured content/products and hero are admin-managed; no hardcoded catalogue or promotion; hidden category/product references block publish; inactive sections do not render publicly. **AC-SF-11 / T-SF-11** |
| **P0-SF-12** | All public pages | Metadata in route output | IX-01 | Not width-dependent; titles wrap in browser UI | Unique titles; alt text; language `en-IN` | Canonicals, metadata, sitemap and robots follow `docs/10`; private/transactional routes are `noindex`; unpublished policy pages are `noindex`; no keyword-stuffed alt text. **AC-SF-12 / T-SF-12** |

### 3.2 B2C

| P0 | Page(s) | Components | Interaction | Responsive | Accessibility | UX acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| **P0-B2C-01** | PG-PUB-02, PG-PUB-03, PG-B2C-01 | CMP-06–08, 21, 22 | IX-04, IX-06, IX-07 | 1/2/3/4-up; cart stacks; no overflow | List semantics; labelled quantity; focus preserved on remove | Categories and products are browsable from public entry points; only published, channel-eligible items appear; cart reflects the selected product/variant. **AC-B2C-01 / T-B2C-01** |
| **P0-B2C-02** | PG-PUB-02–04 | CMP-04, 14–17 | IX-03, IX-04 | Filter sheet; sort full-width on mobile | Labelled fieldsets; applied-count announced; focus return | Search and filters use real attributes only; state is shareable via URL; clearing filters is explicit; empty results explain the active constraints. **AC-B2C-02 / T-B2C-02** |
| **P0-B2C-03** | PG-PUB-05, PG-B2C-01 | CMP-11–13, 20, 21 | IX-05, IX-06, IX-07 | Purchase panel stacks; sticky bar; 44px targets | Radio group; quantity label includes product; variant price announced | A valid variant and quantity are required before add; add/update/remove reconcile with the server; unavailable and price-changed lines are explicit; no client-computed total is treated as final. **AC-B2C-03 / T-B2C-03** |
| **P0-B2C-04** | PG-B2C-02 | CMP-23, 24, 29, 62, 71 | IX-08, IX-09 | Single column; two columns only for short pairs ≥768; 52px controls | Fieldsets, autocomplete, error summary, serviceability announcement | Checkout collects only approved fields; guest checkout is allowed and an account is optional; serviceability is checked server-side; failure preserves all values; no invented fee or field. **AC-B2C-04 / T-B2C-04** |
| **P0-B2C-05** | PG-B2C-01–03 | CMP-12, 22, 28 | IX-07, IX-12 | Summary collapses on mobile; sticky on desktop; totals never clipped | Totals as a definition list; changes announced politely | Every price and total shown is server-authoritative; client arithmetic is a display hint only; price changes require acknowledgement; delivery/tax rows appear only when configured. **AC-B2C-05 / T-B2C-05** |
| **P0-B2C-06** | PG-B2C-02, PG-B2C-04 | CMP-30, 61 | IX-12, IX-13 | Full-width pay action; provider handoff remains usable | Amount/provider in text; pending `aria-busy`; failure alert with recovery | Razorpay attempt is created server-side and idempotently; redirect alone never marks paid; `authorized` is distinct from `paid`; verified webhook/status is required; a failed retry cannot overwrite an earlier successful attempt; card data is never collected in BAKINFY UI. **AC-B2C-06 / T-B2C-06, SC-04** |
| **P0-B2C-07** | PG-B2C-04 | CMP-46, 48, 63, 64, 65 | IX-13, IX-14 | Document stacks; totals aligned; print works | Status heading focused; separate order/payment/fulfilment labels; reference copy | Confirmation uses an opaque reference; order, payment and fulfilment are shown separately; no celebration before verified payment; pending/failed states explain next steps; print preserves status and totals. **AC-B2C-07 / T-B2C-07, SC-05** |
| **P0-B2C-08** | PG-B2C-04, PG-B2C-07 | CMP-46, 63, 64 | IX-14, IX-17, IX-33 | Document stacks; access-denied state reflows | Generic denial; no private data in title/URL; focus to h1 | Order detail is accessible only to an owner session or a guest with a secure token plus verified contact channel; order number/reference alone is denied; denial does not reveal existence; internal notes are never exposed. **AC-B2C-08 / T-B2C-08, SC-02** |
| **P0-B2C-09** | PG-B2C-05–10 | CMP-66–68, 70 | IX-17, IX-35 | Sidebar ≥1024; tabs/list below; order cards; quote document reflows | Labelled account nav; `aria-current`; table/card semantics | Accounts are optional; guest checkout and verified guest access remain available; account routes are absent only if the optional account feature is not enabled; order and quote history is owner-scoped. **AC-B2C-09 / T-B2C-09, SC-01** |
| **P0-B2C-10** | PG-B2C-03, PG-PUB-05 | CMP-19, 26, 27, 60 | IX-09, IX-10, IX-11 | Date tiles 2/4/7-up; slots full rows; no substitution | Radio groups; disabled reasons; expiry announced | Only admin-configured valid dates/slots are shown; selection is revalidated before payment; an invalid slot is cleared with an explanation; advanced capacity is not implied. **AC-B2C-10 / T-B2C-10** |

### 3.3 B2B

| P0 | Page(s) | Components | Interaction | Responsive | Accessibility | UX acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| **P0-B2B-01** | PG-B2B-01 | CMP-32, 35, 40, 73, 74, 80 | IX-01, IX-18 | Editorial stacks; audience grid 2/3-up | Headings, list semantics, CTA names | Public wholesale page explains the trade offer without consumer prices, invented MOQ, fake logos or approval promises; Apply and Contact paths are clear. **AC-B2B-01 / T-B2B-01** |
| **P0-B2B-02** | PG-B2B-02 | CMP-25, 62, 71, 75 | IX-18 | Single column; stepper compact on mobile; 52px controls | Fieldsets, error summary, consent not pre-ticked | Application captures approved fields only; GSTIN/documents are not required by default; submit is idempotent; duplicate application is explained; failure preserves input. **AC-B2B-02 / T-B2B-02** |
| **P0-B2B-03** | PG-B2B-03, PG-ADM-08, PG-ADM-09 | CMP-46, 69, 76, 113, 114 | IX-19, IX-28 | Timeline vertical; cards stack; no horizontal scroll | Timeline as list; status text; requested-info fields labelled | Status uses exact domain states; `needs_information` shows the requested details and reason; applicant response returns to `under_review`; internal notes/reviewer identity never leak. **AC-B2B-03 / T-B2B-03** |
| **P0-B2B-04** | PG-B2B-04 | CMP-14, 77, 78, 90 | IX-20 | 2/3-up grid; filter sheet; B2B price wraps | Business context available to AT; MOQ/price source as text | Only approved businesses access the catalogue; only B2B-visible products appear; no B2C price fallback; unauthorised access shows a safe gate, not data. **AC-B2B-04 / T-B2B-04** |
| **P0-B2B-05** | PG-B2B-04, PG-B2B-05 | CMP-78 | IX-20 | Price wraps without truncation | Amount read normally; source label text | Fixed wholesale price is shown exactly as configured; no invented price, discount or "best price"; missing price disables add with a reason. **AC-B2B-05 / T-B2B-05** |
| **P0-B2B-06** | PG-B2B-04–06 | CMP-73b | IX-20 | Tiers stack below 768; applied price never clipped | Table caption/scoped headers; applied state text | Quantity tiers come from the server; overlapping ranges are rejected in admin; the client never computes the applied tier; no tier boundary is invented. **AC-B2B-06 / T-B2B-06** |
| **P0-B2B-07** | PG-B2B-04–06, PG-ADM-09 | CMP-73b, 115 | IX-20, IX-26 | Override editor stacked; pricing table reflows | Overlap errors associated; notice text | Confirmed precedence is active override > applicable tier > base wholesale; only one source applies and sources do not stack. Business/variant/validity/quantity/channel are validated server-side; inapplicable overrides fall through; no best-price claim. **AC-B2B-07 / T-B2B-07, SC-03** |
| **P0-B2B-08** | PG-B2B-05, PG-B2B-06 | CMP-13, 79 | IX-20 | Quantity 44px targets; helper wraps | MOQ/step associated with input; violation announced | MOQ and step are shown only when configured; invalid quantity is blocked with the next valid quantity; quantity is never silently rounded; server revalidates. **AC-B2B-08 / T-B2B-08** |
| **P0-B2B-09** | PG-B2B-06, PG-B2B-07 | CMP-21b, 22, 30 | IX-20 | Lines stack; summary sticky ≥1024 | Labelled quantity; totals announced; status text | Bulk cart revalidates price, MOQ, eligibility and availability server-side; invalid lines block checkout with a reason; payment and fulfilment remain separate. **AC-B2B-09 / T-B2B-09** |
| **P0-B2B-10** | PG-PUB-06–08, PG-B2C-10, PG-B2B-11/12, PG-ADM-10/11 | CMP-41–52, 82, 83, 116–119 | IX-15, IX-16, IX-21, IX-22, IX-29, IX-35 | Quote list→detail; document reflows from 320; sticky accept bar | Document headings/table caption; dialogs; status focus | Enquiry → quote → accept/decline works through the canonical routes; guest acceptance requires recipient verification, account acceptance requires authorisation, B2B acceptance requires approved membership; confirmed quote states and terminals are enforced; acceptance is not payment; conversion preserves quoted terms idempotently. **AC-B2B-10 / T-B2B-10, SC-06** |
| **P0-B2B-11** | PG-B2B-09, PG-B2B-10 | CMP-81 | IX-23 | Full-screen review dialog <640; table→cards | Changes as text; confirm names consequence | Repeat order revalidates current price, MOQ and availability; it never places an order directly; skipped lines are listed; no historical price is silently reused. **AC-B2B-11 / T-B2B-11** |
| **P0-B2B-12** | PG-B2B-08–10, PG-B2B-13 | CMP-46, 64, 67, 68, 84 | IX-17, IX-23, IX-33 | Stats 2/4-up; orders table→cards; profile single column | Landmarks; status text; table/card semantics | Dashboard shows orders, quotes and profile for the approved business; restricted businesses lose protected links with an explanation; exact statuses and empty/error states are present. **AC-B2B-12 / T-B2B-12** |

### 3.4 Admin

| P0 | Page(s) | Components | Interaction | Responsive | Accessibility | UX acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| **P0-ADM-01** | `/login` (PG-ADM-17) | CMP-70–72 | IX-24 | 440px card ≥480; full width from 320 | Error summary; no credential echo; focus management | `/login` is the separate staff sign-in with no public admin registration; invalid credentials are generic; rate limit and locked states are explained; return paths are validated; no open redirect. **AC-ADM-01 / T-ADM-01, SC-01** |
| **P0-ADM-02** | All admin pages | CMP-85, 86 | IX-24, IX-33 | Shell reflows; permission states at every width | 403 h1 focused; no permission matrix leak | Every admin operation is checked server-side; the UI reflects permissions but never substitutes for them; unauthorised routes show a safe 403 with the shell preserved. **AC-ADM-02 / T-ADM-02** |
| **P0-ADM-03** | PG-ADM-02, PG-ADM-03, PG-ADM-04 | CMP-91, 95, 97–99 | IX-25 | Tabs scroll; form single column; save bar fixed | Tabs pattern; checklist text; first error focused | Product create/edit/publish/archive works with draft, published and archived states; publish is blocked by the checklist; archive/restore is explicit; slug conflicts are explained; every change is audited. **AC-ADM-03 / T-ADM-03** |
| **P0-ADM-04** | PG-ADM-05, PG-ADM-13 | CMP-105–109, 123 | IX-25, IX-30 | List/drawer; full-screen drawer <768; reorder buttons | Move buttons announce position; drawer focus trap | Category CRUD, visibility, order and featured selection work; hidden categories are not selectable as featured; reorder is keyboard-operable; public navigation reflects changes after cache invalidation. **AC-ADM-04 / T-ADM-04** |
| **P0-ADM-05** | PG-ADM-04 | CMP-102 | IX-25 | Variant cards stack <1024; no horizontal scroll | Labelled inputs per row; add/remove names | Variants can be added, edited, activated and ordered; at least one active variant is required where applicable; duplicate labels are rejected; price fields parse INR correctly. **AC-ADM-05 / T-ADM-05** |
| **P0-ADM-06** | PG-ADM-04, PG-ADM-09 | CMP-73b, 115 | IX-26 | Pricing table stacks; override editor full-screen from 320 | Caption/headers; overlap errors; currency context | B2C and B2B prices, tiers and overrides are editable with validation and audit; overlapping/ambiguous configurations are rejected; confirmed precedence is applied with no stacking; no negative/zero price unless explicitly allowed. **AC-ADM-06 / T-ADM-06, SC-03** |
| **P0-ADM-07** | PG-ADM-04, PG-ADM-13 | CMP-101 | IX-25, IX-30 | Media 2-up mobile, 4-up desktop; upload keyboard-operable | Alt field required; progress announced; move buttons | Media upload, ordering, alt text and removal work; signed uploads validate type/size; publishing requires alt text for informative images; removal is confirmed when published; no unlicensed asset is accepted. **AC-ADM-07 / T-ADM-07** |
| **P0-ADM-08** | PG-ADM-04 | CMP-103, 109 | IX-25 | Matrix stacks; labels remain visible | Grouped controls; blocked reason text | B2C and B2B visibility are independent; enabling B2B without a valid price is blocked or warned per publish rules; changes are audited; no channel leak. **AC-ADM-08 / T-ADM-08** |
| **P0-ADM-09** | PG-ADM-04, PG-ADM-05 | CMP-104 | IX-25 | Control stacks; 44px targets | Labelled select; consequence text | Availability controls follow the approved model only; no fake stock count or reservation; unavailable products lose add-to-cart and show a customer note; changes are audited. **AC-ADM-09 / T-ADM-09** |
| **P0-ADM-10** | PG-ADM-06, PG-ADM-07 | CMP-63, 64, 91, 106, 110 | IX-27 | Table→cards <1024; document stacks; usable at 320 | Table caption; status text; row action names | B2C order list and detail show exact references and separate order/payment/fulfilment states; payment is provider-verified, not manual; totals are snapshots; no edit of placed order lines; customer PII is minimised. **AC-ADM-10 / T-ADM-10** |
| **P0-ADM-11** | PG-ADM-06, PG-ADM-07 | CMP-63, 64, 91, 106 | IX-27 | Same; business context visible | Business name available to AT; status text | B2B orders are scoped and identifiable by business; the same order detail rules apply; no B2C-only assumptions; list filters preserve business context. **AC-ADM-11 / T-ADM-11** |
| **P0-ADM-12** | PG-ADM-07, PG-ADM-16 | CMP-46, 64, 112 | IX-27 | Dialog full-screen <480; timeline vertical; usable at 320 | Alertdialog; reason field; focus to new status | Confirmed order, payment and fulfilment state sets and transitions are enforced; delivery `ready→out_for_delivery→delivered` and pickup `ready→picked_up`; terminals cannot reopen; payment status is provider-verified and read-only; no "mark as paid"; histories remain separate. **AC-ADM-12 / T-ADM-12, SC-05** |
| **P0-ADM-13** | PG-ADM-08, PG-ADM-09 | CMP-91, 113, 114 | IX-28 | List→cards; decision panel stacks | Status text; dialog labels; reason required | Business applications can be reviewed, approved, rejected or queried with exact statuses; rejection/suspension requires a reason; no bulk decision; access changes follow the approved rule. **AC-ADM-13 / T-ADM-13** |
| **P0-ADM-14** | PG-ADM-10, PG-ADM-11 | CMP-50, 51, 82, 116–119 | IX-29 | Queue→detail; builder line cards; sticky send at 320 | Table caption; totals announced; preview labelled | B2C and B2B quotes use the confirmed state machine; quotes are sendable only with lines, terms and future validity; secure links are revocable; only `accepted` quotes convert without re-pricing; conversion is idempotent; terminals cannot reopen; custom cakes never become direct-purchase products. **AC-ADM-14 / T-ADM-14, SC-06** |
| **P0-ADM-15** | PG-ADM-13 | CMP-121–124 | IX-30 | Editor single column; preview; media 2/4-up | Labelled blocks; alt required; publish result announced | Hero/banner, featured sections, featured categories, category ordering and editable pages are manageable without code; publishing is confirmed, audited and blocked by invalid references or missing alt; no raw HTML or unapproved claim. **AC-ADM-15 / T-ADM-15** |

### 3.5 Supporting pages without a dedicated P0 ID

These pages are required to operate the P0 experience but do not have their own P0-ADM ID in `docs/01`. They are mapped to the P0 they support and recorded in X-01; this is traceability, not renumbering.

| Page | Supports | UX acceptance |
| --- | --- | --- |
| PG-ADM-01 — Admin dashboard | P0-ADM-02, all admin modules | Shows only real counts/queues from permitted modules; empty modules are absent or explained; no fabricated metric. |
| PG-ADM-12 — Customers | P0-ADM-10, P0-ADM-11, P0-ADM-13 | Minimised PII; search/lookup is permissioned and audited; no order or payment mutation from this page. |
| PG-ADM-14 — Delivery configuration | P0-B2C-10 and approved admin scope in `docs/00`/`AGENTS.md` | Only configured zones/slots render in checkout; no default fee/cutoff/slot; changes audited; no capacity claim without an approved model. |
| PG-ADM-15 — Settings | P0-ADM-02 and operational dependencies | Read-only timezone/currency until approved; secrets never rendered; invalid settings block save with a reason. |
| PG-ADM-16 — Audit log | P0-ADM-12 and sensitive admin actions | Immutable, filterable, permissioned; before/after is text; no payment data or secrets. |
| PG-PUB-07 — Enquiry confirmation | P0-B2B-10 | Reference and submitted summary; no invented timeline; secure quote link when issued. |
| PG-PUB-08 — Secure quote response | P0-B2B-10 | `/quotes/[secureToken]`; recipient verification before details/actions; revocable token; noindex; non-enumerating denial. |
| PG-B2C-10 — Account quote detail | P0-B2B-10 (supporting) | `/account/quotes/[quoteId]`; customer authorisation required; `quoteId` is not a credential; acceptance is not payment. |
| PG-B2B-12 — B2B quote detail | P0-B2B-10 | `/business/quotes/[quoteId]`; approved membership and tenant scope required server-side. |
| PG-B2C-09 — Profile | P0-B2C-09 (supporting) | Present only when accounts are enabled; minimum fields; save/error states; no marketing consent pre-ticked. |

### 3.6 Locations (founder-approved)

| P0 | Page(s) | Components | Interaction | Responsive | Accessibility | UX acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| **P0-LOC-01** | PG-LOC-01 | CMP-131, 132, 134, 31/32 | IX-36 | Finder full-width; featured/outlet cards 1→3-up; no map-only content | One h1; labelled finder; card heading links; text map fallback | Separate Locations host shows only approved brand content and published-outlet entry points; no cart, account, checkout, Admin or price state; no delivery/pickup claim. **AC-LOC-01 / T-LOC-01, SC-09, SC-10** |
| **P0-LOC-02** | PG-LOC-02 | CMP-131–134 | IX-36 | Text lookup full-width; 1/2/3-up cards; optional static map below/side | Labelled text input; live result count; no advanced filter reliance | Directory lists only published outlets with basic city/area text lookup, classification, city and address; result count, empty/error and query state are correct; no faceted filters, radius search or map browsing in P0. **AC-LOC-02 / T-LOC-02, SC-11** |
| **P0-LOC-03** | PG-LOC-03 | CMP-132–134 | IX-37 | Stacked panels; sticky Directions only if configured; text address always visible | Definition lists, labelled external links, dialog focus, no colour-only status | Outlet detail shows verified `outlet_type` classification, address, approved contact, published hours, configured services and verified accessibility; unconfigured fields omitted/not published; safe not-found; no invented facility or fulfilment promise. **AC-LOC-03 / T-LOC-03** |
| **P0-LOC-04** | PG-LOC-04, PG-ADM-18, PG-ADM-19 | CMP-131, 132, 135, 107, 130 | IX-38, IX-39 | City cards 1→3-up; admin editor single column from 320 with sticky checklist | Text publish checklist with reasons; aria-live propagation; audit drawer focus | City pages exist only for approved cities with published outlets; Admin create/edit/preview/publish/archive is audited, permissioned and propagates to Locations without affecting other app caches. **AC-LOC-04 / T-LOC-04, SC-15** |

## 4. Page-level definition of done

Every page or page state in `docs/17` must pass all of the following before design acceptance.

### 4.1 Structure and content

- [ ] Purpose, target user and primary action match the page spec.
- [ ] Exactly one h1; heading order is sequential.
- [ ] The content hierarchy matches the specified first, second and third priorities.
- [ ] Every commercial value comes from configuration or the server; none is hardcoded.
- [ ] Every factual claim is approved per `docs/22` §11.
- [ ] No placeholder copy, stock photo, fake review, fake urgency or invented policy is visible.
- [ ] Order, payment and fulfilment statuses are separate wherever they appear.
- [ ] Missing optional data shows a labelled absence, not a blank or a guess.

### 4.2 States

- [ ] Default, loading, empty, error, disabled, pending and success states exist where applicable.
- [ ] Error states say what happened, what was preserved and what to do next.
- [ ] Retry is present where retry is safe; duplicate submission is blocked.
- [ ] Permission-denied and not-found states do not leak record existence.
- [ ] Stale/expired states are explicit and offer a safe next action.
- [ ] No success is shown before server confirmation.

### 4.3 Responsive

- [ ] 320, 390, 430, 768, 1024, 1280, 1366 and 1440 checked.
- [ ] No horizontal scroll; primary action visible and reachable. Only a genuinely 2D admin table may scroll horizontally, with a visible label and keyboard access.
- [ ] Sticky regions do not obscure focus or the virtual keyboard.
- [ ] Tables have a stacked/compact form with labels preserved; admin lists use record cards below 768 and work at 320.
- [ ] Images have dimensions, correct `sizes` and no CLS.
- [ ] 200% zoom and orientation change preserve content and function.

### 4.4 Accessibility

- [ ] Keyboard-only completion of the primary task.
- [ ] Visible focus at every step; focus managed on route/step/dialog/error/status.
- [ ] Landmarks, labels, names, roles and states verified.
- [ ] Contrast meets the approved pairings; status is not colour-only.
- [ ] Errors are associated and summarised; input is preserved.
- [ ] Dialogs/drawers trap and restore focus; Escape works.
- [ ] Images have appropriate alt text; icons are not the only label.
- [ ] Reduced motion and forced colours verified.

### 4.5 Governance

- [ ] Component IDs used on the page exist in `docs/18`.
- [ ] Interaction IDs exist in `docs/19`; canonical routes are resolved in `docs/02`/`docs/17` §9.
- [ ] The page appears in the `docs/17` §10 coverage table.
- [ ] P0/AC/T references are correct and not renumbered.
- [ ] Any new decision is recorded in `docs/13` or an ADR.
- [ ] Any deviation from `docs/16` is recorded as a scoped refinement.

## 5. Cross-cutting design checks

| ID | Check | Pass condition | Evidence |
| --- | --- | --- | --- |
| CXD-01 | Truthfulness | No invented price, MOQ, tier, delivery rule, lead time, certification, review, testimonial or policy | Content review against `docs/13`/`docs/22` |
| CXD-02 | Server authority | Price, cart, payment, status, slot, quote and permission results come from the server | Code/API review + integration tests |
| CXD-03 | Status separation | Order, payment and fulfilment are never merged or inferred from each other | Order/confirmation/admin review |
| CXD-04 | Palette discipline | Gold is one accent per region; no gold/caramel body text; no white on gold | Visual review + contrast check |
| CXD-05 | Typography discipline | Display serif only for headings/quotes ≥20px; sans for UI/body; no synthetic bold | Component review |
| CXD-06 | Responsive floor | 320px usable including admin; no horizontal scroll except labelled 2D tables; no clipped primary action | T-X-02 matrix, SC-07 |
| CXD-07 | Keyboard completeness | Every P0 task keyboard-only; no traps; no character shortcuts | T-X-01 |
| CXD-08 | Focus management | Route, step, dialog, error and status focus targets match `docs/21` §7 | Manual keyboard script |
| CXD-09 | State completeness | Loading/empty/error/disabled/pending/retry present and reachable | State matrix review |
| CXD-10 | Error hospitality | Error says what happened and what to do; preserves work | Content + interaction review |
| CXD-11 | Media honesty | Real product/kitchen imagery or explicit placeholder; no stock/AI fake | Asset register review |
| CXD-12 | Alt text | Informative images have useful alt; decorative are empty; alt required in admin | Publish gate + spot check |
| CXD-13 | No dark patterns | No fake urgency, forced account, pre-ticked consent, hidden fees or confirmshaming | UX review |
| CXD-14 | Confirmed precedence | Active override > applicable tier > base wholesale; no stacking; scope validated server-side | B2B pricing review, SC-03 |
| CXD-15 | Conditional routes | Accounts are optional; guest checkout and verified access always available; account routes absent only if the optional feature is not enabled | Route/IA review |
| CXD-16 | Canonical routes | RG-01/02/03/05 resolved as canonical routes or verified access; no unresolved P0 route gap | IA sign-off, SC-01 |
| CXD-17 | SEO | Metadata, canonical, sitemap, robots and noindex follow `docs/10` | T-X-05 |
| CXD-18 | Performance | Image/font budgets and LCP/INP/CLS targets from `docs/01` are measurable | T-X-06 |
| CXD-19 | Admin permission UX | Hidden/disabled actions match server permissions; 403 is safe and clear | T-X-03 |
| CXD-20 | Documentation traceability | Page/component/interaction/P0/AC/T references resolve | Link and ID checks |
| CXD-21 | One route owner | Each canonical route has one host and one application; no duplicate fallback page | `docs/02` audit, SC-09 |
| CXD-22 | Application isolation | No app ships another app's bundle, admin chrome or client state; no blanket parent-domain cookie | Build review, SC-10/12/13 |
| CXD-23 | Locations truth | Only published outlet facts render; no delivery/pickup promise; city pages require published outlets | Content review, P0-LOC/T-LOC, SC-11 |

### 5.1 Cross-cutting test suites

These suites from `docs/11` §5 apply across the design acceptance map.

| Test | Suite | Design evidence required |
| --- | --- | --- |
| **T-X-01** | Accessibility | Keyboard script, screen-reader matrix, focus and contrast evidence per `docs/21` §19 |
| **T-X-02** | Responsive | Width matrix in `docs/20` §13 at 320/390/430/768/1024/1280/1366/1440 and 200% zoom |
| **T-X-03** | Security/authorisation | Safe 403/404, no data leak, no client-only permission, no PII in URL or toast |
| **T-X-04** | Payment/webhook | Payment pending/failed/paid/retry states verified; no redirect-only success; no duplicate order |
| **T-X-05** | SEO | Titles, canonicals, sitemap, robots and `noindex` match the route class |
| **T-X-06** | Performance | LCP/INP/CLS budgets and image/font payload verified without private cache leakage |
| **T-X-07** | Backup/restore | Restored order/payment/quote records render the same references, statuses and totals |
| **T-X-08** | Data integrity | Unique provider events/idempotency, immutable snapshots, valid tier/override ranges, no negative amounts displayed |
| **T-X-09** | Analytics/privacy | No PII in events or URLs; purchase event only after verified `paid`; consent respected |
| **T-X-10** | Content/claims/policies | Approved copy, verified claims, no fake review/award/stock, contact and business details verified |

The Phase 02.1 supporting checks from `docs/11` §5.1 provide route/access evidence without replacing any primary `AC-*` or `T-*` case:

| Check | Design evidence required |
| --- | --- |
| **SC-01** | Route/access map for the five quote/login routes, including safe denial. |
| **SC-02** | Guest order access requires token plus verified contact; reference alone denied. |
| **SC-03** | B2B precedence shown and no stacking; inapplicable override falls through. |
| **SC-04** | `authorized` distinct from `paid`; failed retry does not overwrite success. |
| **SC-05** | Order/payment/fulfilment states and delivery/pickup paths in UI and audit. |
| **SC-06** | Quote states, verification gating, accepted-term snapshot, idempotent conversion. |
| **SC-07** | Admin 320px drawer, single-column forms, record cards, labelled 2D scrolling. |
| **SC-08** | Private/quote routes `noindex`, excluded from sitemap and public navigation. |

The UDE supporting checks from `docs/11` §5.2 add cross-application evidence:

| Check | Design evidence required |
| --- | --- |
| **SC-09** | Every route resolves on exactly one canonical host; apex redirects to `www`. |
| **SC-10** | Four independent builds; no cross-app imports/bundles; Admin has no public chrome. |
| **SC-11** | One database with module ownership; no app DB access; no duplicate catalogue/prices. |
| **SC-12** | Host-scoped cookies and audience denial; no blanket `.bakinfy.com` session. |
| **SC-13** | Admin only on its host, no public registration/session reuse/indexation. |
| **SC-14** | B2C/B2B share one engine with confirmed precedence, no stacking and tenant isolation. |
| **SC-15** | Independent deploy/rollback with contract checks; Locations publication propagation verified. |

## 6. Sign-off gates

| Gate | Required | Owner | Blocks |
| --- | --- | --- | --- |
| G1 — Baseline approval | `docs/00–23` reviewed; contradictions in §7 accepted or resolved | Founder | Any UI implementation |
| G2 — Brand approval | Logo/wordmark, tagline, type licence, photography direction | Founder | Visual design sign-off |
| G3 — IA approval | Canonical quote/login routes confirmed; optional-account behaviour documented | Founder (Phase 02.1 CONFIRMED) | Route implementation |
| G4 — Commercial approval | Price precedence CONFIRMED; MOQ/tiers, delivery rules, fees and policies still required | Founder | Checkout/B2B build |
| G5 — Design review | Page-level DoD + CXD checks pass for the page | Design lead | Page build |
| G6 — Accessibility review | No Blocker/Critical/Major defects; T-X-01 passes | Accessibility reviewer | Release |
| G7 — Responsive review | T-X-02 matrix passes | Design/QA | Release |
| G8 — Content review | Claims, copy, alt text and policies approved | Founder/content owner | Publish |
| G9a — UDE foundation approval | **CLOSED:** `ADR-001` accepted; four hosts, four applications, shared Commerce engine, dedicated Admin/Locations and root-level Admin routes confirmed | Founder | — |
| G9b — Technical approval | `ADR-002`, backend/API ingress, hosting/DNS, identity provider and role matrix approved | Founder/engineering | Any four-app implementation |

## 7. Contradictions and traceability gaps

These are recorded openly. None authorises invention or silent renumbering. **Phase 02.1 status:** X-03–X-07 are **RESOLVED** and retained for audit; X-01, X-02 and X-08–X-10 remain open.

| ID | Observation | Impact | Required decision |
| --- | --- | --- | --- |
| X-01 | `docs/01` has 15 admin P0 IDs, but `docs/17` specifies 19 admin pages including dashboard (`admin /dashboard`), customers, delivery, settings, audit log, locations and sign-in. Only sign-in maps to P0-ADM-01; the rest are supporting surfaces. | Admin page coverage exceeds the P0 ID list; delivery configuration is approved scope in `AGENTS.md`/`docs/00` but has no dedicated P0-ADM ID. | Add traceability notes or new IDs without renumbering; confirm delivery admin ownership. |
| X-02 | `/our-kitchen` is specified but has no dedicated P0 ID; it sits under the brand-story intent of P0-SF-06. | Page is specified and required by the Phase 02 brief but not separately traceable. | Confirm mapping to P0-SF-06 or add a requirement. |
| X-03 | Customer quote detail, B2B quote detail and admin sign-in were state-based fallbacks; they are now canonical routes. | No unresolved route gap; deep links and notifications use stable URLs. | **RESOLVED** — `shop /quotes/[secureToken]`, `shop /business/quotes/[quoteId]`, `shop /account/quotes/[quoteId]`, `admin /login` and `admin /quotes/[quoteId]`. |
| X-04 | Accounts are optional, not undecided; guest checkout remains allowed. | Scope is explicit; no documentation rewrite needed for the access model. | **RESOLVED** — accounts optional, guest order access via token + verified contact. |
| X-05 | Price precedence is now confirmed as active override > applicable tier > base wholesale. | B2B price UI shows the server-resolved source; sources do not stack. | **RESOLVED** — D-11; only commercial values remain TBD. |
| X-06 | Quote state names and transitions are confirmed in `docs/06` §8 and `docs/19` §10.5. | Labels and conversion rules are fixed; acceptance is not payment. | **RESOLVED** — confirmed state machine with terminal states. |
| X-07 | Fulfilment transitions are confirmed in `docs/19` §10.2; order and payment transitions are separate. | Admin actions and customer messaging follow documented paths. | **RESOLVED** — delivery/pickup paths confirmed; cancellation windows still TBD. |
| X-08 | Header height and 2-up grid threshold refine `docs/16`; admin 14px is refinement R-03; `border-strong` is an addition. | Minor visual divergence if not approved. | Accept refinements in the design-system sign-off. |
| X-09 | `/offers` is P1 and excluded; `/account/addresses` is P1 and absent. | Navigation must not imply them. | Keep excluded until P1. |
| X-10 | Logo, tagline, typeface, photography and icon licences are pending. | Production visual sign-off cannot complete. | Founder asset approval. |
| X-11 | Four-application topology and domain choices are founder-approved; monorepo tooling and host-scoped identity implementation remain proposed ADRs. | No four-app implementation may start until ADR-002–006 are approved; UI acceptance for Locations/Admin host is documented and ready. | **PARTIALLY CLOSED** — G9a closed; G9b remains open for technical ADRs. |
| X-12 | Locations hours, services, city coverage, outlet facts and map consent are TBD. | Locations content cannot be published with invented values. | **OPEN** — founder/operations approval in `docs/13`. |

## 8. Traceability statement

- Baseline 49/49 P0 IDs appear in §3, unchanged; the 4 proposed `P0-LOC` IDs appear in §3.6.
- Baseline 49/49 primary AC IDs and 49/49 T IDs appear in §3; `AC-LOC-01–04` and `T-LOC-01–04` appear via §3.6 and `docs/11`.
- `T-X-01…T-X-10` and `SC-01…SC-15` are defined in §5.1 and linked from cross-cutting checks.
- Baseline 53/53 page/state specs and all 56 canonical routes are covered by §3, §3.5 and `docs/17` §10; post-amendment targets are 59/59 specs and 62 routes.
- Baseline 134/134 component IDs and 35/35 interaction IDs resolve; post-amendment targets are 139 components (`CMP-01`–`135` including suffixed variants) and 39 interactions (`IX-01`–`IX-39`).

## 9. Related documents

- [01 — Product requirements](01-product-requirements.md)
- [02 — Information architecture](02-information-architecture.md)
- [11 — Quality assurance and testing](11-quality-assurance-and-testing.md)
- [13 — Open decisions and assumptions](13-open-decisions-and-assumptions.md)
- [14 — Requirements traceability](14-requirements-traceability.md)
- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [22 — Visual assets and content guide](22-visual-assets-and-content-guide.md)
