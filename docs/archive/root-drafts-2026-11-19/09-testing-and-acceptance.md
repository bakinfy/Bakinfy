# 09 — Testing and Acceptance

> Status: foundation. No test runner is installed yet. Phase 1 is verified with lint, typecheck and build only.

## 1. Current verification

Available commands:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Notes:

- `npx tsc --noEmit` requires generated `.next/types` and `next-env.d.ts`; run `next dev` or `next build` first.
- `npm run build` does **not** run ESLint.
- There is no `npm test` script. Do not claim tests exist or passed.
- No CI, formatter or coverage tooling is configured.

## 2. Planned test stack (not installed)

Recommendation for later approval:

- **Unit:** Vitest for pure functions, pricing, validation and formatting.
- **Component:** React Testing Library + user-event for interactive primitives.
- **E2E:** Playwright for B2C and B2B critical journeys.
- **Accessibility:** axe-core integration in component/E2E tests plus manual keyboard/screen-reader checks.
- **API/integration:** route handler/server action tests with a local Supabase instance.
- **Visual regression:** TBD; only after the design stabilises.
- **Performance:** Lighthouse/Core Web Vitals checks in CI once measurable.

Do not install these until the phase that needs them; record the decision first.

## 3. Test layers and priorities

| Priority | Area | Examples |
| --- | --- | --- |
| P0 | Money and order integrity | Server-side totals, tier/MOQ calculation, idempotent payment, no client-trusted price |
| P0 | Authorization | B2B data isolation, admin route protection, own-order access only |
| P0 | Checkout | Validation, duplicate submission, payment failure recovery |
| P1 | Catalogue | Visibility rules, variant selection, unavailable products |
| P1 | B2B | Registration, verification states, quotes, repeat-order revalidation |
| P1 | Accessibility | Keyboard, focus, labels, contrast, reduced motion |
| P2 | Content/SEO | Metadata, canonicals, sitemap, structured data, noindex |
| P2 | Visual | Responsive layouts, image fallbacks, empty/loading states |

## 4. Acceptance scenarios (future)

### B2C order
- **Given** an active B2C product with a valid price and stock, **when** a customer adds it to the cart and checks out with a valid slot, **then** the server recalculates the total and creates exactly one order after verified payment.
- **Given** a price or stock change between cart and checkout, **when** the customer continues, **then** the change is shown and confirmation is required.
- **Given** a failed/cancelled payment, **then** no paid order is shown and the cart/order state is recoverable.

### B2B access
- **Given** an unverified business, **when** it requests wholesale prices, **then** the server denies access.
- **Given** an approved business, **when** it orders below MOQ, **then** the server rejects the line with a clear reason.
- **Given** a tier boundary, **then** the server applies the correct tier and snapshots the unit price.

### Admin
- **Given** an authorised admin, **when** a product is unpublished, **then** it disappears from public catalogue and sitemap while order history remains intact.
- **Given** a price/stock change, **then** cache tags are invalidated and the public page reflects the change.
- **Given** an unauthorised user, **then** admin reads/writes are denied server-side.

## 5. Security tests

- RLS: public/customer/B2B/staff access matrices.
- Direct object reference attempts on orders, quotes, addresses and business records.
- Price, MOQ, tier and total tampering.
- Webhook signature verification and replay/idempotency.
- Secret leakage in client bundles and logs.
- CSRF on cookie-authenticated mutations.
- Rate limiting on public forms (once implemented).
- File upload validation.

## 6. Accessibility acceptance

- WCAG 2.2 AA target.
- Keyboard-only completion of discovery, cart and checkout.
- Visible focus at every step.
- Screen-reader labels for icon buttons, form fields and errors.
- Form errors announced and associated with inputs.
- 200% zoom without loss of content/function.
- Reduced-motion behavior verified.
- Touch target sizes at least 24×24px, preferably 44×44px.
- Contrast checked for all text and essential UI.

## 7. SEO acceptance

- Public pages have unique titles/descriptions and canonicals.
- Private pages are `noindex` and excluded from the sitemap.
- Product structured data matches visible, real data.
- 404/redirect behavior correct.
- Images have appropriate alt text.
- Content is present in server-rendered HTML.

## 8. Performance acceptance

Targets once field data exists: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75. Before launch, test on a throttled mobile profile and record results. Avoid shipping admin JavaScript to public pages.

## 9. Test data and environments

- No production customer data in development.
- Use a local/staging Supabase project and clearly synthetic fixtures.
- Razorpay test mode only; never real cards or live keys in tests.
- Storage tests use a dedicated test bucket.
- Seed data must not invent production SKUs/prices; label it test-only.
- CI environment and secrets management TBD.

## 10. Definition of Done

A feature is done only when:

- Acceptance criteria are met and documented.
- Server-side authorization and validation are covered.
- Lint, typecheck and build pass.
- Relevant unit/integration/E2E tests pass (when the stack exists).
- Accessibility and responsive behavior are checked.
- No secrets, fake data or fake integrations are introduced.
- Docs are updated for any changed decision or flow.
- Errors, loading, empty and unavailable states are handled.

## 11. Phase 1 acceptance checklist

- [x] Existing repo/config inspected.
- [x] `AGENTS.md` updated with durable project rules.
- [x] Docs 00–09 created with confirmed vs TBD separation.
- [x] Design tokens and minimal brand shell implemented.
- [x] README setup commands updated.
- [x] Lint, typecheck and production build pass.
- [ ] Phase 2 approved (not yet).

## 12. Open testing decisions

1. Test runner/framework and version.
2. CI provider and required gates.
3. Local Supabase workflow.
4. Coverage thresholds.
5. Visual regression tooling.
6. Performance monitoring provider.
7. Accessibility audit cadence and ownership.
