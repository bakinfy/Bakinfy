# 07 — API & Integration Contracts

> Planned contracts. No API route, backend service or server action is implemented. Path names below are logical contract names; the target backend exposes a versioned `/v1` API behind the shared service boundary in `docs/26`. Permissions, idempotency and server-authoritative pricing are non-negotiable.

## 1. Interface strategy

- **Application Server Actions** for first-party form mutations when they fit the interaction: cart, checkout, contact, application and Admin edits. The action calls the backend; it does not own business rules.
- **Application Route Handlers** for provider webhooks received by the backend, approved browser-facing public reads, uploads and integrations needing HTTP semantics.
- **Backend HTTP contract** for all business operations. Frontends call it server-side through a typed client generated from the OpenAPI contract.
- **Identity client** for authentication redirects/session exchange only; business rules and price calculations remain server-side. Identity provider remains TBD.
- Do not create both a server action and a route handler for the same mutation without a reason.

Every operation validates input, authorises on the server and returns a stable error shape. Browser-supplied prices, totals, MOQ, tier values, role, business approval or host audience are never trusted.

## 2. Conventions

- JSON request/response bodies; ISO 8601 UTC timestamps.
- Prices in integer paise; currency explicit (`INR`).
- UUID internal IDs; public order/quote references are separate, non-guessable strings. A reference or order number is never an access credential.
- Secure guest tokens are unguessable and revocable, stored only as hashes, carry no personal information and are never written to logs, analytics or referrer-bearing third-party requests.
- Sessions are host-scoped and audience-bound. A Commerce session is never accepted by Admin; no blanket `.bakinfy.com` cookie exists.
- Pagination: cursor-based for large lists; page/limit acceptable for small admin tables. Final choice TBD.
- Filtering/sorting via query parameters with allow-listed fields.
- No database IDs in public URLs where a slug/reference is safer.
- Mutating requests may accept `Idempotency-Key`; order/payment/quote acceptance and conversion must be idempotent.
- Rate-limit public forms, search, auth, quote, order-access, token-verification and enquiry endpoints. Responses must resist enumeration and must not reveal whether an order or quote exists.
- Private responses are never publicly cached. Quote, account, business and admin pages are also `noindex`.
- Every request propagates a request ID into the backend and audit trail.

### Response shape

```json
{
  "data": {},
  "meta": { "requestId": "opaque" }
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the highlighted fields.",
    "fieldErrors": {
      "phone": "Enter a valid phone number."
    }
  },
  "meta": { "requestId": "opaque" }
}
```

`code` is stable for clients. `message` is safe to display. Never expose stack traces, SQL, secrets or internal IDs. Use 400, 401, 403, 404, 409, 422, 429 and 500 appropriately.

## 3. Public catalogue and content

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/catalogue/categories` | Visible B2C categories, ordered | Public |
| GET | `/api/catalogue/products` | Published B2C products with filters/pagination | Public |
| GET | `/api/catalogue/products/[slug]` | Product detail, variants and public prices | Public |
| GET | `/api/catalogue/search` | Search published B2C products | Public |
| GET | `/api/content/homepage` | Published homepage sections/featured content | Public |
| GET | `/api/content/pages/[slug]` | Published policy/content page | Public |
| POST | `/api/contact` | Contact/support request | Public + abuse protection |
| POST | `/api/custom-cake-enquiries` | Submit P0 custom-cake enquiry | Public + abuse protection |
| GET | `/api/locations` | Published outlets; filter by approved city/area/service; pagination | Public |
| GET | `/api/locations/[slug]` | Published outlet detail | Public |
| GET | `/api/cities/[citySlug]` | Approved city page and its published outlets | Public |

Public responses must not include B2B prices, overrides, internal notes, unpublished products, draft content, draft/archived outlets or unpublished city pages. Search/filter fields and ranking remain TBD. Contact destination and custom-cake enquiry retention are TBD. Location endpoints return only Admin-published facts; service labels are not delivery/pickup guarantees.

## 4. Cart and checkout

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/cart` | Current B2C cart | Session/guest token |
| POST | `/api/cart/items` | Add line with variant/quantity | Session/guest token |
| PATCH | `/api/cart/items/[id]` | Update quantity/options | Session/guest token |
| DELETE | `/api/cart/items/[id]` | Remove line | Session/guest token |
| POST | `/api/cart/validate` | Revalidate price/availability/eligibility | Session/guest token |
| GET | `/api/delivery/options` | Configured serviceability/date/slot options | Session/guest token |
| POST | `/api/checkout/validate` | Validate checkout input, totals and selected slot | Session/guest token |
| POST | `/api/orders` | Create/reuse a pending order idempotently; order starts `pending_payment` | Session/guest token |
| POST | `/api/orders/[reference]/access/request` | Start contact-channel verification for a guest order; non-enumerating | Public + abuse protection |
| POST | `/api/orders/[reference]/access/verify` | Verify the recipient and establish short-lived order access | Recipient verification |
| GET | `/api/orders/[reference]` | Owner-secured order detail/status | Owner session or verified guest access |
| GET | `/api/account/orders` | Customer order history | Customer |

Cart and checkout responses are private. The cart is not a price authority; checkout recalculates. `POST /api/orders` must not create duplicate orders for the same idempotency key. Guest checkout is confirmed and accounts are optional. A guest order read requires a secure owner-issued token plus successful verification of the order contact channel; `/api/orders/[reference]` with only a reference returns a non-enumerating denial. The exact verification challenge/provider remains an implementation decision, but it must be server-verified and rate-limited. Only admin-configured valid delivery slots are returned; advanced capacity-aware allocation is P1.

## 5. Payments

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/payments/razorpay/order` | Create/reuse provider order and payment attempt | Order owner/session |
| POST | `/api/payments/razorpay/verify` | Verify checkout result signature server-side | Order owner/session |
| POST | `/api/webhooks/razorpay` | Verify and process provider webhook | Signature verified |

Payment rules:

- Razorpay is the confirmed provider. Sandbox integration is verified before production; production account/payment-method configuration is verified separately.
- Server creates the Razorpay order using the server-calculated amount/currency. The order remains `pending_payment` until a verified `paid` state.
- Persist a `payment_attempt` with provider IDs and idempotency key. Attempt states can include `not_started`, `pending`, `authorized`, `paid`, `failed` and `cancelled`.
- Verify the payment signature and webhook signature using the raw body as required.
- Validate amount/currency/order mapping; mismatch is rejected and logged as a security event.
- Persist `provider_event_id` uniquely; duplicates return success without reprocessing.
- Handle out-of-order events and retries; only verified server state sets payment `paid`.
- Record `authorized` separately; it does not confirm the order. Capture must be verified as `paid` under the approved flow.
- A failed retry creates/reuses a distinct attempt and must not overwrite a previously successful attempt or a `paid` order.
- Never trust a client callback alone. Never store card/CVV/bank credentials.
- Refund, partial payment, COD and invoicing APIs are later policy-dependent work; do not infer refund eligibility.

## 6. B2B

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/business-applications` | Submit business application | Authenticated applicant |
| GET | `/api/business-applications/me` | Own application/status | Applicant/member |
| GET | `/api/business/catalogue` | Protected catalogue with approved pricing | Approved business |
| GET | `/api/business/catalogue/[slug]` | Protected product detail | Approved business |
| POST | `/api/business/cart/validate` | Revalidate MOQ/tiers/override/availability | Approved business |
| POST | `/api/business/orders` | Create bulk order idempotently | Approved business |
| GET | `/api/business/orders` | Business order history | Approved business |
| GET | `/api/business/orders/[id]` | Business order detail | Business member |
| POST | `/api/business/orders/[id]/reorder` | Revalidate and repeat order | Approved business |
| POST | `/api/business/quotes` | Request a B2B quote | Approved business |
| GET | `/api/business/quotes` | List business quotes | Approved business |
| GET | `/api/business/quotes/[quoteId]` | Read an authorised quote document | Approved business member |
| POST | `/api/business/quotes/[quoteId]/accept` | Accept a valid quote | Approved business member |
| POST | `/api/business/quotes/[quoteId]/decline` | Decline a quote | Approved business member |

Verification, membership and tenant scope are checked on every request, including direct `[quoteId]` reads. A quote reference is not an access credential. MOQ/tier/override rules are applied server-side with a safe explanation. **Confirmed precedence:** active negotiated business override > applicable quantity tier > base wholesale; sources do not stack. Validate business, variant, validity dates, quantity and channel before applying a source. Do not leak B2B prices into public caches or responses.

## 7. Quote/custom-cake customer actions

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/quotes/[secureToken]` | Verification gate; never returns quote details before recipient verification | Secure token |
| POST | `/api/quotes/[secureToken]/verify` | Verify the recipient against the quote contact channel | Secure token + recipient verification |
| POST | `/api/quotes/[secureToken]/accept` | Accept a valid quote after verification | Verified recipient |
| POST | `/api/quotes/[secureToken]/decline` | Decline a quote after verification | Verified recipient |
| GET | `/api/account/quotes/[quoteId]` | Authorised customer quote document | Signed-in customer |
| POST | `/api/account/quotes/[quoteId]/accept` | Accept a valid quote | Authorised customer |
| POST | `/api/account/quotes/[quoteId]/decline` | Decline a quote | Authorised customer |

The `/quotes/[secureToken]` page is private and `noindex`. The token identifies the quote but does not authorise disclosure or acceptance; recipient verification is mandatory before details are revealed or accept/decline is enabled. Verification must be non-enumerating and rate-limited, and a token can be revoked. Account access is authorised only when the signed-in customer is entitled to the quote. Quote states are `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`; only a verified recipient may act on a `quoted` quote. Acceptance is not payment confirmation and records accepted terms. Quote validity, deposit/payment timing, conversion and negotiation rules remain TBD. A custom-cake quote does not authorise direct add-to-cart purchase.

## 8. Admin

Admin APIs are role-gated and audited after the separate `/login` flow. There is no public admin registration endpoint. Exact permission matrix TBD.

| Area | Operations |
| --- | --- |
| Products | list, create, read, update, publish/archive |
| Categories | list, create, update, reorder, visibility, featured status |
| Variants | create, update, activate/deactivate |
| Prices | B2C base, fixed B2B, quantity tiers, negotiated overrides; sensitive changes audited |
| Media | upload/attach/reorder/remove/alt text |
| Availability | configure approved availability mode; no fake stock |
| Orders | list/filter by channel/order/payment/fulfilment, detail, permitted order/fulfilment transitions, notes; payment state is provider-verified |
| Businesses | applications, approve/reject/needs information, suspend/reactivate, pricing assignment |
| Quotes | B2C custom-cake and B2B quote queue; review, request information, quote, expire, record decline/withdrawal, convert only `accepted` quotes |
| Content | homepage hero/banner, featured sections, featured categories, category order, content pages, publish/unpublish |
| Delivery | zones, dates/slots, cutoff/notice, fees, active state; values TBD |
| Locations | create/edit outlet, address, hours, services, media, SEO; publish/archive; preview; ordering; values TBD |
| Customers | support lookup with minimised PII |
| Settings | store/policy/SEO/operational configuration |
| Audit | read sensitive action history |

Suggested admin endpoint groups: `/api/admin/products`, `/api/admin/categories`, `/api/admin/orders`, `/api/admin/businesses`, `/api/admin/quotes`, `/api/admin/content`, `/api/admin/delivery`, `/api/admin/locations`, `/api/admin/customers`, `/api/admin/settings`, `/api/admin/audit-log`. Sensitive mutations require confirmation, a reason where appropriate, optimistic concurrency and audit. Admin endpoints are reachable only through the Admin facade and the `admin-staff` audience.

## 9. Pricing service contract

Inputs: channel, authenticated customer/business, variant IDs, quantities, approved quote context and fulfilment context.

Outputs: item prices, line totals, subtotal, discount, tax, delivery, total, currency, applied pricing source and safe explanation.

Rules:

- One server-side resolver owns all price decisions.
- Supported inputs: fixed B2C, fixed B2B wholesale, B2B quantity tiers and negotiated overrides.
- **Confirmed B2B precedence:** active negotiated business override > applicable quantity tier > base wholesale. Only one source applies; sources do not stack. An out-of-window or inapplicable override is ignored and the next eligible source is evaluated.
- Validate business, variant, validity dates, quantity and channel server-side before applying a source.
- Rounding, tax treatment, delivery-fee calculation and discount stacking are TBD.
- Never accept client prices/MOQ/tiers. Snapshot applied prices and the pricing source on order lines. Accepted quote prices/terms are snapshotted and preserved through conversion.

## 10. Content, delivery and location APIs

- `GET /api/content/homepage` returns published sections only; unpublished/draft content is admin-only. Corporate and Commerce receive only their approved content scope.
- Admin content mutations validate structured block types, media references, CTA targets and SEO fields; publishing invalidates the public cache tag.
- `GET /api/delivery/options` returns only configured dates/slots; it must not invent availability.
- Advanced capacity-aware allocation/reservation is P1; slot reservation endpoints are not part of P0.
- `GET /api/locations` and `GET /api/locations/[slug]` return published outlet records only. `GET /api/cities/[citySlug]` returns only approved city pages with at least one published outlet.
- Admin location mutations validate slug uniqueness, required address/contact fields, hours, service publication, media and SEO. Publish/archive is idempotent, audited and invalidates only the Locations cache.
- A Locations outlet does not expose delivery/pickup availability. Commerce resolves serviceability through Fulfilment; any location-context link must revalidate at checkout.

## 11. Uploads

If enabled: restrict size/type; validate actual content, not client MIME; private storage for sensitive documents; signed short-lived URLs; no executable files; malware scanning if available; retention/deletion policy. Do not enable sensitive document collection before purpose and retention approval.

## 12. Webhooks, notifications and integrations

- **Razorpay:** verify raw-body signature; persist event IDs; idempotent processing; reconciliation; never log full payloads.
- **Storage:** provider TBD; signed/server-mediated upload; metadata in PostgreSQL; binaries in storage.
- **Notifications:** provider TBD; email/SMS/WhatsApp events for application decision, order/payment update, quote response and status change. Account/order state is authoritative; do not report “sent” without provider confirmation.
- **Analytics:** server/client events only after consent configuration; no addresses, phone numbers or sensitive business data.

## 13. Caching and security

- Public catalogue/content/location may be cached and invalidated by tag after mutations.
- Each application owns its cache namespace. Corporate content publication does not flush Commerce catalogue cache; Locations publication does not flush Commerce catalogue cache.
- Cart, checkout, account, order, B2B, quote and admin responses must never be publicly cached. Quote, order-access, account, business and admin routes are `noindex`.
- Webhooks/mutations are never cached.
- Authenticate/authorise every private operation; use RLS plus server checks. Order/quote references alone never authorise.
- Host-scoped sessions and audience checks are mandatory; CORS allows exact application origins only. No wildcard with credentials.
- CSRF protection for cookie-authenticated mutations; validate redirect/callback URLs and host headers.
- Rate-limit public forms/search/auth/order-access/quote-token verification; redact PII, tokens and secrets from logs.
- Idempotency keys for order/payment creation, quote acceptance and quote conversion. A failed payment retry must not overwrite an earlier successful attempt.
- Admin cannot mark an order paid; payment status is provider-verified.

## 14. Open API decisions

Server action vs route handler per mutation; guest order token/recipient-verification implementation; cart/session model; API ingress hostname and deployment target; rate-limiting/bot provider; pagination standard; file-upload flow; notification provider; search implementation; identity provider and session lifetimes; location map/directions provider and consent. The target API is versioned `/v1` and contract-first (`docs/26`); the exact framework, gateway and hosting remain TBD. Price precedence and the account/guest model are confirmed and are no longer open.

## 15. Service boundary

| Caller | May call | Must not call |
| --- | --- | --- |
| Corporate server | Public content, catalogue overview, published location links | Admin, private B2B, cart, checkout, payment |
| Commerce server | Public catalogue/content/locations, cart, checkout, orders, payments, account/business, quotes | Admin facade with staff authority |
| Admin server | Admin facade over domain modules, audit | Public app cookies or customer session as staff authority |
| Locations server | Public published locations/city pages | Cart, checkout, orders, B2B, Admin |
| Browser | Approved public reads only | Database, storage admin, Razorpay secrets, private backend endpoints |

The backend is one service with module-owned tables (`docs/26`). No application talks directly to PostgreSQL. No application imports another application's server modules.
