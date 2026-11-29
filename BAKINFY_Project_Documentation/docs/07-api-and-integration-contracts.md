# 07 — API & Integration Contracts

## Principles
Validate body/params/query with schemas; authenticate and authorise server-side; consistent safe errors; idempotent order/payment/quote mutations; never trust client prices/totals; rate-limit public forms.

## Suggested response
Success: `{ "data": {}, "meta": { "requestId": "opaque" } }`
Error: `{ "error": { "code": "VALIDATION_ERROR", "message": "Please review the fields.", "fieldErrors": {} }, "meta": { "requestId": "opaque" } }`
Never expose stack traces, SQL or secrets.

## Endpoint domains (illustrative)
Public:
- `GET /api/catalogue/categories`
- `GET /api/catalogue/products`
- `GET /api/catalogue/products/:slug`
- `GET /api/catalogue/search`

Cart:
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:id`
- `DELETE /api/cart/items/:id`

Checkout/orders:
- `POST /api/checkout/validate`
- `POST /api/orders`
- `GET /api/orders/:reference`
- `GET /api/account/orders`

Payments:
- `POST /api/payments/razorpay/order`
- `POST /api/payments/razorpay/verify`
- `POST /api/webhooks/razorpay`

B2B:
- `POST /api/business-applications`
- `GET /api/business-applications/me`
- `GET /api/business/catalogue`
- `POST /api/business/quotes`
- `GET /api/business/quotes`
- `POST /api/business/orders`

Admin:
- Product/category CRUD, order list/status, business application review, quote management under `/api/admin/*`.

Final route conventions may change, but contracts and permissions must remain documented.

## Pricing service
Inputs: channel, authenticated user/business, variant IDs, quantities, approved promotion/quote context and fulfilment context if fees apply.
Outputs: item prices, line totals, subtotal, discount, tax, delivery, total, currency and safe explanation.
Define precedence, validity, tier boundaries and rounding only after founder approval.

## Razorpay
Use official current SDK/API. Server creates provider order. Verify signature and webhook against raw body as required. Verify amount/currency/order mapping. Persist provider IDs. Process event IDs idempotently and handle repeats/out-of-order events. Sandbox first. No live launch before account approval and end-to-end testing.

## Notifications
Email/SMS/WhatsApp provider TBD. Potential events: application received/decision, order placed/payment confirmed/status change, quote response, login verification. Account/order state remains authoritative.

## Uploads
If enabled: restrict size/type, inspect content, private storage for sensitive documents, signed short-lived URLs, retention/deletion policy, no executable uploads. Do not enable sensitive document collection before purpose/retention approval.
