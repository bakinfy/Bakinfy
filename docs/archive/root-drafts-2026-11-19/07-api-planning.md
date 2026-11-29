# 07 — API Planning

> Status: planned. No API routes or server actions are implemented in the foundation phase. Endpoint names are proposals.

## 1. Interface strategy

- **Server Actions** for first-party mutations from forms (cart, checkout, admin edits) when they fit the interaction.
- **Route Handlers** for provider webhooks, public/read APIs and integrations that need HTTP semantics.
- **Supabase client** for authentication flows, but business rules and price calculations stay server-side.
- The final split is TBD; do not create both a server action and an API route for the same mutation without a reason.

All endpoints must validate input, authorize on the server, and return stable error shapes.

## 2. Conventions

- JSON request/response bodies.
- Prices in integer paise, currency explicit (`INR`).
- Timestamps ISO 8601 UTC.
- IDs are UUIDs; public order references are separate, non-guessable strings.
- Pagination: cursor-based for large lists; page/limit acceptable for small admin tables. Final choice TBD.
- Filtering/sorting via query parameters with allow-listed fields.
- No database IDs in public URLs where a slug/reference is safer.
- Rate limiting, caching headers and API versioning are TBD.

### Error shape

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the highlighted fields.",
    "fieldErrors": {
      "phone": "Enter a valid phone number."
    }
  }
}
```

- `code` is stable for clients.
- `message` is safe to show to users.
- Never include stack traces, SQL, secrets or internal IDs.
- Use appropriate HTTP status codes (400, 401, 403, 404, 409, 422, 429, 500).

## 3. Public / B2C endpoints (planned)

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/catalog/categories` | Active B2C categories | Public |
| GET | `/api/catalog/products` | Paginated product list with filters | Public |
| GET | `/api/catalog/products/[slug]` | Product detail + variants + B2C prices | Public |
| GET | `/api/delivery/zones` | Serviceable zones by postcode | Public |
| GET | `/api/delivery/slots` | Available slots for zone/date | Public |
| POST | `/api/cart/validate` | Revalidate cart prices/stock | Public/session |
| POST | `/api/orders` | Create a B2C order | Session or guest token TBD |
| GET | `/api/orders/[reference]` | Order status for owner | Owner token/session |
| POST | `/api/contact` | Contact/support request | Public + abuse protection |
| POST | `/api/payments/razorpay/webhook` | Payment provider webhook | Signature verified |

**Notes:** public responses must never include B2B prices, internal notes, service keys or unpublished products. Order creation must recalculate all totals server-side.

## 4. B2B endpoints (planned)

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/b2b/applications` | Submit business registration/verification | Authenticated |
| GET | `/api/b2b/application` | Current business verification status | Business member |
| GET | `/api/b2b/catalog` | Wholesale catalogue with MOQ/tier pricing | Verified business |
| GET | `/api/b2b/catalog/[slug]` | Wholesale product detail | Verified business |
| POST | `/api/b2b/cart/validate` | Revalidate MOQ, tiers and stock | Verified business |
| POST | `/api/b2b/orders` | Create bulk order | Verified business |
| GET | `/api/b2b/orders` | Business order history | Verified business |
| POST | `/api/b2b/orders/[id]/reorder` | Revalidate and repeat an order | Verified business |
| POST | `/api/b2b/quotes` | Request a quote | Verified business |
| GET | `/api/b2b/quotes` | List quotes | Verified business |
| POST | `/api/b2b/quotes/[id]/accept` | Accept a valid quote | Verified business |
| GET | `/api/b2b/invoices` | Invoices (if approved) | Verified business |

**Notes:** verification and membership are checked server-side on every request. MOQ/tier rules are applied server-side and returned with an explanation.

## 5. Admin endpoints (planned)

Admin APIs must be role-gated and audited.

| Area | Operations |
| --- | --- |
| Products | list, create, read, update, publish/archive |
| Categories | list, create, update, reorder, archive |
| Variants | create, update, activate/deactivate |
| Prices | B2C base price, B2B tiers, scheduled changes (TBD) |
| Images | upload/attach/reorder/remove |
| Inventory | adjust stock, view movements |
| Orders | list, detail, status transitions, notes |
| Businesses | list applications, approve/reject/suspend |
| Offers | create/update/activate/expire |
| Delivery | zones, slots, capacity, charges |
| Settings | store/policy configuration |

Use server-side validation, optimistic-concurrency checks where needed, and confirmation for destructive or financial actions.

## 6. Webhooks and integrations

### Razorpay
- Verify webhook signature using the raw request body.
- Make handlers idempotent; store provider event IDs.
- Reconcile payment state against the provider; never trust a client callback.
- Handle out-of-order events and retries.
- Do not log full payment payloads or secrets.

### Storage
- Uploads may use signed URLs or server-mediated uploads. Decision TBD.
- Validate content type/size; never trust the client MIME type.
- Store asset metadata; do not put binaries in PostgreSQL.

### Notifications
- Email/WhatsApp/SMS provider TBD.
- Log delivery status; never report "sent" without provider confirmation.
- Templates and consent rules TBD.

## 7. Security requirements

- Authenticate and authorize on the server for every private operation.
- Never accept prices, totals, MOQ or tier values from the client.
- Use RLS plus server checks.
- CSRF protection for cookie-authenticated mutations.
- Rate limit public forms, quote requests and auth endpoints (implementation TBD).
- Validate redirect/callback URLs.
- Do not expose service-role credentials.
- Redact PII and secrets from logs.
- Use idempotency keys for order and payment creation.

## 8. Caching

- Public catalogue reads may be cached and invalidated by tag after admin mutations.
- Cart, checkout, account, B2B and admin responses must not be publicly cached.
- Webhooks and mutations are never cached.
- Cache headers and revalidation windows are TBD.

## 9. Open API decisions

1. Server Actions vs Route Handlers for each mutation.
2. Guest order access token design.
3. Cart/session model.
4. API versioning and whether any API is public/external.
5. Rate-limiting and bot-protection provider.
6. Pagination standard.
7. File upload flow.
8. Notification provider.
9. Admin API exposure (internal only vs external).
