# 11 — QA & Testing Strategy

## Test pyramid
Unit: pricing, validation, state transitions, eligibility.
Integration: repositories, DB constraints, RLS, payment webhook.
E2E: B2C, B2B and admin journeys.
Visual/responsive: key pages.
Accessibility: automated + keyboard/manual.
Security: authorisation, IDOR, RLS, rate limits and input validation.

## Synthetic test personas
Anonymous visitor; B2C customer; unapproved applicant; approved business member; suspended business; super admin; catalogue manager; order manager; support. Never use real customer data.

## B2C critical tests
Published products visible; draft hidden; valid variants; invalid variant rejected; cart CRUD; client price tampering ignored; changed price reconfirmed; unavailable item blocked; out-of-area blocked; payment verified; invalid signature rejected; duplicate webhook once; payment failure recoverable; customer cannot access another's order; mobile checkout usable.

## B2B critical tests
Application submit; spam/rate limit; applicant cannot view prices; approval grants correct access; rejection/suspension removes access; tenant isolation; MOQ enforced; tier boundaries correct; override precedence approved; quote conversion preserves terms; repeat order revalidates.

## Admin critical tests
Unauthenticated/customer cannot access admin; role restrictions enforced; draft not public; publish validation; category visibility updates; price changes audited; invalid order transitions blocked; business approval audited; destructive action confirmed.

## Accessibility
Keyboard-only, visible logical focus, accessible menus/dialogs, labels/errors, contrast, headings, alt text, reduced motion, screen-reader announcements.

## Responsive widths
320, 360, 390, 430, 768, 1024, 1440+ px. Check overflow, navigation, image crop, grids, variants, cart, checkout, B2B and admin.

## Performance
Baseline Lighthouse/Core Web Vitals; image payload; fonts/layout shift; JS bundle; caching; no private-data cache leak. Set numerical budgets after baseline.

## Release gates
All P0 tests pass; no critical/high security issue; payment sandbox E2E; webhook replay/idempotency; backup/restore; admin access review; policies/business details approved; mobile/desktop review; monitoring configured.
