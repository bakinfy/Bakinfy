# 03 — User Journeys

> Planned behaviour, not implemented functionality. Policy values, commercial values and availability rules marked TBD must be approved before implementation. Journey IDs map to `docs/01-product-requirements.md` and `docs/11-quality-assurance-and-testing.md`.

## 1. Journey principles

- Every journey works on a small touch screen and with a keyboard.
- Never hide required information behind hover-only interactions.
- Show progress, price changes and errors before the user commits.
- Do not invent urgency, scarcity, reviews, delivery promises or stock counts.
- Preserve user input across recoverable errors.
- Confirm destructive and payment actions explicitly.
- Server-side state is authoritative; browser state is a convenience only.
- B2C guest checkout is allowed and customer accounts are optional; an order number or reference alone never exposes order data.
- Guest order access requires a secure owner-issued token plus verification of the contact channel used on the order. Account holders see only their own orders.
- B2B pricing, ordering and quote details require an approved business account and active membership, enforced server-side.
- Admin sign-in is separate from public registration; there is no public admin registration.
- Private quote links use secure, unguessable, revocable tokens. Recipient identity is verified before quote details are revealed or accept/decline is enabled.
- The four applications are separate but share one brand. Corporate introduces and links; Commerce owns transactions; Locations owns outlet discovery; Admin is never linked publicly.
- Cross-application links are ordinary navigations to canonical hosts. They never carry a session token or private customer data in the URL.
- Locations renders published outlet facts only. Delivery or pickup availability is confirmed in Commerce checkout and is never inferred from an outlet page.

## 2. B2C discovery and browse-to-order — P0-B2C-01/02/03

**Entry points:** Corporate homepage link, `shop.bakinfy.com/shop`, category link, search result, shared product link and campaign link.

1. User lands on the Corporate homepage or `shop.bakinfy.com/shop`, `/categories/[slug]` or `/search` on Commerce.
2. User browses confirmed categories/products or searches using real catalogue attributes.
3. User applies supported filters/sorts; filter state is reflected in shareable query parameters.
4. User opens `/products/[slug]`.
5. User reviews images, description, verified eggless/dietary information, variants, price and availability.
6. User selects a valid variant and quantity.
7. User adds the product to the cart.
8. User reviews `/cart`, changes quantities or removes lines.
9. User proceeds to `/checkout` when the cart is valid.

**Success:** the cart contains the intended variant and quantity, and the server has revalidated price and availability.

**Failure handling:**

- Product unavailable: explain which line is affected and allow removal.
- Price changed: show the updated price and require confirmation before continuing.
- Invalid variant: reject on the server and explain the valid choices.
- Empty catalogue/search: offer categories or a broader query, not fabricated products.

## 3. B2C search — P0-SF-05 / P0-B2C-02

1. User opens `/search` or uses the header search.
2. User enters a query.
3. Results show published, B2C-eligible products only.
4. User filters/sorts and opens a result.
5. No-result state suggests browsing categories and correcting the query.

Searchable fields, ranking, synonyms, facets and analytics remain TBD; the search implementation must not expose draft/archived/B2B-only data.

## 4. B2C checkout, delivery date/time and payment — P0-B2C-04/05/06/07/10

1. User reviews `/cart` and may continue as a guest or sign in; an account is optional.
2. User enters contact and fulfilment details on `/checkout`.
3. The server validates input, serviceability and cart state.
4. User selects a delivery date and time slot. **Only admin-configured valid dates and slots are shown.** The selected slot is revalidated before payment and order confirmation.
5. The server recalculates item prices, subtotal, discounts (if an approved rule exists), tax, delivery fee and total. Client totals are display hints only.
6. The server creates/reuses an order in `pending_payment` and a `payment_attempt`; duplicate submissions are idempotent.
7. Razorpay checkout opens when the integration is configured. Razorpay is confirmed; sandbox is used first, with production configuration verified separately.
8. The server verifies the payment signature and/or webhook and records the appropriate payment state (`authorized`, `paid`, `failed` or `cancelled`). A verified `paid` state moves the order to `confirmed`; a redirect alone never does.
9. User sees `/order/confirmation/[reference]` and can open the owner-secured order detail. Guest access additionally requires a secure token and verification of the order contact channel.

**Failure handling:**

- Address/PIN out of area: block checkout with a clear message; do not reveal an unapproved service map.
- Slot unavailable: ask the user to choose another valid slot; never silently substitute.
- Price changed: show the updated total and require confirmation.
- Payment failed/cancelled: preserve cart/order context and allow a safe retry through a new `payment_attempt`. A failed retry never overwrites an earlier successful attempt.
- Duplicate callback/webhook: process once using the provider event ID and idempotency key.
- Browser closed after payment: the order remains recoverable by the owner through a secure token and verified contact channel; the client redirect alone is not proof of payment.
- Guest checkout is allowed and accounts are optional. An order number alone never exposes order information; a signed-in customer is authorised only for their own orders.

## 5. Custom cake enquiry and quote — P0-B2B-10 / P0-ADM-14

This is an enquiry and quotation journey, not direct custom-cake purchase.

1. User opens `/custom-cakes` from the homepage, navigation or a product/category page.
2. User reads that the request is an enquiry and that price/lead time are confirmed only in a quote. Guest customers may submit an enquiry.
3. User submits event date, size, flavour, design notes and an optional reference image if uploads are enabled.
4. The enquiry is stored as quote state `submitted` and appears in `/quotes`.
5. Admin moves it to `under_review`, may request more information (`needs_information`), and then responds with `quoted` terms containing price, inclusions and validity.
6. The customer opens the secure link at `/quotes/[secureToken]`. The unguessable, revocable token identifies the quote but does not authorise disclosure. The customer must verify the contact channel used on the enquiry before details are revealed or accept/decline is enabled.
7. A signed-in customer who is authorised for the quote may instead use `/account/quotes/[quoteId]`; a guest without a valid token cannot enumerate or open quote details.
8. The customer accepts or declines before expiry. Acceptance records the accepted terms and moves the quote to `accepted`; it is not payment confirmation.
9. Conversion to an order preserves snapshotted quoted prices and terms and moves the quote to `converted_to_order`. Deposit/payment and fulfilment follow the approved policy only.

**Failure handling:** missing required fields; unsupported date; upload rejected; invalid, revoked, expired or unauthorised quote link; recipient verification failure; quote expired; customer declines or withdraws; admin cannot fulfil. Token abuse is rate-limited and does not reveal whether a quote exists. Lead times, deposits, production capacity, quote validity and cancellation rules remain TBD.

## 6. B2B application and verification — P0-B2B-01/02/03

1. Visitor opens the public, indexable `/wholesale` landing page from Corporate or Commerce navigation.
2. Visitor reads eligibility, pricing model, MOQ/quote explanation and verification steps.
3. Visitor submits `/wholesale/register` with business name/type, contact person, email, phone, address/city/PIN and intended purchasing context.
4. Application status becomes `submitted`; the applicant sees `/wholesale/application-status`.
5. Admin reviews in `/businesses`, then approves, rejects or requests information.
6. Notification uses the configured provider; account/order state remains authoritative.
7. Approved business members access `/wholesale/catalogue` and `/business`.

**Failure handling:** duplicate application, invalid phone/email, rate-limited submission, missing information, rejection reason, suspension. GSTIN/documents are TBD and must not be required by default.

## 7. B2B ordering and pricing — P0-B2B-04/05/06/07/08/09

1. Approved business opens `/wholesale/catalogue`.
2. Catalogue shows only B2B-visible, published products and approved prices.
3. Server resolves the applicable price in the **CONFIRMED** order: active negotiated business override > applicable quantity tier > base wholesale. Only one source applies; they do not stack.
4. User selects variant and quantity; server validates business membership, variant, validity dates, quantity, channel and MOQ/quantity step.
5. User adds lines to `/wholesale/cart`; server revalidates before checkout.
6. User completes `/wholesale/checkout` with delivery/date-slot details.
7. Order is created with immutable line snapshots and separate order, payment and fulfilment statuses.

**Confirmed pricing rule:** the server validates business, variant, validity window, quantity and channel before applying the precedence above. No MOQ, tier boundary or price may be invented. Unapproved or suspended businesses must never see protected prices.

## 8. B2B quote — P0-B2B-10

1. Business submits items, quantities, requested date and notes from `/business/quotes` or a relevant catalogue/cart context.
2. Request is stored as quote state `submitted`; only an approved business member can see it.
3. Admin moves the quote through `under_review` and `needs_information` as required, then sends a `quoted` response with lines, terms and validity.
4. The approved business opens `/business/quotes/[quoteId]`. Membership and tenant scope are checked server-side on every request; a quote reference is not an access credential.
5. An authorised business member accepts or declines a valid quote. Acceptance requires explicit confirmation and records the accepted terms; it is not payment confirmation.
6. An accepted quote can convert to an order preserving snapshotted quoted prices and terms. Conversion is idempotent and moves the quote to `converted_to_order`.
7. Expired, declined, withdrawn and converted quotes cannot be accepted again; quote validity and negotiation rules remain TBD.

## 9. Repeat order — P0-B2B-11

1. Business opens a past order in `/business/orders/[id]`.
2. User chooses “repeat order”.
3. Server copies the item intent, then revalidates current publication, eligibility, MOQ, tier/override price and availability.
4. User reviews the updated cart/order. Historical pricing is not blindly reused.

## 10. Admin sign-in, product and content workflow — P0-ADM-01/03/04/05/06/07/08/15

**Sign-in:** an unauthenticated visit to the Admin host redirects to `admin.bakinfy.com/login` with a validated return path. Admin sign-in is separate from public customer/business registration; there is no public admin registration. Session expiry returns the staff member to sign-in without exposing the prior screen in the URL. The role/permission matrix remains TBD.

**Product:** draft → set category, descriptions, media/alt text, variants, B2C/B2B prices, tiers/overrides, channel visibility and availability → preview → publish. Publishing requires the approved minimum fields; historical orders are unchanged. Sensitive changes are audited.

**Homepage/content:** authorised staff edit the hero/banner, featured homepage sections, featured categories, category ordering and content pages. Preview before publish; public cache is invalidated by tag after publishing. No hardcoded catalogue or promotional content in presentation components.

## 11. Admin order and quote operations — P0-ADM-10/11/12/14

**Order:** order appears in `/orders`; staff filter by channel, order status, payment status and fulfilment status; open `/orders/[id]`; inspect snapshots and payment attempts; update permitted order/fulfilment states with a reason; audit actor/time. Payment status is verified from provider events and is not manually set to `paid`; refund actions are audited and remain TBD until policy approval. Order status is `pending_payment`, `confirmed`, `cancelled` or `completed`. Fulfilment is `not_started`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `picked_up` or `cancelled`; delivery uses `ready → out_for_delivery → delivered`, pickup uses `ready → picked_up`, and cancellation follows approved policy.

**Quote:** enquiry/request appears in `/quotes`; staff checks feasibility, moves it through `under_review`/`needs_information`, prepares a response with terms/validity (`quoted`), records customer decline/withdrawal/expiry and converts only an `accepted` quote to an order. Accepted terms are preserved. The exact notification channel is TBD.

## 12. Admin business verification — P0-ADM-13

Admin reviews the application, requests missing information, approves/rejects, assigns permitted pricing and can suspend/reactivate access. Approval and negotiated-price changes require an authorised role and an audit record.

## 13. Locations discovery and outlet detail — P0-LOC-01/02/03/04

**Entry points:** Corporate header/footer “Locations”, Commerce footer/outlet context, direct link, search engine result for a published city/outlet, and the Locations home page.

1. Visitor opens `locations.bakinfy.com` from Corporate, Commerce or a search result.
2. Visitor sees only published outlets and approved city/area links. No price, cart, account or delivery promise is shown.
3. Visitor searches or filters by approved city/area or configured service, or opens a featured outlet.
4. Visitor opens `/locations/[slug]` and reviews the verified name, outlet type, address, contact, opening hours, configured services, accessibility notes and directions.
5. If an approved city page exists, the visitor can open `/city/[citySlug]` and see only outlets published for that city.
6. Visitor may follow an ordinary link to Commerce to browse products. Commerce checkout, not the Locations page, confirms delivery/pickup serviceability.
7. An unpublished, archived or unknown outlet/city returns a safe not-found without leaking draft data.

**Admin publication path:** authorised staff create or edit `/locations/[id]`, complete required fields and a publish checklist, preview, then publish. Publication invalidates the Locations cache and exposes the record. Archive/closure removes it from public pages and invalidates links. Every publication change is audited.

**Success:** the visitor finds the correct published outlet with truthful, current contact/hours/service information and a safe path to Commerce without a false fulfilment promise.

**Failure handling:**

- No matching outlet: explain that no published outlet matches and offer city reset or Corporate contact.
- Location data unavailable: show a retryable error, not a fabricated outlet.
- Hours/contact unconfigured: display “Not published” or omit the field with an explanation; never invent it.
- Draft/archived outlet: safe not-found; no preview leak.
- Directions provider unavailable: keep the address and a safe external-map link/fallback.
- City without a published outlet: no city page; return not-found or omit the city link.

## 14. Universal states

Loading, empty, validation error, server/network error, permission denied, not found, rate-limited, success, stale/expired and unavailable states. Every state must say what happened and the next safe action. No dead ends.

## 15. Journey-to-requirement map

| Journey | P0 requirements |
| --- | --- |
| B2C discovery/order | P0-SF-01–12, P0-B2C-01–10 |
| Custom cake enquiry | P0-SF-11, P0-B2B-10, P0-ADM-14 |
| B2B onboarding | P0-B2B-01–04, P0-ADM-13 |
| B2B pricing/order | P0-B2B-05–09 |
| B2B quote/repeat | P0-B2B-10–12 |
| Admin catalogue/content | P0-ADM-03–09, P0-ADM-15 |
| Admin orders/quotes | P0-ADM-10–12, P0-ADM-14 |
| Admin verification | P0-ADM-13 |
| Locations discovery/publication | P0-LOC-01–04, P0-ADM-15 |
