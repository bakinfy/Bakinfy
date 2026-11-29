# 06 — Database Planning

> Status: conceptual. No schema or migrations exist yet. Table/field names are proposals and may change after requirements approval.

## 1. Principles

- Supabase PostgreSQL is the system of record for catalogue, pricing, stock, orders and B2B accounts.
- Money is stored as integer minor units (paise) with an explicit currency, never floating point.
- Timestamps are stored in UTC; business display timezone is Asia/Kolkata.
- Use UUID primary keys, `created_at` and `updated_at` on mutable tables.
- Store historical order snapshots; do not depend on current catalogue values for past orders.
- Enforce RLS on every table exposed through the API.
- Never expose the service-role key to the client.
- No production data in development; seeds must be clearly synthetic.

## 2. Core entities

### Identity and access

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `profiles` | App profile linked to `auth.users` | `id`, `full_name`, `phone`, `role`, timestamps. Role model TBD. |
| `addresses` | Customer/business addresses | `id`, `profile_id`/`business_id`, line fields, city, state, postcode, phone. Validation TBD. |
| `businesses` | B2B account | `id`, `name`, contact, GSTIN (if required), verification_status, timestamps. Required fields TBD. |
| `business_members` | Users linked to a business | `business_id`, `profile_id`, role. Roles TBD. |
| `business_verifications` | Verification submissions and decisions | `business_id`, status, document refs, reviewer, notes, timestamps. Criteria TBD. |

### Catalogue

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `categories` | Storefront/wholesale categories | `id`, `name`, `slug`, `description`, `image`, `sort_order`, `is_active`, SEO fields. |
| `products` | Product master | `id`, `name`, `slug`, `description`, `category_id`, `status`, `is_b2c_visible`, `is_b2b_visible`, timestamps. |
| `product_variants` | Purchasable variant | `id`, `product_id`, `name`, `sku` (TBD), attributes, `is_active`, timestamps. Variant model TBD. |
| `product_images` | Ordered gallery | `id`, `product_id`, storage key/URL, alt text, `sort_order`. |
| `product_customisations` | Allowed cake options | Product/option definitions and constraints. Option set, pricing impact and required fields TBD. |
| `b2b_price_tiers` | Wholesale tier pricing | `id`, `variant_id`, `min_quantity`, `unit_price_paise`, optional `max_quantity`. Values TBD. |
| `b2b_settings` | Wholesale rules per product/variant | MOQ, pack size, order increment. Values and scope TBD. |

### Inventory

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `inventory` | Stock by variant | `variant_id`, `quantity_available`, `reserved_quantity`, `low_stock_threshold`, timestamps. Reservation model TBD. |
| `inventory_movements` | Audit trail | `variant_id`, delta, reason, reference, actor, timestamp. Reasons TBD. |

### Orders and delivery

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `carts` / `cart_items` | Persistent cart if approved | Owner (profile/session), variant, quantity, customisation snapshot, timestamps. Persistence model TBD. |
| `orders` | Order header | `id`, public reference, channel (B2C/B2B), profile/business, status, subtotal, charges, tax, total, currency, payment status, timestamps. |
| `order_items` | Immutable line snapshots | `order_id`, product/variant IDs (nullable), name snapshot, variant snapshot, unit price, quantity, customisation snapshot, line total. |
| `order_status_history` | Status audit | `order_id`, from/to status, actor, note, timestamp. Status model TBD. |
| `delivery_zones` | Service areas | Name, postcode/pincode rules, charges, active flag. Values TBD. |
| `delivery_slots` | Available windows/capacity | Zone, date, start/end, capacity, cutoff. Values TBD. |
| `order_delivery` | Delivery details | Order, address snapshot, slot, instructions, status. |

### B2B quotes and offers

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `quotes` | Quote header | Business, status, validity, notes, totals, timestamps. Workflow TBD. |
| `quote_items` | Requested/responded lines | Variant, quantity, proposed unit price, line total. |
| `offers` | Promotions | Code/automatic, scope, conditions, value, start/end, active flag. Offer types TBD. |
| `offer_redemptions` | Usage tracking | Offer, order/customer, timestamp. Limits TBD. |

### Operations

| Entity | Purpose | Key fields / notes |
| --- | --- | --- |
| `settings` | Store/delivery/policy configuration | Key/value or typed table. Contents TBD. |
| `audit_logs` | Sensitive admin actions | Actor, action, entity, before/after or diff, timestamp. Retention TBD. |
| `notifications` | Outbound notification log | Channel, recipient, template, status, provider reference, timestamp. Providers TBD. |

## 3. Relationships and constraints

- `categories` 1→many `products`.
- `products` 1→many `product_variants`; prices/inventory/MOQ are variant-level unless requirements say otherwise.
- `products` 1→many `product_images`.
- `orders` 1→many `order_items`; `order_items` are snapshots and must not be recalculated from current products.
- `businesses` 1→many `business_members`; a profile may belong to more than one business (TBD).
- `quotes` 1→many `quote_items`; accepted quotes link to orders.
- Unique constraints: category slug, product slug, variant SKU (if used), offer code (if used), public order reference.
- Check constraints: non-negative quantities/prices, valid date ranges, tier min/max consistency.
- Foreign keys should restrict or soft-delete deliberately; do not cascade-delete orders.

## 4. Pricing model

- Store current B2C price on the variant (or a price table if price history is required — TBD).
- B2B tier prices are separate rows; never derive B2B prices in client code.
- A line total is computed server-side from quantity, applicable tier and approved customisation adjustments.
- Orders snapshot the applied unit price and total.
- Currency: INR. Tax-inclusive vs exclusive display, GST rates and invoice fields are TBD.

## 5. Visibility model

- `products.is_b2c_visible` and `products.is_b2b_visible` are independent.
- B2B visibility additionally requires an approved business.
- Draft/archived products are never public.
- Public queries must filter by active status and channel; do not rely on UI hiding.
- B2B prices must never appear in public API responses or cached pages.

## 6. RLS and access policy (proposed)

| Data | Public | Customer | Verified B2B | Staff/admin |
| --- | --- | --- | --- | --- |
| Active B2C catalogue | Read | Read | Read | Manage |
| B2B catalogue/prices | Deny | Deny | Read (own business) | Manage |
| Own profile/addresses | Deny | Read/write own | Read/write own | Support access TBD |
| Own orders | Deny | Read own | Read own business orders | Manage |
| Quotes | Deny | Deny | Read/write own business | Manage |
| Admin tables | Deny | Deny | Deny | Role-gated |

Every policy needs tests for allowed and denied access. RLS is not a substitute for server-side authorization checks.

## 7. Indexing and search

Candidate indexes:

- Unique slugs and public references.
- `products(category_id, status, is_b2c_visible)`.
- `product_variants(product_id, is_active)`.
- `orders(profile_id, created_at)`, `orders(business_id, created_at)`, `orders(status)`.
- `order_items(order_id)`.
- `b2b_price_tiers(variant_id, min_quantity)`.
- `delivery_slots(zone_id, date)`.
- `audit_logs(entity, created_at)`.

Full-text search, trigram search and faceted filtering are TBD. Do not add indexes without query evidence.

## 8. Migrations and seed data

- Use Supabase CLI migrations once the schema is approved.
- Migrations must be forward-only in production with a documented rollback/compensation plan.
- Seed data for local development must be synthetic and clearly labelled; never import real customer data.
- Do not invent production SKUs, prices, MOQ values or delivery rules in seeds.

## 9. Open data decisions

1. Variant/option model for cakes and customisations.
2. Guest checkout and cart persistence.
3. Inventory reservation during checkout.
4. Price history and scheduled price changes.
5. Tax/invoice fields and GST treatment.
6. Multi-location or single-kitchen operation.
7. Reviews/ratings (not in current scope).
8. Soft delete vs archive policy.
9. Audit retention and PII deletion policy.
10. Full-text/faceted search approach.
