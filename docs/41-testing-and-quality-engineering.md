# 41 — Testing and Quality Engineering

> Status: Phase 03 technical design. No tests have been executed because no test runner is configured. Existing `AC-*`, `T-*`, `SC-*`, `IX-*`, `PG-*`, `CMP-*` and P0 IDs are preserved.

## 1. Test pyramid

```mermaid
flowchart TB
  Unit[Unit tests<br/>pure logic] --> Integration[Integration tests<br/>modules + DB]
  Integration --> Contract[Contract tests<br/>OpenAPI + packages]
  Contract --> E2E[E2E journeys<br/>four apps]
  E2E --> Security[Security tests]
  Security --> Perf[Performance + resilience]
```

## 2. Unit tests

| Area | Cases | Maps to |
| --- | --- | --- |
| Pricing | B2C resolution; B2B override > tier > base; no stacking; date/quantity/channel validation; price decision source | P0-B2B-05–08, SC-03, T-ADM-06 |
| MOQ | Min quantity, step, invalid qty, channel scope | P0-B2B-08 |
| State machines | Order, payment, fulfilment, quote, business, location publication | P0-ADM-12, P0-B2B-03/10, SC-05/06 |
| Permissions | Role/permission matrix; deny-by-default; staff vs customer vs business | P0-ADM-01/02, SC-12/13 |
| Validation | Zod schemas, phone/email, slugs, amounts, date ranges | All P0 |
| Quote lifecycle | Valid/invalid transitions, expiry, acceptance snapshot | P0-B2B-10, SC-06 |
| Payment events | Signature result mapping, duplicate event handling, retry cannot overwrite paid | P0-B2C-06, SC-04 |
| Inventory | Availability mode, atomic decrement if enabled, reservation expiry | P0-B2C-10, P0-ADM-09 |
| Formatting | INR paise, UTC→Asia/Kolkata display, opaque refs | P0-B2C-05/07 |

## 3. Integration tests

- Repository constraints, unique indexes, foreign keys and RLS/row scoping.
- Module service boundaries: no cross-module table writes.
- Authentication exchange, session revocation and capability verification.
- Payment webhook signature with raw body, replay and amount mismatch.
- Quote conversion transaction and idempotency.
- Location publication propagation and cache invalidation.
- Background job claim, lease expiry, retry and dead-letter.
- Outbox idempotency and duplicate event consumption.
- Storage signed upload policy and private object access denial.

## 4. Contract tests

- OpenAPI document lint/validation in CI.
- Generated TypeScript types compile in all four apps and backend.
- For every endpoint group: success envelope, validation error, auth denial and stable error codes.
- Shared package contract: design tokens, validation schemas, DTO shapes.
- Breaking-change detection against last published contract.
- Consumer-driven tests for app → backend calls used by P0 journeys.

## 5. End-to-end journeys

### 5.1 B2C

1. Discover product via `/shop` and category.
2. Open product, select variant, add to cart.
3. Guest checkout with configured delivery slot.
4. Sandbox Razorpay success.
5. Verify webhook-driven confirmation.
6. Access order via owner capability + verified contact.
7. Attempt order-number-only access and verify denial.

### 5.2 B2B

1. Apply for business account.
2. Admin verifies and approves.
3. Approved user accesses wholesale catalogue and prices.
4. Place bulk order with MOQ validation.
5. Request quotation.
6. Admin responds; business accepts.
7. Quote converts to order with snapshotted terms.
8. Repeat order revalidates current price/MOQ.

### 5.3 Admin

1. Staff sign-in with separate audience.
2. Create/edit/publish product.
3. Approve business.
4. Manage order status and fulfilment.
5. Respond to quote.
6. Publish outlet.
7. Verify audit entries and 320px operation.

### 5.4 Locations

1. Browse published outlets.
2. Open outlet detail and verify classification/contact/hours.
3. Open approved city page.
4. Verify draft/archived outlet is not publicly accessible.
5. Verify no cart/payment/order/delivery promise control exists.

## 6. Security tests

- Unauthenticated/authorised matrix for every route and endpoint.
- Role escalation, IDOR, cross-business and cross-customer access.
- CSRF on cookie mutations; CORS origin allow-list.
- XSS through user content; no raw HTML rendering.
- Session revocation and audience substitution.
- Price/quantity/business-id tampering.
- Guest capability misuse, replay and enumeration.
- Duplicate/replayed/out-of-order webhooks.
- Secret exposure scan in bundles and logs.

## 7. Performance and resilience

- Catalogue and search latency at target widths/devices.
- Checkout under concurrent order placement.
- Database connection pool exhaustion behaviour.
- Background job backlog recovery.
- Failure injection for payment provider, storage and notification provider.
- Frontend failure of one app does not affect others.
- Cache invalidation correctness after publish.

## 8. Test data

- Synthetic only.
- No real customer, business, outlet, address, price, MOQ, tax or payment data.
- Fixtures labelled `TBD` values remain unconfigured; tests assert absence rather than inventing values.
- Separate datasets per environment; no production data in preview/staging.

## 9. Tooling recommendation (not installed)

| Layer | Tooling recommendation | Status |
| --- | --- | --- |
| Unit/integration | Vitest | Proposed |
| Component | React Testing Library | Proposed |
| E2E | Playwright | Proposed |
| Contract | OpenAPI validator + generated client compile | Proposed |
| Accessibility | axe-core + manual keyboard/SR | Proposed |
| Security | Dependency audit + secret scan + custom auth tests | Proposed |

No test runner, CI or coverage tool is installed; no test result may be claimed until executed.

## 10. Release gates

- All P0 AC/T cases, SC-01–SC-15 and Phase 03 E2E/security suites pass.
- No critical/high security finding.
- Sandbox payment and webhook replay/idempotency pass.
- Contract compatibility passes.
- Cross-app link and session isolation pass.
- Locations publication and cache propagation verified.
- Performance/accessibility/responsive checks pass.
- Founder approval for unresolved decisions recorded.

## 11. Related documents

- `docs/11`, `docs/23`, `docs/33`, `docs/37`
