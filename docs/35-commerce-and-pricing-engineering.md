# 35 — Commerce and Pricing Engineering

> Status: Phase 03 technical design. Price precedence and account/guest rules are founder-confirmed; implementation details are proposed. No commercial values are invented.

## 1. Commerce engine boundary

Commerce owns catalogue presentation, cart/checkout orchestration and order creation, but it does not own price rules. Pricing and Orders backend modules are authoritative. Client totals are display hints only.

```mermaid
flowchart TB
  Cart[Cart intent] --> Validate[Server revalidation]
  Validate --> Price[Pricing resolver]
  Validate --> Inventory[Inventory availability]
  Validate --> Fulfilment[Fulfilment slots]
  Price --> Decision[Price decision + source]
  Inventory --> Decision
  Fulfilment --> Decision
  Decision --> Order[Order creation idempotent]
  Order --> Snapshot[Immutable snapshots]
  Snapshot --> Payment[Payment attempt]
```

## 2. B2C flow

```mermaid
sequenceDiagram
  participant U as Visitor/Customer
  participant S as Commerce app
  participant B as Backend
  participant P as Razorpay
  U->>S: Browse /shop, product, add variant
  S->>B: Cart revalidate (variant, qty, publication)
  U->>S: /checkout contact + fulfilment + slot
  B->>B: Recalculate totals; slot revalidate
  B->>P: Create provider order from server amount
  P->>U: Checkout UI
  U->>S: Payment handler result
  S->>B: Verify signature
  B->>B: Webhook verifies capture; set payment paid; order confirmed
  B->>S: Order status DTO
  S->>U: Confirmation page via owner capability/session
```

Rules:

- Guest checkout allowed; accounts optional.
- Only admin-configured delivery dates/slots are shown.
- A failed retry creates a distinct payment attempt and never overwrites a successful one.
- Order creation is idempotent by key; duplicate submits return the same order.
- Client redirect is not payment confirmation.

## 3. B2B verification and ordering flow

```mermaid
flowchart TD
  Apply[Public application] --> Submitted[submitted]
  Submitted --> Review[under_review]
  Review --> Needs[needs_information]
  Needs --> Review
  Review --> Approved[approved]
  Review --> Rejected[rejected]
  Approved --> Member[Active membership]
  Member --> Catalogue[Protected catalogue + B2B prices]
  Catalogue --> Cart[Bulk cart with MOQ/step checks]
  Cart --> Checkout[Business checkout + slot]
  Checkout --> Order[Business order]
  Approved --> Suspend[suspended]
  Suspend --> Member
```

- Public registration allowed; pricing/ordering/quotes require approved active membership.
- Membership and tenant scope are rechecked on every request, including direct quote/order IDs.
- A profile may belong to more than one business only if approved; default is one active membership per session.
- Rejected/suspended businesses receive safe denial, not price hints.

## 4. Price resolution

### 4.1 B2C

- Fixed retail price from active `price_lists` + `variant_prices`.
- Channel `b2c`, currency INR, validity window checked.
- No B2B price or override ever returned in public DTOs or caches.

### 4.2 B2B precedence — confirmed

1. Valid negotiated business-specific override.
2. Applicable quantity-tier price.
3. Base wholesale price.

No stacking. The resolver validates business, variant, validity dates, quantity and channel server-side. An inapplicable override is ignored and the next source is evaluated. `price_decisions` records the chosen source for audit.

### 4.3 Resolver contract

Input:

```json
{
  "channel": "b2b",
  "businessId": "uuid",
  "lines": [{ "variantId": "uuid", "quantity": 12 }],
  "fulfilmentContext": { "type": "delivery" }
}
```

Output:

```json
{
  "lines": [{ "variantId": "uuid", "unitAmountPaise": 0, "source": "base_wholesale" }],
  "subtotalPaise": 0,
  "taxPaise": null,
  "deliveryPaise": null,
  "totalPaise": 0,
  "currency": "INR"
}
```

Tax, delivery and rounding values are TBD and must not be fabricated.

### 4.4 MOQ and tiers

- MOQ/quantity step stored in variant/product order rules; values TBD.
- Tier boundaries validated for non-overlap.
- Cart and checkout revalidate quantity against current MOQ and tier eligibility.
- A price change requires explicit user confirmation before order creation.

## 5. Quoted prices

```mermaid
stateDiagram-v2
  [*] --> submitted
  submitted --> under_review
  submitted --> withdrawn
  under_review --> needs_information
  under_review --> quoted
  under_review --> declined
  under_review --> withdrawn
  needs_information --> under_review
  needs_information --> withdrawn
  quoted --> accepted
  quoted --> declined
  quoted --> expired
  quoted --> withdrawn
  accepted --> converted_to_order
  converted_to_order --> [*]
  declined --> [*]
  expired --> [*]
  withdrawn --> [*]
```

- Acceptance is not payment.
- Accepted terms are snapshotted in `quote_terms` and `quote_acceptance_records`.
- Conversion is idempotent and preserves quoted prices/terms.
- Custom-cake quotes do not create direct-purchase carts at P0.

## 6. Inventory model recommendation

| Option | Assessment |
| --- | --- |
| Simple availability flag per variant | Sufficient for launch made-to-order central kitchen; no fake counts |
| Stock counts with adjustments | Add when real inventory operations exist |
| Multi-warehouse/reservations | Not justified at launch |

Recommend a simple availability mode plus optional real stock records if founder supplies an inventory model. No “only X left” claims. Reservations remain inactive until approved. The model supports later expansion because `inventory_records` can gain location/outlet scope without schema redesign.

Concurrent checkout: revalidate availability inside the order transaction; if stock tracking is enabled, decrement atomically with a check constraint. If made-to-order, validate availability mode instead of numeric stock.

## 7. Failure behaviour

| Failure | Response |
| --- | --- |
| Price changed | Show updated total; require confirmation |
| Variant inactive/unpublished | Line-level error; preserve other lines |
| Slot unavailable | Ask user to choose another configured slot |
| MOQ invalid | Explain required quantity; no silent adjustment |
| Business membership lapsed | Safe denial; no price detail |
| Quote expired | Cannot accept; new request path only |
| Idempotency replay | Return original result |

## 8. Related documents

- `docs/01`, `docs/06`, `docs/33`, `docs/36`
