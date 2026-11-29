# 11 — QA & Testing Strategy

> Planned coverage. No test runner is installed and no test has been executed. Current foundation verification is lint, typecheck and build only. The `AC-*` and `T-*` catalogue below is the acceptance contract for implementation.

## 1. Test strategy

| Level | Purpose | Planned tooling |
| --- | --- | --- |
| Unit | Pricing, validation, state transitions, eligibility, formatting | Vitest |
| Integration | Repositories, constraints, RLS, payment/webhook processing | Vitest + local PostgreSQL (see `docs/41`) |
| Component | Forms, pickers, tables, dialogs, product/card states | React Testing Library + user-event |
| E2E | B2C, B2B, custom-cake, Admin and Locations critical journeys | Playwright |
| Accessibility | Automated + keyboard/manual checks | axe-core + manual |
| Visual/responsive | Key pages at agreed widths | Playwright screenshots |
| Security | Authorisation, IDOR, RLS, webhook replay, rate limits | Integration/E2E |
| Performance | Core Web Vitals and payload/caching checks | Lighthouse/browser profiling |

The stack is a recommendation, not installed. Do not claim a test passed until the runner exists and the command is documented.

## 2. Current verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```

- `npx tsc --noEmit` requires generated `.next/types/` and `next-env.d.ts`; run dev/build first.
- `npm run build` does not run ESLint.
- No `npm test`, coverage, formatter or CI is configured.
- `npm run build` includes type-checking and Cache Components prerender validation.

## 2A. Decision status applied to verification

### Founder-approved

Fixed acceptance evidence applies to the four approved hosts, four independent applications, one shared Commerce engine, dedicated Admin with root-level routes, dedicated Locations minimum P0 scope and the exclusion of `franchise.bakinfy.com` / `partners.bakinfy.com`.

### Recommended technical

Verification targets for the recommended modular backend, one database, in-process background jobs with **no separate worker deployment**, host-scoped sessions and independent deployment are prepared but not approval evidence.

### Unresolved

No AC/T case may assume a DNS provider, hosting provider, API ingress, identity provider, Admin role matrix, session lifetime or commercial/policy value that has not been approved.

### Future expansion

Franchise/partner subdomains, franchise-management tooling, advanced mapping/search/filtering/analytics and separate worker deployment have no P0 test case and no shipped route.

## 3. Test personas

Anonymous visitor; Corporate reader; Locations visitor; B2C customer; guest order owner; unapproved applicant; approved business member; suspended business; super admin; catalogue manager; order manager; location manager; support. Use synthetic data only. Test both allowed and denied access for every private resource.

## 4. P0 acceptance and test catalogue

Each P0 requirement has one primary acceptance criterion and one primary test case. A test case may contain multiple assertions/steps. Additional cross-cutting suites are in §5. IDs map directly to `docs/01-product-requirements.md` and `docs/14-requirements-traceability.md`.

### 4.1 Public storefront

| P0 | Acceptance criterion | Test case | Level |
| --- | --- | --- | --- |
| P0-SF-01 | **AC-SF-01:** A responsive homepage renders the brand hero, confirmed categories, admin-managed featured sections/products and clear Shop/Wholesale/custom-cake CTAs; no fake product, review, price or urgency data appears. | **T-SF-01:** Render the homepage at mobile/desktop with synthetic published content; verify sections/CTAs, keyboard navigation and that unpublished content is absent. | E2E + visual |
| P0-SF-02 | **AC-SF-02:** `/shop` lists only published, B2C-visible products with working pagination/filter state and empty/error handling. | **T-SF-02:** Seed published, draft and B2B-only products; request `/shop`; assert only eligible products appear and pagination/empty states work. | Integration + E2E |
| P0-SF-03 | **AC-SF-03:** A visible category renders its intro and eligible products at `/categories/[slug]`; hidden/missing categories return not found and do not leak products. | **T-SF-03:** Request visible, hidden and unknown category slugs; verify content, breadcrumbs, filter/empty states and 404 behaviour. | E2E |
| P0-SF-04 | **AC-SF-04:** A published product shows gallery, description, eggless indicator, valid variants, server price, availability and add-to-cart; invalid/unpublished products are rejected or 404. | **T-SF-04:** Open a valid product, select a variant, add to cart; attempt an invalid variant and an unpublished slug; verify server responses and UI states. | E2E + integration |
| P0-SF-05 | **AC-SF-05:** Search accepts a query and returns only eligible published products using real attributes; no-result and rate-limit states are usable; draft/B2B-only data is never returned. | **T-SF-05:** Search for a seeded term, an unknown term and a restricted term; assert eligibility, empty state and no protected-data leakage. | Integration + E2E |
| P0-SF-06 | **AC-SF-06:** The About page renders approved brand copy and assets only, with accessible structure and no unverified claim. | **T-SF-06:** Publish synthetic approved copy; render page; verify content source, headings/alt text and absence of placeholder claims. | E2E + content review |
| P0-SF-07 | **AC-SF-07:** Contact shows approved channels and a labelled, rate-limited form with validation, success and failure states; no message is reported sent without server acceptance. | **T-SF-07:** Submit valid/invalid/spam-like requests; verify validation, rate limit, safe errors and the recorded destination state. | Integration + E2E |
| P0-SF-08 | **AC-SF-08:** FAQ renders approved questions/answers with accessible disclosure behaviour and no invented policy. | **T-SF-08:** Render FAQ with synthetic approved content; test keyboard disclosure, headings and claim review. | Component + content review |
| P0-SF-09 | **AC-SF-09:** Each policy route renders its approved content and is not presented as final while content is TBD; missing/unpublished policy pages fail safely. | **T-SF-09:** Request all four policy routes with approved and unpublished fixtures; verify status, content and noindex/robots as appropriate. | E2E + content review |
| P0-SF-10 | **AC-SF-10:** Desktop/mobile navigation exposes Shop, Wholesale, Custom Cakes, About, Search, Account (if enabled) and Cart; current page is announced and the mobile drawer is keyboard-accessible. | **T-SF-10:** Navigate the header/drawer by keyboard at mobile and desktop; verify labels, focus, current state and route targets. | Accessibility + E2E |
| P0-SF-11 | **AC-SF-11:** Featured homepage sections, featured categories and featured products come from admin-managed data; changing them changes the page without a code deploy, and unpublished references do not render. | **T-SF-11:** Update featured data via an admin fixture, re-render/invalidate cache, assert the page changes and invalid references are omitted. | Integration + E2E |
| P0-SF-12 | **AC-SF-12:** Indexable public pages have unique metadata/canonical URLs; sitemap contains only published public pages; robots excludes private/transactional routes; `/wholesale` is indexable while protected wholesale/business routes are not. | **T-SF-12:** Crawl generated metadata/sitemap/robots fixtures; assert canonicals, index/noindex and absence of private routes. | Integration + SEO audit |

### 4.2 B2C

| P0 | Acceptance criterion | Test case | Level |
| --- | --- | --- | --- |
| P0-B2C-01 | **AC-B2C-01:** Browsing categories/products works from home, shop and category pages using published B2C data; unavailable routes fail safely. | **T-B2C-01:** Navigate home → shop → category → product using synthetic data; assert links, eligibility and error states. | E2E |
| P0-B2C-02 | **AC-B2C-02:** Supported search/filter/sort controls use real attributes, produce shareable query state and never reveal hidden products. | **T-B2C-02:** Apply filters/sort/search, reload/share the URL, and test invalid filter input; assert results and sanitisation. | E2E + integration |
| P0-B2C-03 | **AC-B2C-03:** Cart add/update/remove preserves the correct variant and quantity; invalid variants are rejected and the cart summary is consistent. | **T-B2C-03:** Add two variants, update quantity, remove a line and submit an invalid variant; verify cart state and server errors. | Component + integration |
| P0-B2C-04 | **AC-B2C-04:** Checkout collects approved fields, validates them, preserves recoverable input and blocks out-of-area/unsupported fulfilment before payment. | **T-B2C-04:** Submit valid, invalid and out-of-area checkout data; verify field errors, preserved input and blocked payment path. | E2E |
| P0-B2C-05 | **AC-B2C-05:** Order totals are recalculated server-side; client price tampering is ignored; changed prices are shown and require confirmation before continuing. | **T-B2C-05:** Tamper with price/total in the request, change a fixture price mid-checkout, and verify server totals/confirmation. | Integration + security |
| P0-B2C-06 | **AC-B2C-06:** Razorpay order creation, signature verification and webhook processing are server-side and idempotent; a redirect alone cannot set paid; `authorized` is distinct from `paid`; a failed retry cannot overwrite an earlier successful attempt; failed/mismatched payments do not confirm the order. | **T-B2C-06:** In sandbox, simulate success, authorisation, invalid signature, amount mismatch, duplicate and out-of-order webhook, and a failed retry after success; assert attempt/payment/order states and one effect. | Integration + E2E |
| P0-B2C-07 | **AC-B2C-07:** Confirmation at `/order/confirmation/[reference]` shows the correct order, separate order/payment/fulfilment states and a support path; unknown or unauthorised references fail safely. | **T-B2C-07:** Open valid, unknown and unauthorised references; verify content, separate statuses and access denial. | E2E + security |
| P0-B2C-08 | **AC-B2C-08:** Order detail is accessible only to the owner session or a guest with a secure token and verified order contact channel; an order number or reference alone never authorises data. | **T-B2C-08:** Attempt access as owner, other customer, guest with reference only, guest with revoked/invalid token, and staff without permission; verify allow/deny and audit. | Security integration |
| P0-B2C-09 | **AC-B2C-09:** Guest checkout is allowed and accounts are optional; a signed-in customer sees only their own order history/detail; no unauthorised order is exposed. | **T-B2C-09:** Complete guest checkout; with an account fixture, list orders for two customers and direct-open the other customer's order; verify guest and tenant isolation. | Integration + E2E |
| P0-B2C-10 | **AC-B2C-10:** Checkout shows only admin-configured valid dates/slots, revalidates the selected slot before payment, blocks out-of-area requests and never silently substitutes a slot; advanced allocation is not implied. | **T-B2C-10:** Configure valid/invalid slots and areas; select, expire and tamper with a slot; verify block/retry behaviour and no invented availability. | Integration + E2E |

### 4.3 B2B

| P0 | Acceptance criterion | Test case | Level |
| --- | --- | --- | --- |
| P0-B2B-01 | **AC-B2B-01:** `/wholesale` is public and indexable, explains eligibility/pricing/verification, exposes register/quote CTAs and never shows protected prices. | **T-B2B-01:** Request `/wholesale` anonymously; verify content, indexability, CTAs and absence of protected prices. | E2E + SEO |
| P0-B2B-02 | **AC-B2B-02:** A valid application captures approved fields, validates/rate-limits submissions, does not require GSTIN/documents by default and creates a `submitted` application. | **T-B2B-02:** Submit valid, invalid, duplicate and spam-like applications; verify status, errors and rate limit. | Integration + E2E |
| P0-B2B-03 | **AC-B2B-03:** Admin can move an application through `submitted`, `under_review`, `approved`, `rejected` and `needs_information` with an audited decision; only approved accounts gain access. | **T-B2B-03:** Exercise each status transition as authorised and unauthorised staff; verify access changes, reason capture and audit. | Integration + E2E |
| P0-B2B-04 | **AC-B2B-04:** Protected catalogue/prices and quote details are readable only by an approved business member with active membership; applicants, suspended users, other tenants and public requests are denied. | **T-B2B-04:** Request catalogue/prices and direct quote details as each persona; verify allow/deny, tenant scope and no cache leakage. | Security integration |
| P0-B2B-05 | **AC-B2B-05:** An approved business sees the fixed B2B wholesale price for an eligible variant; the public/B2C view never exposes it. | **T-B2B-05:** Seed B2C and fixed B2B prices; request as approved business and public visitor; assert resolved price and isolation. | Integration |
| P0-B2B-06 | **AC-B2B-06:** Quantity-tier pricing is applied at approved boundaries and quantities; invalid/overlapping tier data is rejected; values remain configuration-driven. | **T-B2B-06:** Test below/at/above synthetic tier boundaries, overlapping fixture and missing tier; verify price/error. | Unit + integration |
| P0-B2B-07 | **AC-B2B-07:** A valid negotiated override is applied only to the intended business/variant/quantity/channel/validity window and takes precedence over an applicable tier and base wholesale without stacking; expired/inapplicable overrides fall through to the next eligible source. | **T-B2B-07:** Test override visibility for owner/other tenant/public, expired/inapplicable override, tier fallback, base fallback, validity/quantity/channel mismatch and no-stacking assertions. | Security + integration |
| P0-B2B-08 | **AC-B2B-08:** MOQ and quantity-step rules are enforced server-side per channel/variant; invalid quantities are rejected with an explanation; values are configuration-driven. | **T-B2B-08:** Submit below-MOQ, non-step and valid quantities; verify rejection/acceptance and safe messages. | Unit + E2E |
| P0-B2B-09 | **AC-B2B-09:** Bulk cart/order adds, updates and revalidates lines; order creation is idempotent and snapshots applied prices, MOQ and quantities. | **T-B2B-09:** Build a bulk cart, change a fixture price, submit twice with the same idempotency key, and verify one order/snapshots. | Integration + E2E |
| P0-B2B-10 | **AC-B2B-10:** A B2B quote request can move through the confirmed states, be answered with terms/validity, accepted/declined by an authorised member and converted to an order preserving snapshotted terms; acceptance is not payment; invalid/expired/revoked/other-tenant quotes fail safely. | **T-B2B-10:** Create a quote, walk valid and invalid transitions, request information, accept/decline/expire/withdraw/convert; verify status, access, one conversion, preserved terms and no payment inference. | Integration + E2E |
| P0-B2B-11 | **AC-B2B-11:** Repeat order revalidates current publication, eligibility, MOQ, price and availability; it does not blindly reuse historical pricing and blocks invalid lines. | **T-B2B-11:** Repeat an order after price/MOQ/availability changes; verify updated cart/order and errors. | Integration + E2E |
| P0-B2B-12 | **AC-B2B-12:** An approved business sees only its own orders, quotes and profile in `/business`; pending/suspended businesses are denied and no other tenant data appears. | **T-B2B-12:** Load dashboard/orders/quotes as two businesses and a suspended business; verify isolation and access denial. | E2E + security |

### 4.4 Admin

| P0 | Acceptance criterion | Test case | Level |
| --- | --- | --- | --- |
| P0-ADM-01 | **AC-ADM-01:** `admin.bakinfy.com/login` is the separate staff sign-in and there is no public admin registration; unauthenticated/customer users cannot access Admin-host routes or admin APIs; authenticated staff reach only permitted root-level modules with a secure session. | **T-ADM-01:** Attempt Admin-host access as anonymous, customer and staff; verify redirect to `admin.bakinfy.com/login`, validated return path, session and no data leakage. | Security E2E |
| P0-ADM-02 | **AC-ADM-02:** Every admin operation enforces the approved role/permission matrix server-side; unauthorised roles are denied even with a direct URL/API request. | **T-ADM-02:** Run an allowed/denied matrix across proposed roles and sensitive actions; assert server enforcement and audit. | Security integration |
| P0-ADM-03 | **AC-ADM-03:** Staff can create/edit/publish/archive a product; publication requires minimum fields; drafts/archives are not public; changes are audited and invalidate public cache. | **T-ADM-03:** Create a draft, publish with missing/valid fields, edit, archive and request public routes; verify states, cache and audit. | E2E + integration |
| P0-ADM-04 | **AC-ADM-04:** Staff can create/edit categories, toggle visibility, set featured status and reorder them; storefront/B2B navigation reflects only visible ordering. | **T-ADM-04:** Reorder/hide/feature categories and verify both catalogues/navigation and cache invalidation. | E2E |
| P0-ADM-05 | **AC-ADM-05:** Staff can create/edit/activate/deactivate variants with unique labels; invalid/duplicate variants are rejected and inactive variants cannot be purchased. | **T-ADM-05:** Create valid/duplicate variants, deactivate one, and attempt purchase; verify validation and storefront behaviour. | Integration + E2E |
| P0-ADM-06 | **AC-ADM-06:** Staff can manage B2C prices, fixed B2B prices, quantity tiers and negotiated overrides within validity; sensitive changes are audited; confirmed precedence is applied and overlapping/ambiguous configurations cannot silently stack. | **T-ADM-06:** Create/edit/expire each price type, test overlapping/invalid data, channel/quantity/date scope, precedence resolution, no-stacking and the audit trail. | Integration + security |
| P0-ADM-07 | **AC-ADM-07:** Staff can upload/reorder/remove product media with alt text; invalid type/size is rejected; storage/permissions follow the approved provider; missing media falls back safely. | **T-ADM-07:** Upload valid/invalid files, reorder, remove and render a missing-image fallback; verify metadata and access. | Integration + E2E |
| P0-ADM-08 | **AC-ADM-08:** B2C and B2B channel visibility are independent; toggling one does not change the other; protected B2B data remains inaccessible to public users. | **T-ADM-08:** Toggle each channel flag and request public/B2B catalogue; verify visibility and no leak. | Integration |
| P0-ADM-09 | **AC-ADM-09:** Staff can set the approved availability state; no fake stock count is shown; unavailable products cannot be ordered; the full inventory/reservation model remains disabled until approved. | **T-ADM-09:** Set available/unavailable, attempt checkout and verify public/B2B messages and no stock invention. | Integration + E2E |
| P0-ADM-10 | **AC-ADM-10:** Staff can list/filter/open B2C orders, see line/address snapshots and separate order/payment/fulfilment states, and cannot mutate order content or manually assert payment. | **T-ADM-10:** Filter B2C orders, open detail, verify snapshots/statuses, provider-verified payment state and read-only integrity. | E2E |
| P0-ADM-11 | **AC-ADM-11:** Staff can list/filter/open B2B orders with business context and only authorised business data; cross-tenant leakage is prevented. | **T-ADM-11:** Open B2B orders for two businesses as staff/support; verify business scope, filters and no leakage. | E2E + security |
| P0-ADM-12 | **AC-ADM-12:** Order, payment and fulfilment statuses are separate and use the confirmed state sets; only valid transitions are accepted; delivery and pickup paths are enforced; cancelled/completed terminal states cannot reopen; actor/time/reason are audited and snapshots remain unchanged. | **T-ADM-12:** Attempt valid/invalid transitions for all three status kinds, both fulfilment paths, terminal states and a failed payment retry after success; verify rejection, audit and separation. | State-machine integration |
| P0-ADM-13 | **AC-ADM-13:** Staff can review applications, request information, approve/reject and suspend/reactivate with audited reasons; only authorised roles can do so and access changes immediately. | **T-ADM-13:** Exercise every decision and suspension; verify access, reason, audit and notification state. | Integration + E2E |
| P0-ADM-14 | **AC-ADM-14:** A single quote queue handles B2C custom-cake and B2B quotes using the confirmed states; staff can review, request information, quote with terms/validity, record expiry/decline/withdrawal, and convert only accepted quotes while preserving snapshotted terms and audit. | **T-ADM-14:** Create both quote types, exercise valid/invalid transitions, verify secure-link/account/business access, convert one accepted quote idempotently and audit every action. | Integration + E2E |
| P0-ADM-15 | **AC-ADM-15:** Staff can edit homepage hero/banner, featured sections, featured categories, category order and content pages; preview/publish works, public cache invalidates and no content is hardcoded. | **T-ADM-15:** Change each content type, preview, publish/unpublish and verify storefront changes, cache and audit. | E2E + integration |

### 4.5 Locations

| P0 | Acceptance criterion | Test case | Level |
| --- | --- | --- | --- |
| P0-LOC-01 | **AC-LOC-01:** `locations.bakinfy.com` is a separate public application whose home page renders only brand-approved content and published-outlet entry points; it contains no Commerce cart/account/checkout state, no Admin route, and no delivery or pickup availability claim. | **T-LOC-01:** Load the Locations host and verify application isolation, canonical links from Corporate/Commerce, published-only content, absent commerce/admin state and no fulfilment promise. | E2E + security |
| P0-LOC-02 | **AC-LOC-02:** The directory at `/locations` lists only published outlets with a basic city/area text lookup, outlet name, `outlet_type` classification, city and address; correct result counts and usable loading/empty/error states are present. Faceted filters, map browsing and geospatial search are absent. | **T-LOC-02:** Look up known/unknown cities; assert published-only results, classification, count, empty/error states and exclusion of draft/archived outlets. | E2E + integration |
| P0-LOC-03 | **AC-LOC-03:** `/locations/[slug]` shows verified `outlet_type` classification, address, approved contact, published hours, configured service labels, verified accessibility notes and directions link/text fallback; unconfigured fields are omitted or labelled not published; unknown/draft/archived slugs return a safe not-found; no invented facility or fulfilment claim is shown. | **T-LOC-03:** Open published, draft, archived and unknown outlets; assert field truth, classification, not-found behaviour, directions fallback and absence of invented claims. | E2E + integration |
| P0-LOC-04 | **AC-LOC-04:** `/city/[citySlug]` exists only for an approved city with at least one published outlet, and authorised Admin staff can create/edit/preview/publish/archive outlet records with permission checks, audit and observable propagation to the Locations application. | **T-LOC-04:** Publish/archive outlets and city pages through Admin as allowed and denied roles; verify city eligibility, propagation, cache invalidation, not-found for removed records, audit and no Corporate/Commerce cache side effects. | E2E + integration |

## 5. Cross-cutting test suites

| ID | Suite | Required checks |
| --- | --- | --- |
| T-X-01 | Accessibility | Keyboard-only, focus order, labels/errors, dialogs, date/time picker, tables, contrast, reduced motion, screen-reader announcements. |
| T-X-02 | Responsive | 320/360/390/430/768/1024/1440+; overflow, nav, hero crop, grids, product/variant, cart/checkout, B2B forms, admin lists/forms and location finder/outlet/city pages, including admin usable at 320px. |
| T-X-03 | Security/authorisation | Anonymous/customer/guest/applicant/business/suspended/staff personas; IDOR, order-number-only and quote-reference-only denial, token revocation, enumeration, RLS, CSRF, rate limits, redirect/upload validation, secret exposure and cross-host session isolation. |
| T-X-04 | Payment/webhook | Success, failure, cancel, `authorized`, capture, invalid signature, amount mismatch, duplicate/replayed/out-of-order webhook, failed retry after success, reconciliation. |
| T-X-05 | SEO | Per-host metadata/canonicals/sitemap/robots, `/wholesale` indexable, published locations/cities indexable, draft/private/quote/admin routes noindex, structured data, slug redirects, no PII in URLs. |
| T-X-06 | Performance | LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75 once measurable; image/font payload; no private cache leakage. |
| T-X-07 | Backup/restore | Backup, restore drill, RLS/constraints after restore, no payment/order data loss. |
| T-X-08 | Data integrity | Constraints, unique provider events/idempotency keys, snapshot immutability, tier/override validity, no negative amounts. |
| T-X-09 | Analytics/privacy | Events fire without PII; consent; no addresses/phones/business secrets; purchase only after verified paid state. |
| T-X-10 | Content/claims/policies | Approved copy, verified claims, policy publication, no fake reviews/awards/stock, contact/business details verified. |

### 5.1 Phase 02.1 supporting checks

These checks add evidence for the confirmed Phase 02.1 decisions. They do **not** replace any `AC-*` or primary `T-*` case, and no existing ID is renumbered.

| ID | Check | Required evidence |
| --- | --- | --- |
| SC-01 | Route access map | `admin /login`, `admin /quotes/[quoteId]`, `shop /business/quotes/[quoteId]`, `shop /account/quotes/[quoteId]` and `shop /quotes/[secureToken]` resolve under the documented host-qualified access rules; unauthorised direct access is denied without enumeration. |
| SC-02 | Guest order access | Order number or reference alone is denied; secure token plus verified contact channel allows the owner; account isolation holds; revoked/expired tokens fail safely; no PII in the URL. |
| SC-03 | B2B price precedence | Active negotiated override > applicable tier > base wholesale; no stacking; business/variant/validity/quantity/channel are validated server-side; inapplicable override falls through. |
| SC-04 | Payment attempts and states | `authorized` is distinct from `paid`; verified capture confirms; failed retry after a successful attempt cannot overwrite it; duplicate/out-of-order webhook has one effect. |
| SC-05 | Order, payment and fulfilment separation | Order status `pending_payment`/`confirmed`/`cancelled`/`completed`; delivery `ready → out_for_delivery → delivered`; pickup `ready → picked_up`; terminal states cannot reopen; cancellation follows approved policy. |
| SC-06 | Quote state machine | Only documented transitions are accepted; recipient verification gates guest actions; approved membership gates B2B actions; accepted terms are snapshotted; conversion is idempotent; acceptance does not imply payment. |
| SC-07 | Admin 320px | Admin navigation collapses, forms are single-column, list records become cards and genuine 2D tables use clearly labelled horizontal scrolling with keyboard access. |
| SC-08 | Private indexation | Commerce `/quotes/*`, `/account/quotes/*`, `/business/quotes/*` and all Admin-host routes (including `/login` and `/quotes/[quoteId]`) are `noindex`, excluded from sitemaps and absent from public navigation and metadata previews. |

### 5.2 UDE supporting checks

These checks add evidence for the proposed four-application architecture. They do not replace primary `AC-*`/`T-*` cases, and no existing ID is renumbered.

| ID | Check | Required evidence |
| --- | --- | --- |
| SC-09 | One host per canonical route | Every route in `docs/02` resolves on exactly one owning host; apex redirects to `www`; no route is served as a fallback in a second application; preview hosts are `noindex`. |
| SC-10 | Application isolation | Corporate, Commerce, Admin and Locations build independently; no application imports another application's routes/server modules or ships another application's client bundle; Admin has no public header/footer. |
| SC-11 | One database, module ownership | One PostgreSQL database serves all applications; table groups have one owning backend module; no app has direct DB access; no per-app catalogue/price/order copy; cross-module writes are absent. |
| SC-12 | Host-scoped sessions | No blanket `.bakinfy.com` cookie; cookies are host-scoped and audience-bound; a Commerce session is denied by Admin and a staff session cannot authorise customer/business data. |
| SC-13 | Admin separation | Admin is served only on `admin.bakinfy.com`; no public registration; no customer/business session reuse; no Admin route on public hosts; strict CSP/`noindex`/no sitemap. |
| SC-14 | One commerce engine | B2C and B2B share catalogue, price resolver, cart/order/payment foundations; confirmed price precedence and no-stacking hold; tenant/membership isolation holds; no B2B price leaks to public caches. |
| SC-15 | Independent deployment and rollback | Each application and the backend build/deploy/rollback independently; OpenAPI contract compatibility passes; a failed deploy of one unit does not take another offline; migrations are expand–contract with a tested rollback or forward-fix. |

## 6. Release gates

All P0 acceptance tests, Locations AC/T cases and all supporting checks `SC-01`–`SC-15` pass; no critical/high security finding; Razorpay sandbox E2E, payment-attempt retry and webhook replay/idempotency pass; access-control matrix covers guest/order/quote/B2B/admin/cross-host cases; backup/restore tested; admin roles verified; 320px-through-desktop and accessibility review complete; per-host SEO/robots/sitemap and private-route noindex are correct; Location publication propagation and cache invalidation verified; policies/contact/business/outlet details approved; independent build and rollback drills pass; monitoring and support process ready. Current documentation phase does not satisfy these gates because features are not implemented; only documentation is being verified.
