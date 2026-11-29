# 06 — Database & Data Model

> Logical proposal only. No schema or migrations exist. Review and approve before physical migrations. The UDE target is **one central PostgreSQL database** serving one modular-monolith backend; no application gets its own database.

## 1. Principles

- One central PostgreSQL database (**Supabase Pro PostgreSQL** in Mumbai `ap-south-1`, **Accepted with conditions in `ADR-008` [2026-11-25]**; Supabase Studio for operational inspection only, Prisma Migrate exclusive for DDL, daily 7d backups accepted with ~24h potential RPO, PITR not enabled at launch; no Neon; **pre-implementation validation gates remain open and provisioning is NOT authorized**) is the system of record for catalogue, pricing, content, orders, payments, quotes, businesses and locations.
- Table/schema ownership follows the backend module boundaries in §14. One owner per table; no cross-module writes.
- UUID primary keys; `created_at`/`updated_at` on mutable tables; UTC timestamps rendered in Asia/Kolkata.
- Money is stored as integer paise with an explicit ISO currency (`INR`). Never use floating point.
- Use foreign-key, check and unique constraints; immutable order snapshots; soft archive where history matters.
- Enforce RLS on every table exposed through the API; default deny. Backend authorisation remains mandatory.
- Never expose the database or the service-role key to a frontend application.
- Frontend applications access data only through the backend contract. No application-specific schema, duplicate catalogue or separate B2B store.
- Minimise personal data; keep sensitive documents private; define retention/deletion before collecting them.
- No production data in development; seeds are synthetic and clearly labelled.

## 2. Identity and access

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `profiles` | App profile linked to `auth.users`; customer accounts are optional | `id`, `full_name`, `phone`, `email`, contact-verification timestamps, timestamps. Staff role separate from customer identity. |
| `customer_addresses` | Customer addresses | `id`, `profile_id`, recipient, phone, address lines, landmark, city, state, postal_code, country, `is_default`, timestamps. |
| `businesses` | B2B account | `id`, name, type, contact person, email, phone, address, `verification_status`, `approved_at`, `approved_by`, timestamps. |
| `business_members` | Users linked to a business | `business_id`, `profile_id`, membership role, active flag, timestamps; unique pair. Membership is rechecked on every protected request. |
| `business_applications` | Application/verification history | Submitted fields snapshot, status, reviewer, notes, requested-info reason, timestamps. Separates application history from the live account. |
| `staff_roles` | Admin role assignment | `profile_id`, role, scope, active flag, timestamps. Exact matrix TBD. Admin uses a separate staff audience and host-scoped session. |
| `guest_order_access_tokens` | Secure guest order access | `order_id`, token hash unique, verified contact channel, `recipient_verified_at`, `last_used_at`, `revoked_at`, expiry, timestamps. Plaintext tokens are never stored or logged. |
| Session/audience records | Identity issuer state | Opaque session/audience identifiers, subject, host audience, issued/expiry/revocation, rotation timestamps. No blanket `.bakinfy.com` session; exact store/schema TBD. |

Application statuses: `submitted`, `under_review`, `approved`, `rejected`, `needs_information`. Business access requires `approved` status plus an active membership; suspension/rejection removes protected access. GSTIN/documents are TBD and must not be required by default.

Guest checkout is confirmed and customer accounts are optional. A guest order is not readable from its public reference or order number alone: access requires a valid, unrevoked token bound to the order plus verification of the contact channel used on the order. A signed-in customer can read only their own orders. Corporate and Locations use no customer session at launch. Commerce and Admin sessions are host-scoped and audience-bound; a Commerce session is never valid on Admin. See `docs/27`.

## 3. Catalogue and content

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `categories` | Storefront/wholesale categories | `id`, name, slug unique, description, image, `sort_order`, `is_visible`, `is_featured`, SEO fields, timestamps. |
| `products` | Product master | `id`, name, slug unique, short/long description, `category_id`, `status` (`draft`/`published`/`archived`), `eggless`, `is_b2c_visible`, `is_b2b_visible`, custom-order flag, verified ingredients/allergens, SEO fields, timestamps. |
| `product_media` | Ordered gallery | `id`, `product_id`, storage key/URL, alt text, `sort_order`, `is_primary`, timestamps. |
| `product_variants` | Purchasable variant | `id`, `product_id`, label, nullable SKU, controlled attributes, `is_active`, `sort_order`, timestamps. |
| `product_order_rules` | Channel selling rules | Variant/product, channel, MOQ, quantity step, max quantity, optional lead time; values TBD. |
| `inventory_items` (optional) | Availability/stock by variant | Variant, location (one central kitchen initially), on-hand/reserved quantities, availability mode, timestamps. Model TBD; do not build fake stock counts. |
| `content_pages` | Editable public policy/content pages | Slug unique, title, body/structured blocks, SEO fields, publication status, published_at, timestamps. |
| `homepage_sections` | Ordered homepage blocks | Key/type, heading, body, media, CTA, featured category/product references, `sort_order`, active window, timestamps. |
| `featured_categories` | Explicit homepage/category merchandising | Category, placement, `sort_order`, active window. Could be modelled through `homepage_sections`; final shape TBD. |

Content is structured and validated. Do not store executable markup or unapproved claims. Publishing a product/content change invalidates the relevant public cache tag.

## 4. Pricing

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `price_lists` | Channel/currency price set | Name, channel (`b2c`/`b2b`), currency, active/valid dates. |
| `variant_prices` | Fixed price | Variant, price list, unit amount in paise, validity, unique active constraint. |
| `quantity_price_tiers` | B2B quantity tiers | Variant/product scope, price list, min/max quantity, unit amount; prevent overlaps. Values TBD. |
| `business_price_overrides` | Negotiated price | Business, variant, amount, validity, approver, reason, timestamps. |

Quoted prices are stored in `quote_items` (§8), not in the general live price lists.

### Confirmed B2B price precedence

The precedence is **confirmed**: active customer-specific negotiated override > applicable quantity tier > base wholesale price. B2C uses the applicable B2C price. Only one source applies; sources do not stack. The resolver validates business, variant, validity dates, quantity and channel server-side before applying a source. An override outside its validity window or outside the applicable scope is ignored and the next eligible source is evaluated. Precedence is a single documented policy, not scattered conditionals. No tier boundary, MOQ, override amount or rounding rule may be invented.

Orders snapshot the applied unit price, rule/source label and line total. Historical orders are not recalculated from current prices. Tax-inclusive/exclusive display, GST rates, invoice fields and rounding remain TBD.

## 5. Cart and orders

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `carts` | Persistent cart if approved | Owner (profile/session/business), channel, status, timestamps. Persistence model TBD. |
| `cart_items` | Cart line intent | Cart, variant, quantity, optional validated customisation, timestamps. Cart is not a price authority. |
| `orders` | Order header | `id`, public opaque reference, channel, optional profile/business, `order_status`, `payment_status`, `fulfilment_status`, source quote (nullable), amounts in paise, currency, fulfilment details, address snapshot, timestamps. |
| `order_items` | Immutable line snapshots | Order, nullable product/variant references, name/variant/SKU snapshots, unit price, quantity, applied pricing source, terms snapshot where quoted, line total, validated options snapshot. |
| `order_status_history` | Status audit | Order, status kind (`order`/`payment`/`fulfilment`), from/to, actor, reason, safe provider/idempotency context, timestamp. |
| `order_delivery` | Delivery details snapshot | Order, address snapshot, zone/slot reference, requested window, instructions, delivery status. |

Public order references are non-guessable and separate from database IDs. Order, payment and fulfilment statuses are separate columns and separate transition histories. Do not cascade-delete orders.

**Order status:** `pending_payment`, `confirmed`, `cancelled`, `completed`.
Valid transitions: `pending_payment → confirmed` only after a verified `paid` payment; `pending_payment`/`confirmed → cancelled` only under approved cancellation rules; `confirmed → completed` when fulfilment reaches `delivered` or `picked_up`. `cancelled` and `completed` are terminal. `pending_payment` cannot jump directly to `completed`.

**Payment status:** `not_started`, `pending`, `authorized`, `paid`, `failed`, `cancelled`, `refund_pending`, `partially_refunded`, `refunded`.
Valid transitions include `not_started → pending`, `pending → authorized`, `pending → paid`, `pending → failed`, `pending → cancelled`, `authorized → paid`, `authorized → cancelled` on void/authorisation expiry, `paid → refund_pending` under approved refund policy, `refund_pending → partially_refunded`/`refunded`, and `failed`/`cancelled → pending` for a new attempt. A retry must not overwrite a prior `paid` or successful attempt. `authorized` does not confirm an order.

**Fulfilment status:** `not_started`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `picked_up`, `cancelled`.
Valid transitions: `not_started → preparing`, `preparing → ready`, delivery `ready → out_for_delivery → delivered`, pickup `ready → picked_up`, and cancellation from a non-terminal state only under approved cancellation rules. `delivered`, `picked_up` and `cancelled` are terminal.

Record actor, time, reason and idempotency context for sensitive changes. Cancellation windows, refund eligibility and policy values remain TBD.

## 6. Payments

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `payment_attempts` | One attempt per payment try | `order_id`, provider (`razorpay`), provider_order_id, provider_payment_id, amount, currency, attempt status (`not_started`/`pending`/`authorized`/`paid`/`failed`/`cancelled`), failure code/message, idempotency_key unique, created/updated timestamps. Never store card/CVV/bank credentials. |
| `payment_webhook_events` | Provider event ledger | provider, provider_event_id unique, event_type, payload hash/safe metadata, received_at, processed_at, processing_status, error summary. Enables idempotency and replay handling. |
| `refunds` | Refund records, later phase/policy | Payment/order, provider refund ID, amount, status, reason, actor, timestamps. Policy TBD. |

Rules:

- Server creates the provider order; client-submitted amount is never trusted.
- Verify signature and webhook against the raw body as required by Razorpay.
- Use unique `provider_event_id` and an idempotency key to prevent duplicate payment/order creation.
- Treat webhook delivery as at-least-once; handle repeats and out-of-order events.
- Record `authorized` separately from `paid`. An authorised payment does not confirm the order; confirmation requires verified capture/paid state under the approved payment flow.
- A client redirect is not proof of payment; only verified server state confirms `paid`.
- A failed retry creates or reuses a distinct attempt and must not overwrite an earlier successful attempt or a `paid` order.
- Amount/currency/order mapping must match; mismatch is a security event.
- Refunds follow approved policy and are recorded separately; do not infer eligibility.
- Do not log full payment payloads or secrets.

## 7. Delivery and capacity

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `delivery_zones` | Service areas | Name, PIN-code/area rules, fee (TBD), active flag, timestamps. Values TBD. |
| `delivery_slots` | Configured windows | Zone, date, start/end, capacity (optional), cutoff, availability, timestamps. Only configured valid slots are selectable. |
| `delivery_settings` | Operating policy | Cutoff, advance notice, slot length, holidays, same-day rules, fees; all values TBD. |
| `slot_reservations` (P1/optional) | Capacity allocation | Slot, order/cart, quantity, expiry. Advanced capacity-aware allocation is P1; do not imply live capacity before it exists. |

P0 requires configurable date/time **selection against admin-configured valid slots**, not advanced allocation. If no valid slot exists, checkout must say so rather than invent availability.

## 7A. Locations and outlets

Locations is a first-class public application fed by Admin-managed records. It supports company-owned and franchise outlets through the same model. It does not model franchise applications, franchisee accounts, territory sales or multi-outlet order routing.

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `outlets` | Public outlet record | `id`, unique slug, display name, `outlet_type` (`company_owned`/`franchise_operated`), publication status (`draft`/`published`/`archived`), short description, address, city/state/postal code/country, optional latitude/longitude, approved public phone/email, `sort_order`, featured flag, SEO fields, published/archived timestamps. No record is seeded as real without founder-supplied data. |
| `outlet_addresses` | Normalised address history | Outlet, address lines, landmark, city, state, postal code, country, directions text, timestamps. Exact physical schema TBD; a single embedded address is acceptable if history is not required. |
| `outlet_hours` | Published opening hours | Outlet, weekday/date range, open/close times, timezone (`Asia/Kolkata`), closure note. Values TBD; no implied 24-hour or kitchen hours. |
| `outlet_services` | Configured service labels | Outlet, approved service code/label, publication flag, customer-facing note. Must not claim delivery coverage or pickup availability that Commerce has not validated. |
| `outlet_media` | Outlet images | Outlet, storage key/URL, alt text, sort order, primary flag, timestamps. Licensed/approved media only. |
| `city_pages` | Approved city/area landing pages | Unique city slug, display name, approved intro copy, SEO fields, publication status, published timestamp. A city page is public only with at least one published outlet. |

### Publication rules

- Public reads return only `published` outlets and approved city pages. `draft` and `archived` records return safe not-found.
- Required publish fields include display name, slug, outlet type, address, city, contact channel where approved, hours state and at least one approved service or an explicit “services not published” state.
- Opening hours, phone/email, services, accessibility notes and coordinates are never inferred from Commerce, the central kitchen or another outlet. Unconfigured values are omitted or labelled not published.
- A Locations page never promises delivery/pickup. Commerce Fulfilment resolves serviceability at checkout.
- Publication/archive is audited, invalidates the Locations cache and must propagate to outlet/city links. It does not require a Commerce catalogue cache flush.
- City pages are not doorway pages. Create one only for an approved served city with a published outlet; otherwise return not-found and omit the link.
- Location records contain business contact details only; do not store franchisee personal documents or staff PII here.
- No physical outlet record, address, city coverage, opening hour, service label or contact detail is invented or seeded as live. All values remain TBD until supplied and published through Admin.

## 8. B2B quotes and custom cakes

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `quote_requests` | Intake | Channel/customer/business, type (`b2c_custom_cake`/`b2b`), event/requested date, notes, timestamps. |
| `quote_request_items` | Requested lines | Request, product/variant (nullable for custom cake), requested quantity/size/flavour, notes, optional reference media. |
| `quotes` | Current quote document and response | Request, quoted lines/terms, subtotal/tax/delivery/total, validity, status, responder, `terms_snapshot`, `accepted_at`, `accepted_by`, `converted_order_id`, terminal timestamps. |
| `quote_items` | Quoted line detail | Quote, description, quantity, unit price, line total, and a copy of the applicable accepted terms. |
| `quote_access_tokens` | Secure guest quote links | Quote, token hash unique, intended recipient/contact channel, expiry, `recipient_verified_at`, `last_used_at`, `revoked_at`, timestamps. Plaintext tokens are never stored or logged. |
| `quote_events` | Quote audit | Quote, actor, event, safe metadata, timestamp. |

**Quote statuses (confirmed):** `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn`, `converted_to_order`.

Valid transitions:

- `submitted → under_review` or `submitted → withdrawn`.
- `under_review → needs_information`, `under_review → quoted`, `under_review → declined` or `under_review → withdrawn`.
- `needs_information → under_review` or `needs_information → withdrawn`.
- `quoted → accepted`, `quoted → declined`, `quoted → expired` or `quoted → withdrawn`.
- `accepted → converted_to_order`.

`declined`, `expired`, `withdrawn` and `converted_to_order` are terminal. `accepted` is a stable decision state pending conversion, not payment. Acceptance requires recipient verification (or an authorised signed-in customer/business member) and records an immutable terms snapshot. Conversion preserves the snapshot and is idempotent. A B2C custom-cake enquiry must never create an instant-purchase order. Lead time, deposit, capacity, quote validity and negotiation policy remain TBD.

## 9. Operations

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `settings` | Store/delivery/policy configuration | Typed key/value or dedicated settings tables; values TBD. |
| `audit_logs` | Sensitive actions | Actor, action, entity, safe before/after or diff, request ID, timestamp, reason. Retention TBD. |
| `notifications` | Outbound notification log | Channel, recipient, template, status, provider reference, timestamps. Providers/consent TBD. |

Audit at minimum: price/tier/override changes, product publish/archive, category visibility/order, content publish, business approval/rejection/suspension, quote response/conversion, order status changes, payment/refund actions, location create/edit/publish/archive and settings changes.

## 10. Relationships and constraints

- Category 1:N products; product 1:N media/variants/rules.
- Variant 1:N prices/tiers; business 1:N overrides.
- Business N:M profiles through memberships; a profile may belong to more than one business (TBD).
- Cart 1:N items; order 1:N items/payment attempts/status history.
- Quote request 1:N items; quote 1:N items/events/access tokens; accepted quote 0..1 order.
- City page 1:N published outlets through an approved city reference; outlet 1:N hours/services/media. A franchise outlet is not a separate account or tenant unless a future franchise module is approved.
- Order 1:N guest access tokens; token hash unique and revocable; quote access token hash unique and revocable.
- Unique: category slug, product slug, variant SKU when used, public order reference, provider event ID, idempotency key, active price-list/variant combination, quote access token hash, guest order access token hash, outlet slug and city-page slug.
- Checks: non-negative quantities/prices, valid date ranges, tier min/max consistency, no overlapping active tiers/overrides for the same scope, valid confirmed status values, one converted order per accepted quote, no published city page without a published outlet.
- Foreign keys restrict or soft-delete deliberately; never cascade-delete orders/payments/audit/quote/location history.

## 11. RLS and access policy

| Data | Public / guest | Customer | Approved B2B | Staff/admin |
| --- | --- | --- | --- | --- |
| Published B2C catalogue/content | Read | Read | Read | Manage |
| Published locations/city pages | Read | Read | Read | Manage |
| Draft/archived locations | Deny | Deny | Deny | Role-gated |
| B2B catalogue/prices | Deny | Deny | Read own business | Manage |
| Own profile/addresses | Deny | Read/write own | Read/write own | Support access TBD |
| Own orders | Deny; guest read only through verified secure token | Read own | Read own business orders | Manage |
| Quotes | Deny; guest quote read/act only through verified secure token | Own authorised quote | Own business quotes; active membership required | Manage |
| Quote/order access tokens | Deny | Deny | Deny | Revoke only |
| Business application | Deny | Own | Own business | Review |
| Admin tables/audit | Deny | Deny | Deny | Role-gated after `/login` |

Every policy needs allowed and denied tests, including order-number-only and quote-reference-only denial. RLS is defence in depth; server-side authorization remains mandatory. Never expose B2B prices, overrides, internal notes, tokens, unpublished products or private quote documents through public APIs or caches.

## 12. Index candidates

Unique slugs/public references/provider event IDs; `products(category_id, status, is_b2c_visible)`; `products(status, is_b2b_visible)`; `product_variants(product_id, is_active)`; active price lookup; `quantity_price_tiers(variant_id, min_quantity)`; `orders(profile_id, created_at)`, `orders(business_id, created_at)`, `orders(fulfilment_status)`, `orders(payment_status)`; `payment_attempts(order_id)`, `payment_webhook_events(provider_event_id)`; `delivery_slots(zone_id, date)`; `outlets(status, city, outlet_type)`, `outlet_hours(outlet_id, weekday)`, `city_pages(status, slug)`; `quotes(status, business_id)`; `audit_logs(entity, created_at)`.

Full-text/trigram/faceted search remains TBD. Add indexes only with query evidence.

## 13. Migration and seed rules

- Versioned, reviewed migrations; forward-only in production with a documented rollback/compensation plan.
- Backup before risky production changes; no destructive change without approval.
- Verify constraints and RLS after migration.
- Seed synthetic demo data only; never invent live SKUs, prices, MOQ values, tier boundaries, delivery fees, policies or outlet facts.
- No production data in development.

## 14. Module ownership and schema boundaries

One database cluster and one production database serve all four frontend applications through the backend. Table groups are owned by exactly one backend module. Physical schemas may be named per module or use a shared schema with table prefixes; the ownership rule is mandatory either way.

| Module | Owned table groups | May read | Must not write |
| --- | --- | --- | --- |
| Identity and access | `profiles`, `staff_roles`, session/audience records, capability tokens | Business membership status via contract | Catalogue, orders, payments, quotes, locations |
| Business accounts | `businesses`, `business_members`, `business_applications` | Identity profile reference, order/quote aggregates via read contract | Prices, carts, orders, payments, content |
| Catalogue | `categories`, `products`, `product_variants`, `product_media`, `product_order_rules`, optional `inventory_items` | Pricing summary through contract | Prices, carts, orders, payments, content |
| Pricing | `price_lists`, `variant_prices`, `quantity_price_tiers`, `business_price_overrides` | Catalogue variants/products, business eligibility | Catalogue master data, cart ownership, payments |
| Commerce | `carts`, `cart_items`, `orders`, `order_items`, `order_delivery`, `order_status_history` | Catalogue, pricing, fulfilment, identity/business membership | Catalogue/price master data, payment provider truth, content, locations |
| Payments | `payment_attempts`, `payment_webhook_events`, `refunds` | Order amount/currency via contract | Order lines, prices, fulfilment, customer profile |
| Fulfilment | `delivery_zones`, `delivery_slots`, `delivery_settings`, optional `slot_reservations` | Orders via contract | Order totals, catalogue, locations publication |
| Locations | `outlets`, `outlet_addresses`, `outlet_hours`, `outlet_services`, `outlet_media`, `city_pages` | Approved content/brand assets via contract | Product prices, delivery serviceability, orders, customer data |
| Quotes | `quote_requests`, `quote_request_items`, `quotes`, `quote_items`, `quote_access_tokens`, `quote_events` | Catalogue/pricing, business membership, order conversion contract | Orders (except through conversion use case), payments, catalogue |
| Content | `content_pages`, `homepage_sections`, `featured_categories`, SEO fields | Approved media metadata | Products, prices, orders, locations |
| Admin and audit | `audit_logs`, operational notes/read models | All domain data through read contracts | Domain master data except through the owning module |
| Notifications | `notifications`, provider delivery records | Domain event payloads via contract | Any business state |

### Application access

| Application | Database access | Allowed backend surface |
| --- | --- | --- |
| Corporate | None | Public catalogue overview/content/policy/location-link reads only |
| Commerce | None | Public catalogue, cart/checkout/order/payment, account, business and quote contracts |
| Admin | None | Permission-checked Admin facade over domain modules; audit |
| Locations | None | Published location/city reads only |
| Backend in-process jobs | Through backend modules/repositories | Notification, webhook retry, cache invalidation and reconciliation jobs inside the single backend service; no separate worker deployment initially |

No frontend connects directly to PostgreSQL. A read model may be materialised for performance, but it is owned by a module and refreshed through an idempotent, observable process. Cross-module reporting uses read-only views or backend report contracts, never direct app SQL.
