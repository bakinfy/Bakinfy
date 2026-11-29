# 08 — Admin & Commerce Operations

## Product lifecycle
Draft → Published → Archived. Publication minimums: name/slug, category, valid image or approved fallback, active variant if variant-based, valid price for enabled channel, description, eggless flag, availability state. SKU optional until assigned.

## Admin catalogue controls
Name/slug, descriptions, category, images/alt/order, variants/attributes, B2C/B2B visibility, retail/wholesale prices, quantity tiers, negotiated business prices, MOQ/quantity step, availability, verified ingredients/allergens, featured status and sort order.

## Pricing TBD
GST inclusive/exclusive, tax category/rates, rounding, tier boundaries/precedence, override precedence, validity, coupon stacking, delivery fee, quote validity and B2B payment terms. Do not hardcode assumptions.

## Production/inventory TBD
Made-to-order vs ready stock; raw material vs finished goods; daily capacity; product lead time; custom cake lead time; stock reservation; waste handling. A simple admin-controlled availability state is safer than fake stock counts.

## Fulfilment TBD
Serviceable PINs/areas, delivery/pickup, delivery charges/hours, slot length/capacity, same-day cutoff, advance notice, holidays, custom cake scheduling, order minimum/maximum. Do not enable checkout until a valid fulfilment method is configured.

## Order management
Payment and fulfilment status must be separate.
Proposed payment states: not_started, pending, paid, failed, cancelled, refund_pending, partially_refunded, refunded.
Proposed fulfilment states: placed, confirmed, preparing, ready, out_for_delivery, completed, cancelled.
Validate transitions; record actor/time/reason.

## B2B operations
Admin reviews application, requests info, approves/rejects, assigns permitted pricing, suspends/reactivates access and views orders/quotes. Only authorised roles can approve and change negotiated prices.

## Proposed admin roles
super_admin, catalogue_manager, order_manager, support. Founder must approve exact permission matrix.

## Dashboard
Orders by channel/status, pending payment/processing, pending business applications, quotes needing response and availability exceptions. Revenue reporting must account for paid/refunded status and tax/discount rules.
