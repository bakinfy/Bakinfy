# 33 — API Architecture and Contracts

> Status: Phase 03 technical design (aligned 2026-11-25 with `ADR-009` **[Accepted]**, 4 conditions). No live endpoint, server or generated client exists.

## 1. API style evaluation

| Option | Pros | Cons | Verdict |
| --- | --- | --- | --- |
| REST + OpenAPI 3.1 | Broad tooling, generated clients, cache semantics, clear resource model, easy external contracts | More documentation discipline; over-fetching if poorly designed | **Recommended** |
| tRPC | Excellent TS inference inside a monorepo | Weak external/provider boundary; couples clients to backend implementation; less suitable for webhooks | Not recommended for core API |
| GraphQL | Flexible queries | Added complexity, N+1 risk, caching/auth complexity disproportionate to launch needs | Not recommended |

Recommend a versioned HTTP JSON API under `/v1`, contract-first with OpenAPI 3.1 as the source for generated TypeScript request/response types and a server-side client. Frontend Server Components and Server Actions call the backend server-side; browsers never receive privileged endpoints or credentials.

## 2. Conventions

- Resource nouns, plural: `/v1/products`, `/v1/orders`.
- JSON bodies; ISO 8601 UTC timestamps; INR as integer paise + currency.
- UUID internal IDs; public opaque references separate from database IDs.
- Pagination: `cursor` + `limit` (default 20, max 100) for lists; page/limit for small admin tables only.
- Filtering/sorting: allow-listed query params; unknown keys rejected.
- Idempotency: `Idempotency-Key` required for order, payment, quote conversion and other retryable mutations.
- Concurrency: `If-Match`/version field on admin edits; 409 on conflict.
- Rate limits: per IP/actor on public forms, auth, search, capability verification and webhooks.
- Audit: every sensitive mutation emits an audit event with request ID.
- Deprecation: new version rather than breaking change; old version supported for a defined migration window (duration TBD).

### 2.1 Success and error envelopes

```json
{ "data": {}, "meta": { "requestId": "req_...", "cursor": null } }
```

```json
{
  "error": {
    "code": "PRICE_CHANGED",
    "message": "An item price changed. Review the updated total.",
    "fieldErrors": {},
    "details": []
  },
  "meta": { "requestId": "req_..." }
}
```

Stable codes: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `PRICE_CHANGED`, `SLOT_UNAVAILABLE`, `PAYMENT_NOT_VERIFIED`, `QUOTE_NOT_ACTIONABLE`, `IDEMPOTENCY_CONFLICT`, `INTERNAL_ERROR`.

## 3. Authentication and authorization

- `Authorization: Bearer <verified identity / session token>` (`ADR-006` **[Proposed — Supabase Auth selected for review]**, Supabase Auth JWT verified via JWKS + BAKINFY server-side BFF session context) exchanged server-side.
- Host-scoped `__Host-` session cookies (`__Host-bakinfy_commerce` and `__Host-bakinfy_admin`) are established and refreshed by app BFF server code (`shop.bakinfy.com` / `admin.bakinfy.com`); no token in URL or browser `localStorage`.
- Capability tokens for guest order/quote access are sent only to documented verification endpoints, never in query strings.
- Permissions, roles, B2B memberships, and Admin TOTP `aal2` status are checked in `services/api` (PostgreSQL authority), not in the frontend.
- Admin routes use the Admin facade, `__Host-bakinfy_admin` context, active `staff_roles` verification, and TOTP `aal2` enforcement.

## 4. Endpoint inventory

Columns: method/path, module, auth/permission, request, response, validation/errors.

### 4.1 Identity

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| POST `/v1/identity/session/exchange` | Identity | Public + verified auth assertion / PKCE callback (`ADR-006` Proposed) | Verified Supabase Auth token or OAuth PKCE `code` + `verifier`, `hostAudience`, `redirectUri` | Host-scoped BFF session payload, `expiresIn`, `subject`, `aal` | Invalid/expired token or code, untrusted host/audience, non-staff or missing `aal2` on Admin → 401/403 |
| POST `/v1/identity/session/refresh` | Identity | Refresh credential | `refreshToken` | Refreshed host-scoped session | Revoked → 401 |
| POST `/v1/identity/logout` | Identity | Session | — | Revoked status | Always safe; no enumeration |
| GET `/v1/identity/me` | Identity | Session | — | User, host/app role context, B2B/staff permissions | 401 if none |
| POST `/v1/identity/capabilities/verify` | Identity | Capability + verification | `token`, `channelProof` | Scoped capability grant | Invalid/expired → generic denial |

### 4.2 Customers

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/customers/me` | Customers | Customer session | — | Customer DTO | 401/404 safe |
| PATCH `/v1/customers/me` | Customers | Customer session | `name`, `phone`, `email` | Updated DTO | Field errors; 409 on version conflict |
| GET `/v1/customers/me/addresses` | Customers | Customer session | — | Address list | Owner-only |
| POST `/v1/customers/me/addresses` | Customers | Customer session | Address fields | Created address | Pincode/phone validation |
| PATCH `/v1/customers/me/addresses/{id}` | Customers | Customer session | Address fields | Updated address | Cross-owner → 404 |
| DELETE `/v1/customers/me/addresses/{id}` | Customers | Customer session | — | 204 | Soft-delete |

### 4.3 Business accounts

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| POST `/v1/business-applications` | Business | Applicant session | Business, contact, intent fields | Application status | Duplicate/rate limit; no GSTIN required |
| GET `/v1/business-applications/me` | Business | Applicant | — | Own application | Safe denial |
| GET `/v1/business/me` | Business | Active member | — | Business profile | Membership rechecked |
| GET `/v1/business/members` | Business | Active member with permission | — | Members | Tenant scoped |
| GET `/v1/business/catalogue` | Business | Approved + active | Filters, cursor | Protected catalogue + prices | Unapproved → 403/404; no price leak |
| GET `/v1/business/catalogue/{slug}` | Business | Approved + active | — | Protected detail | B2B visibility only |
| GET `/v1/business/orders` | Business | Active member | Cursor, filters | Own business orders | Tenant scoped |
| POST `/v1/business/orders` | Business | Active member | Cart intent, idempotency key | Pending order | Idempotent; revalidate price/MOQ |
| POST `/v1/business/orders/{id}/reorder` | Business | Active member | Line intents | Updated cart/order | Current price/MOQ only |

### 4.4 Catalogue

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/catalogue/categories` | Categories | Public | `visible=true` | Category list | Hidden excluded |
| GET `/v1/catalogue/products` | Catalogue | Public | `category`, `q`, filters, cursor | Product summaries | Allow-listed filters |
| GET `/v1/catalogue/products/{slug}` | Catalogue | Public | — | Product + active variants + public price | Draft → 404 |
| GET `/v1/catalogue/search` | Catalogue | Public | `q`, filters, cursor | Results | Noindex; ranking TBD |
| GET `/v1/public/content/home` | Content | Public | — | Published homepage sections | Draft excluded |
| GET `/v1/public/content/pages/{slug}` | Content | Public | — | Published page | 404 if draft |

### 4.5 Pricing

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| POST `/v1/pricing/resolve` | Pricing | Server-to-server | `channel`, `businessId?`, `lines[]`, `fulfilmentContext?` | Resolved lines, source labels, totals | No client prices accepted |
| GET `/v1/pricing/explain/{decisionId}` | Pricing | Admin audit permission | — | Decision trace | Audit-only |

### 4.6 Cart and checkout

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/cart` | Cart | Session/guest capability | — | Cart DTO | Private, no-store |
| POST `/v1/cart/items` | Cart | Session/guest | `variantId`, `quantity` | Updated cart | Inactive variant → 422 |
| PATCH `/v1/cart/items/{id}` | Cart | Session/guest | `quantity` | Updated cart | MOQ/step error |
| DELETE `/v1/cart/items/{id}` | Cart | Session/guest | — | Updated cart | — |
| POST `/v1/cart/validate` | Cart | Session/guest | — | Valid lines + issues | PRICE_CHANGED, unavailable |
| GET `/v1/fulfilment/options` | Fulfilment | Session/guest | `fulfilmentType`, address context | Configured dates/slots | No invented slots |
| POST `/v1/checkout/validate` | Orders | Session/guest | Contact, fulfilment, slot, cart | Validated totals | SLOT_UNAVAILABLE |
| POST `/v1/orders` | Orders | Session/guest + idempotency key | Checkout DTO | Pending order | Idempotent; no duplicate |

### 4.7 Orders and secure access

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/orders/{reference}` | Orders | Owner session or verified capability | — | Order document | Reference alone → generic denial |
| POST `/v1/orders/{reference}/access/request` | Orders | Public + rate limit | Contact channel proof request | Challenge sent, no existence leak | Non-enumerating |
| POST `/v1/orders/{reference}/access/verify` | Orders | Capability + proof | `code` | Short-lived access grant | Rate-limited |
| GET `/v1/account/orders` | Orders | Customer session | Cursor | Own orders | Owner scoped |

### 4.8 Payments

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| POST `/v1/payments/razorpay/order` | Payments | Order owner | `orderId`, idempotency key | Provider order + attempt | Amount from server only |
| POST `/v1/payments/razorpay/verify` | Payments | Order owner | `orderId`, `paymentId`, `signature` | Verified payment state | Signature fail → reject |
| POST `/v1/webhooks/razorpay` | Payments | Signature verified | Raw body, `X-Razorpay-Signature` | 2xx after idempotent processing | Duplicate event → 2xx no effect |
| GET `/v1/admin/payments/attempts` | Payments | Admin permission | Order filter | Attempt list | Read-only |

### 4.9 Quotations

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| POST `/v1/quotes/custom-cake` | Quotations | Public + abuse protection | Event date, size, flavour, notes, optional media | Submitted quote | No instant price |
| GET `/v1/quotes/{secureToken}` | Quotations | Capability + verification | — | Verification gate only | No details before verification |
| POST `/v1/quotes/{secureToken}/verify` | Quotations | Capability + proof | Contact proof | Verified quote view | Non-enumerating |
| POST `/v1/quotes/{secureToken}/accept` | Quotations | Verified recipient | — | Accepted quote | QUOTE_NOT_ACTIONABLE |
| POST `/v1/quotes/{secureToken}/decline` | Quotations | Verified recipient | — | Declined quote | — |
| POST `/v1/business/quotes` | Quotations | Approved member | Lines, requested date, notes | Submitted quote | Tenant scoped |
| GET `/v1/business/quotes/{quoteId}` | Quotations | Approved member | — | Quote document | Membership rechecked |
| POST `/v1/business/quotes/{quoteId}/accept` | Quotations | Approved member | — | Accepted quote | Idempotent |
| POST `/v1/admin/quotes/{quoteId}/respond` | Quotations | Admin permission | Lines, terms, validity | Quoted state | Terms snapshot |

### 4.10 Inventory and fulfilment

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/inventory/availability` | Inventory | Server/public sanitized | Variant IDs | Availability flags | No fake stock counts |
| POST `/v1/admin/inventory/adjust` | Inventory | Admin permission | Variant, delta, reason | Adjustment record | Reason required |
| GET `/v1/fulfilment/options` | Fulfilment | Session/guest | Context | Configured slots | No invented availability |
| PATCH `/v1/admin/fulfilment/settings` | Fulfilment | Admin permission | Settings fields | Updated settings | Values TBD; audited |

### 4.11 Locations

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/public/locations` | Locations | Public | `q`, city, cursor | Published outlets | Draft excluded |
| GET `/v1/public/locations/{slug}` | Locations | Public | — | Outlet detail | Draft/archived → 404 |
| GET `/v1/public/cities/{citySlug}` | Locations | Public | — | City + published outlets | No empty city |
| GET `/v1/admin/locations` | Locations | Admin permission | Status/city filters | Outlet records | Audited |
| POST `/v1/admin/locations` | Locations | Admin permission | Outlet fields | Draft record | Validation |
| PATCH `/v1/admin/locations/{id}` | Locations | Admin permission | Fields + version | Updated draft | 409 on conflict |
| POST `/v1/admin/locations/{id}/publish` | Locations | Publish permission | Checklist confirmation | Published state | Audit + invalidation |
| POST `/v1/admin/locations/{id}/archive` | Locations | Publish permission | Reason | Archived state | Safe not-found public |

### 4.12 Admin operations

| Method / path | Module | Auth / permission | Request | Response | Validation / errors |
| --- | --- | --- | --- | --- | --- |
| GET `/v1/admin/overview` | Admin facade | Staff session | — | Queues/counts | Permission-filtered |
| POST `/v1/admin/products` | Catalogue | Catalogue manage | Product fields | Draft product | Min fields |
| PATCH `/v1/admin/products/{id}` | Catalogue | Catalogue manage | Fields + version | Updated product | Conflict/audit |
| POST `/v1/admin/products/{id}/publish` | Catalogue | Publish permission | — | Published product | Cache invalidation |
| POST `/v1/admin/prices/overrides` | Pricing | Pricing manage | Business, variant, amount, validity | Override | No overlap/stacking |
| PATCH `/v1/admin/orders/{id}/status` | Orders | Order manage | `status`, reason | Updated order | State machine |
| PATCH `/v1/admin/businesses/{id}/verification` | Business | Verification permission | Decision, reason | Updated business | Audit |
| GET `/v1/admin/audit-log` | Audit | Audit read | Filters, cursor | Audit events | Append-only |
| PATCH `/v1/admin/content/{slug}` | Content | Content manage | Blocks + version | Draft/update | No raw HTML |

## 5. Contract-first workflow

1. Author OpenAPI 3.1 document in `packages/contracts` (`@bakinfy/contracts`).
2. Lint/validate OpenAPI in CI.
3. Generate TypeScript types/client into a separate generated directory.
4. Backend handlers implement generated interfaces.
5. App server layers import generated types only.
6. Contract tests validate success/error envelopes for every endpoint group.
7. Breaking changes require `/v2` or coordinated expand/contract migration.

## 6. Related documents

- `docs/07`, `docs/31`, `docs/50`, `docs/54`, `ADR-006` (**Proposed** — formal founder approval outstanding), `ADR-009` (**Accepted** 2026-11-25)
- `docs/34` — Identity and authorization design
