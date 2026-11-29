# 01 — Product Requirements

> Status: draft for foundation review. "Confirmed" comes from the project brief. "TBD" must not be guessed or filled with placeholder business values.

## 1. Product goals

1. Give BAKINFY a premium, trustworthy B2C storefront for discovering, customising and ordering 100% eggless bakery products.
2. Give wholesale buyers a professional B2B ordering experience with verification, MOQ, tiered pricing, quotes and repeat orders.
3. Make the catalogue, pricing, stock, orders, offers and delivery settings administrable without frontend code changes.
4. Establish a fast, accessible, SEO-ready foundation that can grow without rework.

## 2. Users

| User | Primary needs | Status |
| --- | --- | --- |
| B2C customer | Discover products, customise cakes, order for delivery, track status. | Confirmed |
| B2C gift buyer | Choose a premium product and delivery slot for someone else. | Assumed; validate |
| B2B buyer | Register, verify the business, see wholesale prices/MOQ, order in bulk, request quotes, repeat orders. | Confirmed |
| BAKINFY staff | Manage catalogue, prices, stock, orders, offers and delivery settings. | Confirmed |
| BAKINFY admin | Control access, visibility and operational settings. | Implied; roles TBD |

## 3. Phase boundaries

- **Phase 1 — Foundation (current):** repository inspection, documentation, design tokens, minimal brand shell, setup and verification. No storefront features.
- **Later phases:** proposed sequence is B2C discovery → cart/checkout/delivery → B2B → admin → hardening/launch. The exact sequence and dependencies are TBD until approved.

Do not implement a later phase inside the current phase.

## 4. B2C functional requirements

| ID | Requirement | Status / notes |
| --- | --- | --- |
| B2C-01 | Browse a curated product catalogue. | Confirmed |
| B2C-02 | Browse categories and filter/sort products. | Confirmed; filter set TBD |
| B2C-03 | View product detail with images, description, variants, price and availability. | Confirmed; fields TBD |
| B2C-04 | Customise cakes (for example size, flavour, message, reference image). | Confirmed capability; option set, pricing and validation TBD |
| B2C-05 | Add products to a cart and adjust quantities. | Confirmed |
| B2C-06 | Select an available delivery slot. | Confirmed capability; zones, cut-off, lead time and capacity TBD |
| B2C-07 | Complete checkout with contact and delivery details. | Confirmed; required fields TBD |
| B2C-08 | Pay online. | Razorpay planned; payment methods and flow TBD |
| B2C-09 | Receive order confirmation and track status. | Confirmed; notification channels TBD |
| B2C-10 | Create an account, sign in and view order history. | TBD: guest checkout and account necessity are unresolved |
| B2C-11 | Apply/administer offers. | Offers are an admin requirement; B2C eligibility rules TBD |
| B2C-12 | Read delivery, refund, privacy and terms policies. | Required pages; content TBD |
| B2C-13 | Contact support. | Confirmed need; channel and hours TBD |

## 5. B2B functional requirements

| ID | Requirement | Status / notes |
| --- | --- | --- |
| B2B-01 | Register a business account. | Confirmed; required fields TBD |
| B2B-02 | Submit and complete business verification. | Confirmed; criteria, documents and review SLA TBD |
| B2B-03 | Access a wholesale-only catalogue and prices. | Confirmed; visibility rules TBD |
| B2B-04 | Enforce minimum order quantities. | Confirmed; MOQ values and scope (product/variant/order) TBD |
| B2B-05 | Apply tiered pricing. | Confirmed; tier thresholds and values TBD |
| B2B-06 | Place bulk orders. | Confirmed |
| B2B-07 | Request a quote for custom or large orders. | Confirmed; fields, validity and response process TBD |
| B2B-08 | Repeat a previous order. | Confirmed; availability and price revalidation required |
| B2B-09 | Manage business users and roles. | TBD |
| B2B-10 | View invoices, credit terms and payment status. | TBD |
| B2B-11 | Receive order confirmations and status updates. | Confirmed need; channels TBD |

## 6. Admin requirements

| ID | Requirement | Status / notes |
| --- | --- | --- |
| ADM-01 | Create, edit, archive and publish products. | Confirmed |
| ADM-02 | Manage categories and product placement. | Confirmed |
| ADM-03 | Manage variants and variant-level data. | Confirmed; variant model TBD |
| ADM-04 | Manage B2C and B2B prices. | Confirmed; approval workflow TBD |
| ADM-05 | Upload, order and remove images. | Confirmed; storage provider TBD |
| ADM-06 | Manage stock and availability. | Confirmed; reservation rules TBD |
| ADM-07 | Control B2C and B2B visibility independently. | Confirmed |
| ADM-08 | View, update and fulfil orders. | Confirmed; status model TBD |
| ADM-09 | Create and manage offers. | Confirmed; offer types TBD |
| ADM-10 | Configure delivery zones, slots and settings. | Confirmed; policy values TBD |
| ADM-11 | Review B2B verification applications. | Implied by verification requirement; workflow TBD |
| ADM-12 | Manage roles, permissions and audit history. | TBD; required before multi-staff use |
| ADM-13 | Manage policy and content pages. | TBD |

## 7. Cross-cutting requirements

- **Data-driven catalogue:** no prices, stock, SKUs, MOQ values or B2B tiers hardcoded in presentation components.
- **Channel isolation:** B2B prices and catalogue visibility must never leak into B2C responses or UI.
- **Accessibility:** target WCAG 2.2 AA.
- **Responsive:** mobile-first; all critical flows usable at 320px and on touch devices.
- **Performance:** target Core Web Vitals p75 LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 once measurable.
- **Security:** server-side authorisation, input validation, no secrets in client bundles, no service-role credentials in the browser.
- **SEO:** indexable public catalogue/content; private cart, checkout, account, order, B2B and admin routes excluded.
- **Observability:** analytics, error tracking and consent are TBD.
- **Notifications:** email/WhatsApp/SMS providers are TBD; never present an unsent notification as sent.

## 8. Out of scope for Phase 1

- Homepage and full storefront design.
- Catalogue, product detail, cart, checkout, delivery slots and payments.
- Authentication, accounts and B2B verification.
- Admin UI and CRUD.
- Supabase, Razorpay, storage, email/WhatsApp and analytics integrations.
- Invented catalogue, prices, testimonials, certifications or policies.

## 9. Open questions

1. Which B2C products, categories, variants and customisation options exist?
2. What are the actual prices, taxes, delivery charges and minimum order values?
3. What are the delivery zones, slot windows, cut-off times and lead times?
4. What are the B2B verification criteria, MOQ values, tier thresholds and quote validity?
5. Is guest checkout allowed, or is an account mandatory?
6. Which payment methods are supported beyond Razorpay?
7. What are the cancellation, refund and replacement policies?
8. Which notification channels are required at launch?
9. What legal/licensing and allergen information must be displayed?
10. Is Hindi required at launch, and is multi-language content authoring in scope?

## 10. Acceptance for this document

- Confirmed requirements are separated from assumptions.
- No business policy, price, SKU, MOQ or delivery value is invented.
- Every unresolved item is marked TBD and carried into the relevant planning document.
