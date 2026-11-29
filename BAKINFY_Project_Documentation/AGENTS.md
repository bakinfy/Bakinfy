# BAKINFY — Founder Pack Agent Instructions (Source Baseline)

> Source-only notice: the maintained, reconciled documentation is the root `docs/00–60` set, including the approved Phase 02 UI/UX baseline, the Phase 02.1 reconciliation and the UDE architecture set, and the canonical agent rules are the root `AGENTS.md`. If this pack differs from the root set, the root set records the approved 2026-11-19 decisions and the 2026-11-20 founder-approved UDE direction with separated technical recommendations. Do not treat this pack as a parallel working documentation stream.

## Before every task
Read this file, relevant `docs/`, and the task prompt. Inspect the repository, package versions, current git diff and existing conventions before editing.

## Product facts
- BAKINFY is a premium, 100% eggless bakery.
- Launch geography: Varanasi, Uttar Pradesh, India.
- One central kitchen.
- B2C and B2B launch together.
- Confirmed initial categories: Cakes; Pastries; Tiramisu & speciality desserts; Brownies & dessert bars; Custom & celebration cakes.
- B2B audiences: cafés, restaurants, hotels, retailers, wholesalers, event planners and corporate buyers.
- B2B pricing model: fixed wholesale prices, quantity tiers and negotiated prices for verified businesses.
- Admin must manage catalogue, prices and category visibility without frontend code changes.
- Do not treat example product ideas as approved SKUs.

## Brand
Palette: Royal Navy `#182D71`; Champagne Gold `#C6A66B`; Vanilla Ivory `#F7F2E8`; Cocoa Brown `#563B32`; Biscuit Beige `#D5B99A`; Caramel `#A66C4C`; White `#FFFFFF`.
Tagline “The Art of Fine Baking.” is provisional.
Design references: Apple (editorial polish), Starbucks (ordering clarity), Airbnb (discovery), Stripe (B2B professionalism). Do not copy their assets, code, logos or copy.

## Truth and safety
- CONFIRMED facts may be implemented.
- PROPOSED choices must be identified and reviewed if consequential.
- TBD commercial, legal and operational rules must not be invented.
- Never fabricate products, SKUs, prices, inventory, delivery fees, tax rates, MOQs, opening hours, testimonials, ratings, certifications or food claims.
- Do not claim a delivery slot is available unless actual configured capacity validates it.

## Engineering
- Respect installed framework versions; inspect docs before upgrading.
- TypeScript strict; avoid `any`.
- Server Components by default; client components only for interactivity.
- Keep business logic outside presentation components.
- Validate untrusted inputs at server boundaries.
- Enforce all permissions server-side.
- Never trust client-submitted price, discount, stock, role, tax or order total.
- Never expose secrets or service-role credentials to the browser.
- Use database constraints/transactions for critical commerce operations.
- Payment verification must be server-side; webhook handling idempotent.
- Persist order item snapshots so catalogue edits do not rewrite history.
- Accessible semantic HTML, keyboard support, visible focus, responsive mobile-first layouts.
- Optimise images, fonts and scripts; respect reduced-motion preferences.
- Avoid unnecessary dependencies and premature microservices.

## Workflow
1. State task understanding and relevant docs.
2. Inspect code and identify affected files.
3. Present concise plan.
4. Implement only the approved scope.
5. Run relevant lint, typecheck, tests and build.
6. Check responsive, loading, empty, error and success states.
7. Report changed files, decisions, actual test results, gaps and next step.
8. Never claim a check passed unless it was run.
9. Do not deploy, push, mutate production data or apply destructive migrations without explicit approval.

## Done means
Acceptance criteria met; responsive and accessible; important states handled; tests run and reported; no unrelated scope silently added.
