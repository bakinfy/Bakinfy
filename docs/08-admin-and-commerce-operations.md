# 08 — Admin & Commerce Operations

> Planned internal operations. No Admin UI, commerce UI or backend exists. Commercial values are TBD and must not be invented. Admin is a separate application at `admin.bakinfy.com` using founder-approved root-level routes; `/admin/*` is not canonical.

## 1. Admin P0 modules

| Module | P0 responsibilities |
| --- | --- |
| Overview | Orders by channel/status, pending payment/processing, business applications, quotes awaiting response, location publication exceptions, availability exceptions. |
| Products | Create/edit/publish/archive; descriptions; media; variants; channel visibility; category; availability; verified ingredients/allergens. |
| Categories | CRUD, visibility, ordering, featured categories, category content/SEO. |
| Pricing | B2C base price; fixed B2B wholesale; quantity tiers; negotiated business overrides; validity/approval; price audit. |
| Orders | B2C/B2B queue, filters, detail, order/payment/fulfilment separation, status transitions, notes, audit. |
| Businesses | Application review, request information, approve/reject, suspend/reactivate, pricing assignment. |
| Quotes | B2C custom-cake enquiries and B2B quote requests; respond, set terms/validity, expire, accept/decline tracking, convert. |
| Customers | Support lookup with minimised PII. |
| Content | Homepage hero/banner, featured homepage sections, featured categories, category order, content pages, SEO fields, publish/unpublish. |
| Delivery | Zones, dates/slots, cutoff/notice, fees and active state; all values TBD. |
| Locations | Create/edit outlets, address, contact, hours, services, media, SEO; preview, publish/archive, ordering; values TBD. |
| Settings | Store, policy, SEO and operational settings. |
| Audit log | Sensitive action history. |

Coupons/promotions are **P1**. `/offers` is not part of P0 and must not be presented as live functionality.

## 2. Access and roles

Admin is a dedicated protected application at `admin.bakinfy.com`; it is not a route group inside Commerce or Corporate. Access is server-enforced and role-gated. Sign-in is a separate route at `/login`; there is no public admin registration. Proposed roles: `super_admin`, `catalogue_manager`, `order_manager`, `support`. The final permission matrix is TBD.

Admin uses a separate `admin-staff` audience and a host-scoped session. A customer or business session from Commerce is never accepted as staff authority, and Admin is never served on a public host. No blanket `.bakinfy.com` cookie is permitted.

Minimum principles:

- Least privilege; no shared accounts where avoidable.
- Unauthenticated Admin-host requests redirect to `admin.bakinfy.com/login` with a validated internal return path; failed/expired sessions do not reveal protected data.
- Business approval, price/override changes, order status changes, quote conversion, content/location publishing and settings changes require an authorised role.
- Sensitive actions require confirmation and an audit record with actor/time/reason.
- Admin routes are never public, indexable or linked from storefront/location navigation.
- Support access to customer/business data is minimised and audited.
- Admin is usable from 320px: collapsible navigation, single-column forms, record cards for lists and clearly labelled horizontal scrolling only for genuinely two-dimensional tables.
- Admin fetches operational data through the Admin facade; it does not reimplement pricing, order or payment logic.

## 3. Product lifecycle

`draft` → `published` → `archived`.

Publication minimums: name/slug, category, description, valid image or approved fallback, at least one active variant if variant-based, a valid price for every enabled channel, eggless flag, and an availability state. SKU is optional until assigned. Ingredients/allergens only when verified.

Publishing must fail safely with field-level errors. Archiving removes the product from public/B2B catalogues but does not mutate historical order snapshots.

## 4. Category and content operations

- Category create/edit with name, slug, description, image, visibility, sort order, featured status and SEO fields.
- Visibility and ordering control storefront and B2B catalogue navigation; changes invalidate public cache tags.
- Homepage hero/banner content, featured sections, featured categories, CTA targets and active windows are editable without code changes.
- Content pages support structured blocks, SEO fields and draft/published states; no raw untrusted HTML.
- Preview before publish. Publishing invalidates the relevant public cache; private/admin pages are never cached publicly.
- Do not hardcode catalogue prices, featured products, category lists or promotional copy in presentation components.

## 5. Pricing operations

Admins manage:

- B2C fixed prices.
- Fixed B2B wholesale prices.
- B2B quantity tiers and boundaries.
- Customer-specific negotiated overrides.
- Validity windows and approval metadata.

**CONFIRMED B2B price precedence:** active negotiated business override > applicable quantity tier > base wholesale. Only one source applies; sources do not stack. The resolver validates business, variant, validity dates, quantity and channel server-side; an out-of-window or inapplicable override is ignored and the next eligible source is evaluated.

The admin UI must show the applied source and validity, prevent overlapping active tiers/overrides, and reject configurations that would silently stack or create ambiguous pricing. No tier, MOQ, price or discount value may be seeded as if real.

Sensitive price changes are audited. Orders snapshot applied prices and source so later edits do not rewrite history. Accepted quotes snapshot their own terms. GST/tax treatment, rounding, currency display and invoice fields are TBD.

## 6. Variants, availability and inventory

- Variant labels/attributes and active state are editable; SKU remains optional until assigned.
- B2C/B2B visibility is independent per product; B2B access additionally requires an approved business.
- The inventory/availability model is TBD. A simple admin-controlled availability state is safer than fake stock counts.
- If inventory is introduced, define made-to-order vs ready-stock, reservation timing, capacity and waste handling before implementation.
- Never show a stock count or “only X left” claim without a real, approved inventory model.

## 7. Fulfilment and delivery configuration

Configurable delivery date/time selection is P0, but only admin-configured valid dates and slots may be shown. Admin must be able to configure (values TBD):

- serviceable areas/PIN rules;
- delivery or pickup;
- fees and order minimums;
- operating hours, slot length and cutoff;
- advance notice, holidays and same-day rules;
- capacity (advanced allocation P1).

Do not enable checkout until a valid fulfilment method is configured. If no slot is valid, the customer must be told, not shown an invented one. Advanced capacity-aware allocation and route optimisation are P1/later.

## 7A. Locations operations

Admin manages the source records for the public Locations application. Company-owned and franchise-operated physical outlets use the same model with an `outlet_type` classification; franchise applications, franchisee accounts, territory management and franchise-management portals are not part of P0.

Required operation set:

- list/filter outlets by publication state, city and outlet type;
- create/edit a draft;
- set display name, slug, outlet type, address, contact channels, hours, services, accessibility notes and optional coordinates/directions;
- attach approved media with alt text and ordering;
- set SEO fields, featured state and display order;
- preview the public record, including draft preview without exposing it to anonymous traffic;
- publish, unpublish/archive and reopen only through an audited action;
- confirm cache invalidation and public-link propagation after publication changes.

Publication minimums: display name, unique slug, `outlet_type` classification, complete address and city, approved contact channel where one is claimed, hours state (including an explicit “hours not published” state if hours are genuinely unavailable), at least one approved service or an explicit services-not-published state, and approved media/SEO where required. Opening hours, services, accessibility, coordinates and city coverage are TBD until founder-supplied values exist; never infer them from delivery configuration or another outlet. No outlet record is seeded as real.

A public outlet page must not promise delivery or pickup. Commerce checkout resolves serviceability. City pages are created only for approved cities with at least one published outlet. Archiving removes the outlet and any now-empty city page from public navigation without rewriting historical records.

Publishing/archiving is audited and invalidates only the Locations cache and approved outlet/city links. It does not flush Commerce catalogue, Admin or Corporate caches.

## 8. Orders

Order status, payment status and fulfilment status are separate.

**Order status:** `pending_payment`, `confirmed`, `cancelled`, `completed`.
**Payment status:** `not_started`, `pending`, `authorized`, `paid`, `failed`, `cancelled`, `refund_pending`, `partially_refunded`, `refunded`.
**Fulfilment status:** `not_started`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `picked_up`, `cancelled`.

Admin order detail should show: channel, customer/business, line snapshots, address/delivery snapshot, selected slot, totals, payment attempts, provider references, all three statuses, status history and notes.

Rules:

- `pending_payment → confirmed` only after a server-verified `paid` payment; `pending_payment`/`confirmed → cancelled` only under approved cancellation rules; `confirmed → completed` when fulfilment reaches `delivered` or `picked_up`.
- Delivery uses `ready → out_for_delivery → delivered`; pickup uses `ready → picked_up`. `delivered`, `picked_up` and `cancelled` are terminal fulfilment states.
- Validate transitions server-side; record actor/time/reason.
- Payment and fulfilment changes are independent; a paid order can still be cancelled before fulfilment only where policy permits.
- Payment state is derived from verified provider events and is not manually set to `paid`. `authorized` is not confirmation.
- A failed payment retry creates/reuses an attempt and must not overwrite an earlier successful attempt.
- Refunds and cancellation policy are TBD; audited when implemented. Do not infer refund eligibility.
- A client redirect or screenshot is not proof of payment.
- Orders are never hard-deleted.

## 9. B2B applications and accounts

Workflow: `submitted` → `under_review` → `approved` / `rejected` / `needs_information`.

Admin can request missing information, approve/reject, record a reason, assign permitted pricing, and suspend/reactivate access. Approval and pricing changes are audited. Only approved businesses access protected catalogue/prices/quotes/orders. GSTIN/documents are TBD and must not be required by default.

## 10. Quotes and custom cakes

A single quote queue covers:

- B2C custom-cake enquiries.
- B2B bulk/quote requests.

States are `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`.

Admin actions: review request details/date/notes/reference image; move `submitted → under_review`; request missing information (`needs_information`); prepare quoted lines, terms and validity (`quoted`); record a staff decline or expiry; preserve customer decline/withdrawal; convert only an `accepted` quote to an order preserving the snapshotted quoted terms (`converted_to_order`). Accepted, declined, expired, withdrawn and converted quotes cannot be silently repriced or re-accepted.

Lead time, deposit, production capacity, validity and cancellation rules are TBD. Direct custom-cake add-to-cart purchase is deferred. A quote acceptance is not payment confirmation and does not itself create a paid order.

## 11. Dashboard and reporting

Show operational signals, not vanity metrics:

- orders by channel, order status, payment state and fulfilment state;
- pending payment/processing;
- pending business applications;
- quotes by state, including `needs_information`, `quoted` and expiring;
- availability/slot exceptions;
- location drafts awaiting publication, published outlets by city and location publication errors;
- recent sensitive audit events.

Revenue reporting must distinguish paid/refunded/cancelled and must not treat unpaid orders as revenue. Tax, discount and reporting rules are TBD.

## 12. Audit and retention

Audit at minimum: product/category/content publication, price/tier/override changes, business approval/rejection/suspension, quote response/conversion, order status changes, payment/refund actions, location create/edit/publish/archive and settings. Store actor, action, entity, safe diff/metadata, request ID, reason and timestamp. Do not store secrets or full payment payloads in audit logs. Retention and PII deletion policy are TBD.

## 13. Operational gaps

Founder approval is still required for the exact admin role matrix, GST/tax treatment, inventory model, delivery areas/fees/cutoffs/slots, quote validity/deposits, refund/cancellation policy, notification providers, audit retention, location hours/services/city coverage and the Admin host/path alias decision. Price precedence, separate order/payment/fulfilment states, Razorpay selection, admin 320px support, the four-application topology and host-scoped sessions are confirmed or proposed as recorded in `docs/24`–`docs/27`. These items are tracked in `docs/13-open-decisions-and-assumptions.md`.
