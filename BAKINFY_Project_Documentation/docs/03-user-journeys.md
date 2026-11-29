# 03 — User Journeys

## B2C browse-to-order
Home → category/search → product → select variant/quantity → cart → checkout → validate contact/address/serviceability → server recalculates total → pending order/payment → Razorpay → server verifies payment/webhook → confirmed order → secure order view.

Failure handling:
- Product unavailable: explain and allow removal.
- Price changed: show updated price and require confirmation.
- Address out of area: block checkout with clear message.
- Slot unavailable: request another valid slot; never silently substitute.
- Payment failure: preserve recoverable state and offer retry.
- Duplicate callback: process once.

## B2B onboarding
Wholesale page → application form → submit → `submitted` → admin review → approve/reject/request information → notify via configured provider → approved account gets authorised access. Unapproved/suspended users must not see protected prices.

## B2B ordering
Approved business → wholesale catalogue → server-resolved price → quantity/MOQ validation → bulk cart → revalidation → order or quote request → admin processing → order history/repeat order. Repeat orders must use current price/availability, not blindly reuse historical pricing.

## Quote
Business submits products/quantities/date/notes → request saved → admin quotes with terms/validity → business accepts/declines → accepted quote converts to order preserving quoted terms. Validity and negotiation policy TBD.

## Custom cake enquiry
Customer submits event/date/size/flavour/design notes/reference image (if enabled) → enquiry → admin checks feasibility → quote → customer accepts → deposit/payment workflow only after approved policy. Do not promise unconfirmed lead times.

## Admin product workflow
Admin draft → set category/content/media/variants/prices/channel visibility → preview → publish → public catalogue reflects only eligible published data. Historical order snapshots remain unchanged.

## Order lifecycle
Keep payment and fulfilment statuses separate. Proposed fulfilment states: placed, confirmed, preparing, ready, out_for_delivery, completed, cancelled. Validate transitions and record actor/time/reason. Exact lifecycle needs founder approval.

## Universal states
Loading, empty, validation error, server/network error, permission denied, not found, success and stale/expired states where relevant.
