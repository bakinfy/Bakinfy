# 06 — Database & Data Model

**Logical proposal only.** Review and approve before creating physical migrations.

## Principles
UUID keys proposed; UTC timestamps rendered in Asia/Kolkata; money as integer paise + ISO currency `INR`; FK/check/unique constraints; immutable order snapshots; soft archive where history matters; audit sensitive changes; minimise personal data.

## Proposed entities and important fields
- `profiles`: auth user ID, display name, phone, timestamps.
- `customer_addresses`: customer, recipient, phone, address lines, landmark, city/state/postal code/country, default flag.
- `businesses`: business name/type, contact person, email/phone, address, application status, approved_at/by.
- `business_members`: business_id, user_id, membership role; unique pair.
- `categories`: name, slug unique, description, image, sort order, visibility.
- `products`: name, slug, descriptions, category, eggless flag, draft/published/archived, B2C/B2B enabled, custom-order flag, verified ingredients/allergens, timestamps.
- `product_media`: product, asset reference, alt text, sort order, primary flag.
- `product_variants`: product, label, nullable SKU, controlled attributes, active/sort order.
- `price_lists`: name, channel, currency, active/valid dates.
- `variant_prices`: variant, price list, unit amount in paise, validity/uniqueness constraints.
- `business_price_overrides`: business, variant, amount, validity, approver.
- `quantity_price_tiers`: variant/product scope, price list, min/max quantity, unit amount; prevent overlap.
- `product_order_rules`: variant, channel, MOQ, quantity step, max quantity, optional lead time.
- `inventory_items` (optional): variant, location (one central kitchen), on-hand/reserved quantities, availability mode. Inventory model TBD.
- `carts` and `cart_items`: owner/session/business, channel, variant, quantity, customisation. Cart is not price authority.
- `orders`: public opaque reference, customer/business, channel, order status, payment status, amounts in paise, currency, fulfilment details, address snapshot, timestamps.
- `order_items`: product/variant references plus name/variant/SKU/price snapshots, quantity, line total, validated customisation snapshot.
- `payment_attempts`: order, provider IDs, amount/currency/status, event IDs, verification timestamps. Never store card data.
- `business_applications`: submitted details, status, reviewer and timestamps; separate from businesses if application history needed.
- `quote_requests`, `quote_items`, `quotes`: business, requested items/qty, quoted terms, validity, status, acceptance and conversion.
- `delivery_zones`, `delivery_slots`: serviceability, windows, capacity/reservations; only after policies defined.
- `audit_logs`: actor, action, entity, safe metadata, timestamp.
- `content_pages`, `homepage_sections`, `promotions`: validated structured editable content.

## Relationships
Category 1:N Products; Product 1:N Media/Variants; Variant 1:N prices/tiers/rules; Business N:M Users through memberships; Customer 1:N addresses/orders; Order 1:N items/payment attempts; Business 1:N overrides/quotes/orders.

## Security / RLS
If Supabase is used, enable RLS on exposed tables; default deny. Public reads only published public catalogue. Customers access own records. Business members access only authorised business records. Admin permissions checked server-side. Never expose service-role key. Test anonymous/customer/unapproved/approved/admin personas.

## Index candidates
Unique slug; product status/category/channel; category sort; variant product; active price lookup; orders by customer/business/status/time; unique payment provider IDs/events; applications/quotes by status and business.

## Migration rules
Versioned reviewed migrations; backup before risky production migration; no destructive production changes without approval; synthetic demo data only; never seed fake live products/prices.
