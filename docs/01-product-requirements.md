# 01 — Product Requirements Document (PRD)

## 1. Product

Responsive BAKINFY digital ecosystem with four independent applications — Corporate, Commerce, Admin and Locations — one shared commerce engine for B2C and B2B, one modular-monolith backend and one central database.

## 2. Principles

Premium brand + usable commerce; four clear application boundaries on one shared business backbone; separate B2C/B2B journeys on shared foundations; server-authoritative pricing; admin-managed catalogue, content and locations; truthful food/availability claims; one central kitchen; incremental delivery.

## 3. Scope and priority

**P0** = first usable release; **P1** = important follow-up; **P2** = later. Requirement IDs below are stable and are used by the journey, UX, architecture, data/API, acceptance and test documents.

### Public storefront — P0

| ID | Requirement |
| --- | --- |
| P0-SF-01 | Responsive homepage with brand story, confirmed category discovery, featured content/products and clear B2C/B2B entry points. |
| P0-SF-02 | Shop page at `/shop` listing published, channel-eligible products. |
| P0-SF-03 | Category pages at `/categories/[slug]` with intro, filters, product grid, pagination and empty/error states. |
| P0-SF-04 | Product detail pages at `/products/[slug]` with gallery, description, eggless indicator, variants, price, availability and add-to-cart. |
| P0-SF-05 | Search at `/search` using real catalogue attributes; searchable fields and ranking remain TBD. |
| P0-SF-06 | About page with verified brand story and claims only. |
| P0-SF-07 | Contact page with approved contact channels and an abuse-protected form. Contact details and hours remain TBD. |
| P0-SF-08 | FAQ page using approved content and verified claims. |
| P0-SF-09 | Policy pages for shipping-delivery, cancellation-refund, privacy and terms. Content remains TBD until approved. |
| P0-SF-10 | Clear Shop and Wholesale navigation on desktop and mobile, including category access, Custom Cakes, About, Search, Account and Cart. |
| P0-SF-11 | Featured content and products are data-driven and admin-managed; no hardcoded catalogue or promotional content. |
| P0-SF-12 | SEO metadata, canonical URLs, sitemap and robots rules, including indexable public pages and noindex private/transactional pages. |

### B2C — P0

| ID | Requirement |
| --- | --- |
| P0-B2C-01 | Browse categories and products. |
| P0-B2C-02 | Search and supported filters using real attributes. |
| P0-B2C-03 | Variant selection, product detail and cart add/update/remove. |
| P0-B2C-04 | Checkout collecting approved contact and fulfilment details. Required fields remain TBD. |
| P0-B2C-05 | Server-side price and order-total calculation; client totals are display hints only. |
| P0-B2C-06 | Razorpay integration when account and configuration are ready; sandbox first; server verifies payment signature and webhook, records separate payment attempts and never infers payment from the frontend redirect. |
| P0-B2C-07 | Order confirmation at `/order/confirmation/[reference]` showing order, payment and fulfilment status separately. |
| P0-B2C-08 | Secure order detail accessible only to the owner or an authorised guest with a verified contact channel and secure token. An order number alone never exposes order data. |
| P0-B2C-09 | Guest checkout is allowed and customer accounts are optional. Account holders can view their own order history and detail. |
| P0-B2C-10 | Availability and serviceability validation, including configurable delivery date and time-slot selection. Only admin-configured valid slots may be shown. Advanced capacity-aware allocation is P1. |

### B2B — P0

| ID | Requirement |
| --- | --- |
| P0-B2B-01 | Public wholesale landing page at `/wholesale`. |
| P0-B2B-02 | Business registration/application with business name/type, contact person, email, phone, address/city/PIN and intended purchasing context. GSTIN/documents remain TBD and must not be required by default. |
| P0-B2B-03 | Manual verification workflow: `submitted`, `under_review`, `approved`, `rejected`, `needs_information`. |
| P0-B2B-04 | Protected wholesale catalogue and prices for approved businesses only; approved business membership and tenant scope are enforced server-side. |
| P0-B2B-05 | Fixed wholesale prices. |
| P0-B2B-06 | Quantity tiers. Values and boundaries remain TBD. |
| P0-B2B-07 | Customer-specific negotiated prices for verified businesses. **CONFIRMED precedence:** active negotiated override > applicable quantity tier > base wholesale. Sources do not stack. |
| P0-B2B-08 | MOQ per product/variant and quantity-step validation. Values and scope remain TBD. |
| P0-B2B-09 | Bulk cart and bulk order with server-side revalidation. |
| P0-B2B-10 | Quote request and admin quotation workflow, including B2C custom-cake quotes and B2B quotes. |
| P0-B2B-11 | Repeat order with current price, MOQ and availability revalidation. |
| P0-B2B-12 | Business dashboard at `/business` with orders, quotes and profile. It may be staged after the core application/order flow but remains in the P0 scope. |

### Admin — P0

| ID | Requirement |
| --- | --- |
| P0-ADM-01 | Separate protected admin sign-in at `/login`; no public admin registration. |
| P0-ADM-02 | Server-side role checks for every admin operation. Exact permission matrix remains TBD. |
| P0-ADM-03 | Product create, read, update, publish/archive. |
| P0-ADM-04 | Category CRUD, visibility and ordering, including featured categories. |
| P0-ADM-05 | Product variant management. |
| P0-ADM-06 | B2C and B2B price management, including fixed wholesale, tiers and negotiated overrides. |
| P0-ADM-07 | Product media upload, ordering, alt text and removal. Storage provider remains TBD. |
| P0-ADM-08 | Independent B2C/B2B channel visibility. |
| P0-ADM-09 | Availability/inventory controls according to the approved model. The full inventory/reservation model remains TBD. |
| P0-ADM-10 | B2C order list and detail. |
| P0-ADM-11 | B2B order list and detail. |
| P0-ADM-12 | Order, payment and fulfilment status changes with audit history. Order status, payment status and fulfilment status remain separate. |
| P0-ADM-13 | Business application review and verification. |
| P0-ADM-14 | B2C and B2B quote management, including custom-cake enquiries. |
| P0-ADM-15 | Homepage/content management: hero/banner, featured homepage sections, featured categories, category ordering and editable content pages. |

### Locations — P0

Locations is a founder-approved separate public application at `locations.bakinfy.com`, not a Corporate route group. It lists only Admin-published outlets. Company-owned and franchise-operated **physical outlets** use the same public record model with an `outlet_type` classification. It is not a franchise-management portal.

| ID | Requirement |
| --- | --- |
| P0-LOC-01 | Public Locations application with a brand-consistent home page, published-outlet entry points and no Commerce checkout, account or Admin state. It must not claim delivery or pickup availability. |
| P0-LOC-02 | Directory at `/locations` showing only published outlets with a basic published city/area text lookup, outlet name, `outlet_type` classification, city and address; usable empty, loading and error states. Faceted filtering, radius/geospatial search and map browsing are not P0. |
| P0-LOC-03 | Outlet detail at `/locations/[slug]` with verified classification, address, approved contact channel, published opening hours, configured service labels, accessibility notes where verified, and a directions link or text fallback; no invented facility, service or local claim. |
| P0-LOC-04 | Approved city/area landing pages at `/city/[citySlug]` only where at least one published outlet exists, plus authorised Admin management of outlet records (create, edit, publish, archive, order and preview) that propagates to the Locations application. |

#### Minimum launch functionality — essential

- Four canonical Locations routes: `/`, `/locations`, `/locations/[slug]` and `/city/[citySlug]`.
- Published-only outlet directory with basic city/area text lookup and one card per published outlet.
- Outlet classification as `company_owned` or `franchise_operated`.
- Individual outlet detail with only Admin-published, verified fields: classification, address, city, approved contact, published hours, configured service labels, accessibility notes where verified, and directions text/link.
- Approved city pages only when at least one outlet is published in that city; no empty or doorway pages.
- Authorised Admin create/edit/preview/publish/archive with permission checks, audit and observable propagation to the Locations app.
- No Commerce cart, checkout, account, price, stock, delivery or pickup promise.

#### Advanced and out of P0

- Interactive maps, map-bound search, radius/geospatial discovery and turn-by-turn navigation.
- Faceted filtering, multi-criteria sort, autocomplete and saved searches.
- Outlet-level analytics, heatmaps, conversion funnels and map-interaction tracking.
- Franchise onboarding, application workflows, commission management or a franchise-management portal.
- Multi-outlet order routing, pickup capacity and serviceability promises.

**No physical outlet record, address, city coverage, opening hour, service label, contact detail or accessibility claim is approved or invented by this document.** All such values remain TBD until supplied and published through Admin.

### P1

Reviews with moderation; coupons and promotions; email/WhatsApp/SMS notifications; advanced reporting; saved addresses; wishlist; invoice PDFs; CSV import/export; advanced capacity-aware delivery allocation.

Direct custom-cake add-to-cart purchase is deferred, not part of P0. Its later phase requires an approved pricing, lead-time and capacity model.

### P2

Loyalty, subscriptions, multi-location order fulfilment/routing, recipe costing, ERP/accounting integration and native apps. Day-One outlet discovery and publication are P0 (`P0-LOC-01`–`04`); only fulfilment across multiple outlets is deferred.

## 4. Functional requirements

### Homepage and content

Communicate the brand, the 100% eggless proposition and the Varanasi launch. Provide prominent Shop and Wholesale CTAs, confirmed category discovery, featured products only from published data, a custom-cake enquiry section and a brand story using verified facts. Homepage hero/banner, featured sections and featured categories are admin-managed. No fake reviews, discounts or urgency.

### Catalogue and search

Show only published, channel-eligible products. Search and filters must use real attributes. Handle loading, empty, error and pagination states. Hidden products must not leak through public APIs. Search is P0; ranking, facets and searchable fields are TBD.

### Product detail

Show name, images, description, category, variants, price and eggless indication. Ingredients/allergens only when verified. SKU only when assigned. Optional custom message only if enabled. Require a valid variant and quantity before adding to cart. Server resolves the final price.

### Custom cakes — P0 enquiry

Support configurable enquiry fields such as event date, size, flavour, design notes and optional reference image. The customer submits an enquiry; admin checks feasibility and responds with a quote. Lead time, deposit, quote validity, production capacity and cancellation rules are TBD. Direct add-to-cart purchase is deferred.

### Cart

Add, update and remove lines. Revalidate price, availability and eligibility on checkout. Client totals are display hints only. Explain stale prices or unavailable items.

### Delivery

Configurable delivery date and time-slot selection is P0. Only admin-configured valid dates and slots may be shown. Revalidate the selected slot before payment/order confirmation; never silently substitute an unavailable slot. Service areas, PIN codes, fees, operating hours, cutoffs, capacity and same-day rules remain TBD. Advanced capacity-aware allocation is P1.

### Account and guest access

Guest checkout is allowed; creating an account is optional. A guest order may be opened only through an owner-issued secure token after verification of the contact channel used on the order; an order number or reference alone is never sufficient. Signed-in customers see only their own order history and detail. Guest customers may submit custom-cake enquiries and respond to a quote through a secure recipient-verification flow.

### Checkout, order and payment

Collect approved details. Validate serviceability and the configured delivery date/time slot. Recalculate subtotal, discounts, tax, delivery and total server-side. Create an order and payment attempt safely. Verify payment signature/webhook server-side and idempotently. Payment redirect alone is not proof of payment. Payment status, order status and fulfilment status are separate. Razorpay is **CONFIRMED**; sandbox comes first and production configuration is verified separately. Reuse `payment_attempt` records without allowing a failed retry to overwrite a previously successful attempt.

### B2B onboarding

Capture business name/type, contact person, email, phone, address/city/PIN and intended purchasing context. GSTIN/documents are TBD and must not be required by default. Application statuses: `submitted`, `under_review`, `approved`, `rejected`, `needs_information`. Only approved accounts access protected prices and orders.

### B2B pricing

Support fixed wholesale prices, quantity tiers and customer-specific negotiated prices. MOQ per product/variant. **CONFIRMED precedence:** an active negotiated override for the business, variant, validity window, quantity and channel takes precedence over an applicable quantity tier, which takes precedence over the base wholesale price. Do not stack sources. Validate business, variant, validity dates, quantity and channel on the server. No invented MOQ or tier values.

### B2B quotes and repeat orders

A business can submit items/quantities/date/notes, receive an admin quote with terms/validity, and accept/decline before expiry. Quote states are `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`. Acceptance is not payment confirmation. Accepted quote prices and terms are snapshotted and preserved when the order is created. Repeat orders revalidate current price, MOQ and availability; historical pricing is not blindly reused.

### Admin

Modules: dashboard, products, categories, variants/pricing, media, availability, orders, businesses, quotes, customers, content, locations, delivery, settings and audit log. P0 content operations include homepage hero/banner, featured homepage sections, featured categories, category ordering and editable content pages. P0 location operations include create, edit, publish, archive, order, preview and SEO fields. Roles/permissions TBD; proposed roles: `super_admin`, `catalogue_manager`, `order_manager`, `support`.

### Locations

The Locations application is anonymous and public. It renders only published outlet records managed in Admin. It supports company-owned and franchise outlets with the same record model, but does not provide franchise applications, franchisee login or a separate franchise portal. Outlet fields include an approved display name, outlet type, address, city/state/PIN, contact channels, opening hours, configured services, accessibility notes and optional directions/coordinates. Hours, services, phone numbers, accessibility and city coverage are TBD until approved; nothing may be inferred from Commerce delivery configuration. Delivery and pickup availability are confirmed in Commerce checkout, not promised by a Locations page. City pages exist only for approved served cities with at least one published outlet.

## 5. Non-functional

- Performance: optimised images/fonts, low unnecessary JS, deliberate caching per application. Target p75 LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 once measurable.
- Accessibility: target WCAG 2.2 AA; keyboard, focus, labels, contrast, reduced motion and touch targets.
- Security: server-side authorisation, validation, rate limits, host-scoped sessions, no blanket parent-domain cookie, secrets management and payment verification.
- Reliability: transactions, idempotency, backups, monitoring, recoverable errors and independent application rollback.
- Maintainability: four application boundaries, feature modules, typed contracts, migrations and automated tests.
- SEO: indexable public catalogue/content, public `/wholesale` and published locations; private B2B, account, cart, checkout, order, quote and admin routes excluded.
- Observability: analytics, error tracking and consent remain TBD.

## 6. Acceptance and test mapping

Acceptance criteria use the same P0 IDs, prefixed `AC-`, and test cases use `T-`; the full catalogue is in `docs/11-quality-assurance-and-testing.md`. The end-to-end mapping is in `docs/14-requirements-traceability.md`.

## 7. Acceptance gates

Critical B2C browse-to-order; configurable delivery date/time selection; custom-cake enquiry-to-quote; B2B application and approved ordering; admin catalogue/content/order/quote workflows; published-only Locations discovery and outlet publication; payment sandbox verification; cross-application access-control tests; mobile/desktop review; accessibility; SEO and backup/rollback readiness.

## 8. Open questions

Commercial and operational values remain in `docs/13-open-decisions-and-assumptions.md`. No price, MOQ, tier boundary, delivery area, fee, cutoff, lead time, deposit, tax rate or policy may be invented.
