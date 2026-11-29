# 36 — Payment Architecture

> Status: Phase 03 technical design. Razorpay is founder-approved for planning; sandbox first and production verification separate. No payment integration, account or credential exists.

## 1. Evidence consulted

Official Razorpay documentation confirms:

- Webhook signatures use HMAC-SHA256 over the **raw request body** with the webhook secret (`X-Razorpay-Signature`).
- Webhooks can be duplicated or arrive out of order; `x-razorpay-event-id` is unique and should be used for idempotency.
- Checkout signature verification must happen server-side with `order_id` from the server database, not the client callback.
- `payment.authorized` is not final capture; `payment.captured`/`order.paid` indicate payment completion. Auto-capture should be configured deliberately.
- Failed webhook deliveries are retried with exponential backoff.

Source: `https://razorpay.com/docs/webhooks/validate-test`, `https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps`, `https://razorpay.com/docs/webhooks/payments`.

## 2. Payment lifecycle states

Preserved from `docs/06`/`docs/19`:

```mermaid
stateDiagram-v2
  [*] --> not_started
  not_started --> pending
  pending --> authorized
  pending --> paid
  pending --> failed
  pending --> cancelled
  authorized --> paid
  authorized --> cancelled
  paid --> refund_pending
  refund_pending --> partially_refunded
  refund_pending --> refunded
  failed --> pending
  cancelled --> pending
  partially_refunded --> refund_pending
  refunded --> [*]
```

Order status and fulfilment status remain separate. `authorized` never confirms an order; only verified `paid`/capture does.

## 3. Components

| Component | Responsibility |
| --- | --- |
| Payment service | Creates provider order, manages attempts, verifies signatures, applies provider events |
| Webhook endpoint | Receives raw body, verifies signature, records event, enqueues processing |
| Webhook inbox | Unique `provider_event_id`, raw hash, status, processed_at, error |
| Attempt ledger | One row per retry with idempotency key and provider references |
| Reconciliation job | Compares backend state with provider fetch APIs |
| Notification job | Sends receipts after confirmed state |

## 4. Successful payment

```mermaid
sequenceDiagram
  participant U as Customer
  participant C as Commerce
  participant B as Backend
  participant R as Razorpay
  U->>C: Confirm checkout
  C->>B: POST /v1/orders (idempotency key)
  B->>B: Create order pending_payment
  C->>B: POST /v1/payments/razorpay/order
  B->>R: Create provider order (server amount)
  R-->>B: provider_order_id
  B-->>C: Checkout params
  C->>R: Open checkout
  U->>R: Pay
  R-->>C: payment_id, order_id, signature (handler)
  C->>B: POST verify signature
  B->>B: HMAC(order_id|payment_id) with key secret; attempt = authorized/pending capture
  R->>B: webhook payment.captured/order.paid
  B->>B: Verify raw-body signature; unique event; set attempt paid; order confirmed
  B-->>C: Status DTO
  C->>U: Confirmation
```

## 5. Failed payment

```mermaid
sequenceDiagram
  participant U as Customer
  participant C as Commerce
  participant B as Backend
  participant R as Razorpay
  U->>C: Pay
  R-->>C: payment.failed
  C->>B: Verify/report result
  B->>B: Attempt status failed; order remains pending_payment
  R->>B: webhook payment.failed
  B->>B: Unique event; no order confirmation
  B-->>C: Retry available
  C->>U: Explain failure; preserve cart/order context
```

## 6. Duplicate webhook

```mermaid
sequenceDiagram
  participant R as Razorpay
  participant B as Backend
  R->>B: order.paid (event E1)
  B->>B: Verify signature; insert E1; apply paid once
  B-->>R: 2xx
  R->>B: order.paid (event E1 duplicate)
  B->>B: Unique event exists; no state change
  B-->>R: 2xx
```

Duplicate/out-of-order events are expected. A late `payment.authorized` after a `paid` state must not downgrade payment or order state.

## 7. Payment retry

```mermaid
sequenceDiagram
  participant U as Customer
  participant C as Commerce
  participant B as Backend
  U->>C: Retry payment
  C->>B: POST /v1/payments/razorpay/order with new idempotency key
  B->>B: Create distinct attempt; preserve earlier failed/successful attempts
  C->>U: New checkout
  Note over B: A failed retry can move a previous failed attempt sequence forward, but cannot overwrite a paid attempt or paid order.
```

## 8. Refund

```mermaid
sequenceDiagram
  participant A as Admin
  participant B as Backend
  participant R as Razorpay
  A->>B: Initiate refund (policy approved, reason)
  B->>R: Refund API with idempotency key
  R-->>B: refund id / status
  B->>B: Record refund; payment status refund_pending/partially_refunded/refunded
  R->>B: refund webhook
  B->>B: Idempotent update; audit event
  B-->>A: Updated state
```

Cancellation/refund windows, deposit rules and eligibility are TBD in `docs/13`; no endpoint may infer them.

## 9. Security controls

- Server creates provider order using server-calculated amount/currency.
- Key secret and webhook secret are backend-only; never in `NEXT_PUBLIC_*` or logs.
- Webhook signature verified against raw body before parsing/casting.
- Use timing-safe comparison where available.
- Validate amount/currency/order mapping; mismatch is a security event.
- Store provider references, never card/CVV/bank credentials.
- Idempotency keys and unique event IDs prevent duplicate effects.
- HTTPS only; webhook IP allow-list considered after provider selection.
- Admin cannot manually set `paid`.

## 10. Failure recovery and reconciliation

- Non-2xx on invalid signature; 2xx on duplicate already processed.
- Failed event processing stays in webhook inbox with error summary and retry path.
- Scheduled reconciliation fetches provider payment/order status and flags mismatches.
- If webhook is late, API fetch can confirm status for user-facing immediacy, but automation relies on verified events.
- Alert on repeated signature failures, amount mismatch, stale pending payments and reconciliation drift.

## 11. Test requirements

- Success with auto-capture.
- Authorized but not captured does not confirm order.
- Failed payment and retry after success.
- Duplicate/replayed/out-of-order webhook.
- Invalid signature and amount/currency mismatch.
- Partial/full refund with policy gate.
- Reconciliation drift detection.

## 12. Related documents

- `docs/06`, `docs/19`, `docs/31`, `docs/33`, `docs/35`
- `docs/11` supporting checks `SC-04`
