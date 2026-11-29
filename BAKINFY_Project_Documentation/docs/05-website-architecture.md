# 05 — Website Architecture

## Goals
One deployable app initially; clean boundaries; shared commerce core with B2C/B2B policies; secure server-side enforcement; testable modules.

## Proposed stack
Next.js App Router, TypeScript strict, Tailwind CSS, accessible custom components (shadcn/ui selectively), Framer Motion selectively, Supabase PostgreSQL/Auth, Zod, Razorpay, Vercel. Data access (Prisma vs Supabase server client), media (Cloudinary vs Supabase Storage), notifications and analytics provider are TBD. Inspect installed versions and official docs before installing.

## Layers
1. Experience: storefront, account, business portal, admin.
2. Application: use cases/actions.
3. Domain: pricing, eligibility, order state, MOQ/tier validation.
4. Data: repositories, queries, transactions, migrations.
5. Integrations: payment, notifications, media, analytics.
6. Operations: logs, monitoring, audit, backup and deployment.

## Suggested source structure
```text
src/
  app/(store)/ (account)/ wholesale/ business/ admin/ api/
  components/ui/ layout/ commerce/
  features/catalogue/ cart/ checkout/ orders/ businesses/ quotes/ admin/ content/
  lib/auth/ db/ payments/ storage/ validation/ security/ observability/
  server/services/ repositories/
  types/
```
Adapt to generated project; do not create empty abstractions needlessly.

## Rendering
Server Components by default. Client Components only for interactive controls. Use server actions/route handlers consistently. Public catalogue may be cached with controlled invalidation; cart, business prices, accounts, orders and admin data must be private. Dynamic metadata/canonical URLs. Optimise images and fonts.

## Access model
Visitor: published public catalogue.
Customer: own profile, addresses, orders.
Applicant: own application/status.
Approved business: permitted wholesale catalogue/prices/quotes/orders.
Admin: role-limited operations.
All access decisions server-side; never trust browser role/approval claims.

## Domain modules
Catalogue; Pricing; Cart; Checkout/Orders; Business accounts; Quotes; Fulfilment; Admin/content.

## Transaction boundaries
Order and line snapshot creation; inventory reservation if used; payment state transitions; quote conversion; business approval + audit. Use idempotency keys/unique provider event IDs.

## Error handling
Typed expected domain errors, safe messages, detailed safe logs, request correlation, retry only idempotent operations.

## ADRs required
Data access/ORM, auth/session, guest checkout, inventory model, pricing precedence, payment lifecycle, delivery capacity, media provider and notification provider.
