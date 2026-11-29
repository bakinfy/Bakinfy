# BAKINFY

Premium 100% eggless bakery — Corporate brand site, B2C online ordering, B2B wholesale ordering and a public Locations app. Launching in Varanasi, India. Approved direction: **ONE BRAND. FOUR INDEPENDENT APPLICATIONS. ONE SHARED BUSINESS BACKBONE.**

> **Foundation phase.** The storefront, catalogue, cart, checkout, authentication, payments and admin are not implemented yet. This repository currently contains the technical foundation, design tokens, documentation and a temporary brand placeholder page.

> **Documentation baseline (2026-11-19; UDE decision closure 2026-11-20; Phase 03.1.1 evidence revision 2026-11-25).** The founder-supplied pack in `BAKINFY_Project_Documentation/` is the product source baseline. The single maintained documentation set is `docs/00–60`, including the approved Phase 02 UI/UX specifications, the Phase 02.1 reconciliation, the UDE architecture set, the Phase 03 technical blueprint and the Phase 03.1 / 03.1.1 decision-closure research. The four hosts, four applications, shared Commerce engine, dedicated Admin, dedicated Locations and root-level Admin routes are **founder-approved** (`ADR-001`, 2026-11-20); technical ADRs `ADR-002`–`ADR-009` remain **Proposed** pending founder review. Prior root drafts are archived at `docs/archive/root-drafts-2026-11-19/` for provenance only. See [14 — Requirements traceability](docs/14-requirements-traceability.md).

## Stack

- Next.js 16.4.6 (App Router, Turbopack)
- React 19.3
- TypeScript 5 (strict)
- Tailwind CSS 4.3.3 via `@tailwindcss/turbopack`
- ESLint 9

## Prerequisites

- Node.js >= 20.9 (required by Next.js 16)
- npm — `package-lock.json` is the source of truth

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Turbopack development server |
| `npm run build` | Production build, including type-checking and Cache Components validation |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint (flat config) |

`next lint` no longer exists in Next.js 16, and `next build` does not run ESLint.

## Focused checks

```bash
# One file
npx eslint app/page.tsx

# Typecheck (after next dev/build has generated .next/types)
npx tsc --noEmit

# Debug prerender failures without stopping at the first route
npx next build --debug-prerender
```

There is no test runner or CI configured yet. See [11 — QA and testing](docs/11-quality-assurance-and-testing.md).

## Project structure

```txt
app/                  routes, layouts and global styles
docs/                 canonical product, design and engineering documentation
docs/archive/         superseded drafts, historical only
public/               static assets
next.config.ts        Next.js and Turbopack configuration
app/globals.css       design tokens and base styles
```

Planned project boundaries (not all created yet): `components/ui/` for primitives, domain components, `lib/` for utilities and validation, `server/` for server-only data access, and `types/`.

The founder-approved target is four independent applications: `www.bakinfy.com` (Corporate), `shop.bakinfy.com` (Commerce), `admin.bakinfy.com` (Admin) and `locations.bakinfy.com` (Locations). The proposed workspace layout (`ADR-002`) is `apps/corporate`, `apps/commerce`, `apps/admin`, `apps/locations`, `services/api` and `packages/*`. Admin uses root-level routes; no `/admin/*` alias exists. See [24 — UDE architecture](docs/24-unified-digital-ecosystem-architecture.md).

## Documentation

- [00 — Project charter](docs/00-project-charter.md)
- [01 — Product requirements](docs/01-product-requirements.md)
- [02 — Information architecture](docs/02-information-architecture.md)
- [03 — User journeys](docs/03-user-journeys.md)
- [04 — UI/UX design specification](docs/04-ui-ux-design-specification.md)
- [05 — Website architecture](docs/05-website-architecture.md)
- [06 — Database and data model](docs/06-database-and-data-model.md)
- [07 — API and integration contracts](docs/07-api-and-integration-contracts.md)
- [08 — Admin and commerce operations](docs/08-admin-and-commerce-operations.md)
- [09 — Security, privacy and compliance](docs/09-security-privacy-and-compliance.md)
- [10 — SEO, content and analytics](docs/10-seo-content-and-analytics.md)
- [11 — QA and testing](docs/11-quality-assurance-and-testing.md)
- [12 — Deployment and environments](docs/12-deployment-and-environments.md)
- [13 — Open decisions and assumptions](docs/13-open-decisions-and-assumptions.md)
- [14 — Requirements traceability](docs/14-requirements-traceability.md)
- [15 — UI/UX strategy](docs/15-ui-ux-strategy.md)
- [16 — Design system](docs/16-design-system.md)
- [17 — Page wireframes](docs/17-page-wireframes.md)
- [18 — Component specifications](docs/18-component-specifications.md)
- [19 — Interaction and state specification](docs/19-interaction-and-state-specification.md)
- [20 — Responsive design specification](docs/20-responsive-design-specification.md)
- [21 — Accessibility specification](docs/21-accessibility-specification.md)
- [22 — Visual assets and content guide](docs/22-visual-assets-and-content-guide.md)
- [23 — UI/UX acceptance criteria](docs/23-ui-ux-acceptance-criteria.md)
- [24 — UDE architecture](docs/24-unified-digital-ecosystem-architecture.md)
- [25 — Application boundaries and deployment](docs/25-application-boundaries-and-deployment.md)
- [26 — Shared services and API architecture](docs/26-shared-services-and-api-architecture.md)
- [27 — Cross-subdomain identity and security](docs/27-cross-subdomain-identity-and-security.md)
- [28 — Ecosystem implementation roadmap](docs/28-ecosystem-implementation-roadmap.md)
- [29 — Repository and package architecture](docs/29-repository-and-package-architecture.md)
- [30 — Application technical specifications](docs/30-application-technical-specifications.md)
- [31 — Backend modular architecture](docs/31-backend-modular-architecture.md)
- [32 — Database logical architecture](docs/32-database-logical-architecture.md)
- [33 — API architecture and contracts](docs/33-api-architecture-and-contracts.md)
- [34 — Identity and authorization design](docs/34-identity-and-authorization-design.md)
- [35 — Commerce and pricing engineering](docs/35-commerce-and-pricing-engineering.md)
- [36 — Payment architecture](docs/36-payment-architecture.md)
- [37 — Background jobs and events](docs/37-background-jobs-and-events.md)
- [38 — Storage and media architecture](docs/38-storage-and-media-architecture.md)
- [39 — Infrastructure and deployment design](docs/39-infrastructure-and-deployment-design.md)
- [40 — Environment and secrets management](docs/40-environment-and-secrets-management.md)
- [41 — Testing and quality engineering](docs/41-testing-and-quality-engineering.md)
- [42 — Observability and operations](docs/42-observability-and-operations.md)
- [43 — Performance and security engineering](docs/43-performance-and-security-engineering.md)
- [44 — Technical implementation roadmap](docs/44-technical-implementation-roadmap.md)
- [45 — Technical traceability and gap register](docs/45-technical-traceability-and-gap-register.md)
- [46 — Technical decision closure overview](docs/46-technical-decision-closure-overview.md)
- [47 — Monorepo and tooling decision](docs/47-monorepo-and-tooling-decision.md)
- [48 — Backend framework and runtime decision](docs/48-backend-framework-and-runtime-decision.md)
- [49 — Database and ORM decision](docs/49-database-and-orm-decision.md)
- [50 — Identity provider and session decision](docs/50-identity-provider-and-session-decision.md)
- [51 — Background jobs and execution validation](docs/51-background-jobs-and-execution-validation.md)
- [52 — Storage and media provider decision](docs/52-storage-and-media-provider-decision.md)
- [53 — Hosting and deployment decision](docs/53-hosting-and-deployment-decision.md)
- [54 — API contract and type generation decision](docs/54-api-contract-and-type-generation-decision.md)
- [55 — CI, testing and quality toolchain](docs/55-ci-testing-and-quality-toolchain.md)
- [56 — Observability, backup and operations](docs/56-observability-backup-and-operations.md)
- [57 — End-to-end reference stack](docs/57-end-to-end-reference-stack.md)
- [58 — Architecture security and risk review](docs/58-architecture-security-and-risk-review.md)
- [59 — Technology cost and operational analysis](docs/59-technology-cost-and-operational-analysis.md)
- [60 — Founder decision register and implementation readiness](docs/60-founder-decision-register-and-implementation-readiness.md)
- [ADR-001 — Four-application UDE (accepted)](docs/decisions/001-four-application-ude.md)
- [ADR-002 — Monorepo tooling and package manager (accepted 2026-11-25)](docs/decisions/002-monorepo-and-package-manager.md)
- [ADR-003 — Backend runtime and framework (accepted 2026-11-25)](docs/decisions/003-backend-runtime-and-framework.md)
- [ADR-004 — Data access and ORM (accepted 2026-11-25)](docs/decisions/004-data-access-and-orm.md)
- [ADR-005 — Background job execution (accepted 2026-11-25)](docs/decisions/005-background-job-execution.md)
- [ADR-006 — Identity provider and sessions (proposed)](docs/decisions/006-identity-provider-and-sessions.md)
- [ADR-007 — Storage and media provider (proposed)](docs/decisions/007-storage-and-media-provider.md)
- [ADR-008 — Hosting and deployment (proposed)](docs/decisions/008-hosting-and-deployment.md)
- [ADR-009 — API contract style (proposed)](docs/decisions/009-api-contract-style.md)
- [Architecture decision record template](docs/decisions/000-template.md)
- [Archive index](docs/archive/README.md)

The founder-supplied source pack remains in `BAKINFY_Project_Documentation/` for provenance. Do not maintain a second working documentation set there; update the canonical `docs/` files and the traceability matrix when a decision changes.

## Current scope

- Verified Phase 02.1 baseline: 49 P0/AC/T, 56 canonical routes, 53 page/state specs, 134 components, 35 interactions and 8 supporting checks.
- Post-amendment targets: 53 P0/AC/T, 62 host-qualified routes (Corporate 9, Commerce 29, Admin 20, Locations 4), 59 page/state specs, 139 components, 39 interactions and 15 supporting checks.
- Approved P0: configurable delivery date/time selection (only admin-configured valid slots), custom-cake enquiry/quote, P0 admin content and quote management, and the focused Locations minimum scope in `docs/01`.
- Founder-approved UDE: four independent applications on four exact hosts, one shared Commerce engine, dedicated Admin with root-level routes, dedicated Locations for company-owned and franchise-operated outlets, and no franchise/partner subdomains at launch.
- Technical direction (`ADR-002`–`ADR-005` accepted 2026-11-25; `ADR-006`–`ADR-009` proposed): Turborepo + pnpm monorepo (`npm workspaces` fallback), NestJS + `FastifyAdapter` modular-monolith backend (`NodeAdapter` v12+ alternative), Prisma ORM + central **Supabase PostgreSQL** (`ap-south-1` Mumbai, Studio for DB admin; no Neon), PG durable outbox/jobs + bounded in-process runner on always-allocated `min-instances >= 1`, **Supabase Auth** (Email OTP/Magic Link, Google, Phone OTP, Admin TOTP `aal2`) with host-only `__Host-` cookies, Cloudflare R2, Vercel Pro + Cloud Run Mumbai (`asia-south1`) + `api.bakinfy.com`, and REST + OpenAPI 3.1.0 contract-first `/v1`.
- Confirmed decisions: Razorpay (sandbox first), separate order/payment/fulfilment states, B2B price precedence (active override > applicable tier > base wholesale, no stacking), guest checkout with optional accounts, approved-membership B2B access, canonical quote routes and admin usability from 320px.
- Coupons/promotions are P1. Direct custom-cake add-to-cart purchase is deferred.
- Brand colour, typography, spacing, radius, shadow and semantic tokens in `app/globals.css`.
- A minimal BAKINFY placeholder page using the new tokens.
- No Supabase, Razorpay, storage, authentication, payment or order-processing integration.
- No catalogue data, prices, MOQ values, delivery charges, tax rates or business policies have been invented.
- Phase 02 UI/UX documentation (`docs/15–23`) is approved. The UDE direction, four hosts and root-level Admin routes (`ADR-001`, 2026-11-20) are founder-approved. Phase 03 (`docs/29–45`) and Phase 03.1/03.1.1 decision-closure research (`docs/46–60`) are complete; `ADR-002`–`ADR-009` remain **Proposed** pending founder review. No product catalogue, authentication, database schema, payment or cloud deployment has been built yet.
