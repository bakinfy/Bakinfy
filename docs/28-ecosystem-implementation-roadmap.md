# 28 — Ecosystem Implementation Roadmap

> Status: **Foundation direction and four hosts founder-approved (`ADR-001`, 2026-11-20); `ADR-002`–`ADR-005`, `ADR-007`–`ADR-009` Accepted with conditions (`2026-11-25`, subject to recorded conditions/spikes/deferred private uploads/open validation gates; `cdn.bakinfy.com` & `api.bakinfy.com` via Cloudflare Worker approved); `ADR-006` remains Proposed (Supabase Auth selected for review; formal founder approval outstanding).** Documentation-only phase; **implementation authorization is NOT GRANTED**.
>
> This roadmap sequences the UDE architecture without pretending that implementation is authorised. Dates, staffing, and commercial values remain TBD.

## 0. Decision classification

### Founder-approved

Four applications on the four exact hosts, independent route trees and deployment boundaries, one shared Commerce engine, dedicated Admin with root-level routes, dedicated Locations for company-owned and franchise-operated outlets, and no franchise/partner subdomains at launch.

### Accepted & proposed technical choices (updated 2026-11-25)

Accepted with conditions: Turborepo + pnpm (`ADR-002`), NestJS + `FastifyAdapter` (`ADR-003`, pre-T3 spike pending), Prisma ORM (`ADR-004`, Prisma Migrate exclusive for DDL), PG durable outbox/jobs + bounded in-process runner on always-allocated `min-instances >= 1` + `>= 1 vCPU` (`ADR-005`, 6 conditions), **Cloudflare R2 (`ADR-007`, `bakinfy-public` via `cdn.bakinfy.com` active public scope; `bakinfy-private` reserved with private B2B/customer uploads deferred & disabled at launch)**, **Hosting & DB (`ADR-008`, 6 conditions & 6 open validation gates: Vercel `bom1` Hobby dev / Pro commercial launch, Cloud Run `asia-south1` behind Cloudflare Worker / Edge Proxy `api.bakinfy.com` with origin auth & anti-bypass, Supabase Pro `ap-south-1` with daily 7d backups & no PITR at launch, Studio inspection only, no Neon)**, and **REST + OpenAPI 3.1.0 contract-first `/v1` + `openapi-typescript` + Zod (`ADR-009`, 4 conditions)**. **Proposed (selected for review — formal founder approval outstanding):** **Supabase Auth (`ADR-006`, 7 proposed conditions & 7 pre-T4 validations: Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`, no passwords, host-only `__Host-` BFF cookies)**.

### Unresolved

Formal founder approval of `ADR-006` (identity & sessions), plus all open technical validation gates (`ADR-003` pre-T3 spike, `ADR-005` runtime/pool conditions, `ADR-006` 7 proposed conditions & 7 pre-T4 auth validations, `ADR-007` upload/CORS/lifecycle/residency/private-download validations, `ADR-008` 6 open validations including Supavisor `:6543`, Prisma `:5432`, restore drill, Cloud Run `1 vCPU`/`SIGTERM`, Cloudflare Worker anti-bypass/TLS/CORS/Host/`rawBody` webhook check, and Vercel `bom1`, `ADR-009` CI `contract-check`), DNS provider/records, Admin role matrix, session lifetimes, Admin MFA recovery SOP, Phone↔Email/Google merge policy, legal India data-residency confirmation, notification/analytics/search/rate-limiting providers, CI stack approval (`docs/55`), Category D account validations and all Category C commercial/policy values. **Implementation authorization is NOT GRANTED.**

### Future expansion

`franchise.bakinfy.com`, `partners.bakinfy.com`, Corporate careers/blog, franchise-management tooling, partner portals, advanced mapping/search/filtering/analytics, separate worker deployment and multi-outlet routing. None is created or routed.

## 1. Starting point

The repository is at the end of Phase 02.1 documentation reconciliation:

- `docs/00`–`docs/23` are the approved Phase 01/02 baseline.
- The four hosts, four applications, shared Commerce engine, dedicated Admin/Locations and root-level Admin routes are **founder-approved** (`ADR-001`, 2026-11-20); `ADR-002`–`ADR-005`, `ADR-007`–`ADR-009` are **Accepted with conditions** (`2026-11-25`, subject to recorded conditions/pre-T3 spike/deferred private uploads/open technical validation gates); **`ADR-006` remains Proposed** (Supabase Auth selected for review; formal founder approval outstanding).
- A workspace scaffold (`apps/*`, `packages/*`, `services/api`) was created alongside the preserved root `app/` placeholder prior to Phase 03.1.1, but no database schema, auth, Cloudflare Worker, R2 bucket, payment integration, DNS record or cloud deployment exists.
- Production implementation remains blocked: **implementation authorization is NOT GRANTED** awaiting formal founder approval of `ADR-006`, completion of open pre-implementation validation gates (`docs/61`, `ADR-003`/`005`/`006`/`007`/`008`/`009`), and open gates (`UDE-G4`, `UDE-G6`, `UDE-G7`).

## 2. Approval gates

| Gate | Decision | Evidence | Blocks |
| --- | --- | --- | --- |
| UDE-G1 | Four applications, exact hosts and route ownership | `docs/24`–`docs/25`, `docs/02`, `docs/14`, `ADR-001` | **CLOSED — founder-approved (2026-11-20)** |
| UDE-G2 | Approve one backend/API, one database, module boundaries and no separate worker initially | `docs/24`, `docs/26`, `docs/06`, `ADR-003`–`005`, `ADR-009` | **CLOSED — founder-approved (2026-11-25; `ADR-003` pre-T3 spike, `ADR-005` 6 conditions, and `ADR-009` 4 conditions apply)** |
| UDE-G3 | Approve monorepo/package-manager model (`ADR-002`) | `ADR-002`, `docs/25`, `docs/26` | **CLOSED — founder-approved (2026-11-25)** |
| UDE-G4 | Approve host-scoped identity and no blanket cookie | `docs/27`, `docs/09`, `ADR-006` | **OPEN — `ADR-006` Proposed (Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validation tests outstanding)** |
| UDE-G5 | Locations dedicated app, minimum P0 scope and routes | `docs/01`, `docs/02`, `docs/17`–`docs/23`, `ADR-001` | **CLOSED — founder-approved (2026-11-20)** |
| UDE-G6 | Approve commercial/policy values required for the next slice | `docs/13`, `docs/22` | Open — blocks affected checkout/content/location publishing |
| UDE-G7 | Approve deployment target, DNS provider, storage (`ADR-007`) and environment model | `docs/12`, `docs/25`, `ADR-007`, `ADR-008` | **Conditional / Open Validations** — `ADR-007` & `ADR-008` (2026-11-25) **Accepted with conditions**; DNS provider records & all 6 technical validation gates remain **OPEN**; implementation NOT authorized |

A gate can be approved with recorded conditions. Silence is not approval.

## 3. Workstreams

| Workstream | Scope | Primary owners | Depends on |
| --- | --- | --- | --- |
| W1 — Architecture and repository | Monorepo decision, app shells, shared config, ownership, ADRs | Engineering | UDE-G1/UDE-G3 |
| W2 — Identity and security | Issuer choice, sessions, audience model, CSRF/CORS/CSP, admin access | Engineering/security | UDE-G4 |
| W3 — Data and backend core | Schema, migrations, module contracts, audit, read models | Backend/data | UDE-G2/G4 |
| W4 — Catalogue, pricing and content | Product/category/variant, prices/tiers/overrides, content, SEO | Backend + Admin + Commerce | W3 |
| W5 — Commerce B2C | Catalogue, cart, checkout, slots, Razorpay, orders, guest access | Engineering | W3/W4, commercial values |
| W6 — Commerce B2B | Application, verification, protected catalogue, MOQ, tiers, quote, repeat order | Engineering | W3/W4/W5 foundations |
| W7 — Admin | Shell, permissions, catalogue/pricing/orders/business/quote/content/delivery/location operations | Engineering | W3/W4 |
| W8 — Locations | Public app, outlet publication, city pages, local SEO | Engineering | W3/W7, approved location data |
| W9 — Cross-app integration | Links, identity handoff, cache invalidation, end-to-end journeys | Engineering/QA | W1–W8 |
| W10 — Launch readiness | Performance, accessibility, security, backup/restore, monitoring, runbooks | Engineering/QA/founder | All |

## 4. Phase sequence

The numbering below is a delivery recommendation, not an authorisation. Each phase ends in a review gate.

### Phase 03 — Architecture foundation and repository

**Goal:** make the repository capable of holding four applications and one backend without building product features.

Exit criteria:

- UDE-G1, UDE-G2 and UDE-G3 approved.
- Monorepo layout and package boundaries documented and scaffolded.
- Shared tokens/UI baseline and contract tooling established.
- Root-app migration plan approved; no production traffic exists yet.
- ADRs record the monorepo, package manager, API contract and host model.
- Lint, typecheck, build and contract checks work per affected project.
- No product UI beyond a health/foundation shell is claimed as complete.

**Do not:** build storefront pages, admin CRUD, auth, payments or database tables in this phase beyond what the foundation strictly requires.

### Phase 04 — Identity, data and backend foundation

**Goal:** establish the shared backbone.

Exit criteria:

- UDE-G4 approved.
- Central identity issuer selected; audience/client model and session tests pass.
- One database with module-owned schema and migration tooling.
- Catalogue, pricing, content, locations, audit and identity contracts documented and tested.
- Host-scoped session, CSRF/CORS/CSP and secret-handling tests pass.
- Backend health, observability, backup/restore and migration rollback drills pass.
- No production data; synthetic fixtures only.

### Phase 05 — Corporate and Locations public surfaces

**Goal:** ship the brand and location discovery experiences on governed content.

Exit criteria:

- Corporate routes and Locations routes match `docs/02`.
- Content and outlet data are Admin-managed, not hardcoded.
- Locations publishing workflow, publication states and cache invalidation work.
- Location structured data, maps/consent and local SEO are verified.
- Corporate→Commerce/Locations/B2B links are correct and canonical.
- No product price, policy or outlet fact is invented.
- Responsive, accessibility and content approval pass.

### Phase 06 — Commerce B2C

**Goal:** deliver the approved B2C journey.

Exit criteria:

- Catalogue, category, product, search, cart, checkout, slot selection, Razorpay sandbox, order confirmation and guest access pass.
- Server-side price/total/slot verification and payment idempotency pass.
- Guest checkout works without an account; optional accounts remain optional.
- Payment/order/fulfilment states remain separate.
- Corporate→Commerce and Commerce→Corporate policy links are canonical.
- Private-page indexation, caching and access controls pass.

### Phase 07 — Commerce B2B

**Goal:** deliver approved-business ordering on the same commerce engine.

Exit criteria:

- Public wholesale proposition and application work.
- Admin verification and membership enforcement work.
- Protected catalogue/prices, MOQ, tiers and negotiated overrides obey the confirmed precedence and never stack.
- Bulk cart/checkout, quotes, repeat orders and business dashboard pass.
- B2C/B2B isolation tests pass on the same backend.
- No B2B price leaks to public caches or Corporate pages.

### Phase 08 — Admin operations completion

**Goal:** complete the operational surface required to run the ecosystem.

Exit criteria:

- All Admin P0 routes and page specs are implemented, including locations.
- Permissions, audit, publish/unpublish, content, delivery and quote operations pass.
- Admin is usable from 320px and works without public-app dependencies.
- Admin cannot assert payment or bypass domain state machines.
- No public registration; no Admin route on public hosts.

### Phase 09 — Cross-application hardening and launch readiness

**Goal:** prove the four applications behave as one brand and one business.

Exit criteria:

- End-to-end journeys across Corporate, Commerce, Admin and Locations pass.
- Host/session isolation, CORS/CSP, redirect safety and no-blanket-cookie tests pass.
- Contract compatibility and independent rollback drills pass.
- Catalogue/content/location invalidation across apps is verified.
- Performance budgets, WCAG 2.2 AA review, SEO/sitemap/robots and structured data pass.
- Backup/restore, monitoring, alerting, incident runbook and support process are ready.
- Founder sign-off on launch content, policies and commercial values.

## 5. Repository migration sequence

Only after UDE-G1/G3 approval:

1. Freeze the current root-app placeholder as the reference foundation.
2. Add the workspace configuration and shared packages without deleting the existing app.
3. Create empty application shells with health pages and no product claims.
4. Move design tokens and shared primitives into packages; preserve visual output.
5. Introduce the backend skeleton, contract package and migration tooling.
6. Move or recreate the root app as Corporate/Commerce only when the approved shell is ready.
7. Add CI checks per affected project and a contract compatibility check.
8. Retire the temporary root app only after the new app owns the route and a rollback path is proven.

No big-bang rewrite. The current repository has no production traffic, so migration risk is lower, but history and documentation continuity still matter.

## 6. Test and release gates by phase

| Area | Minimum evidence |
| --- | --- |
| Architecture | Route ownership, package boundaries, contract build, independent deploy/rollback |
| Data | Migration up/down or forward-fix, constraints, restore, module ownership |
| Identity | Cross-host session isolation, audience denial, CSRF/CORS/CSP, token revocation |
| Commerce | Price/MOQ/slot tampering, idempotency, Razorpay sandbox, webhook replay, order/payment/fulfilment separation |
| B2B | Membership/tenant isolation, price precedence/no stacking, quote states, repeat-order revalidation |
| Admin | Permission matrix, audit, publish gates, 320px operation, no public registration |
| Locations | Published-only reads, publish/archive propagation, hours/service truth, city-page eligibility, local SEO |
| Cross-app | Corporate→Commerce→Admin→Locations journeys, canonical links, no private data in URLs, cache isolation |
| Accessibility | WCAG 2.2 AA checks, keyboard, focus, contrast, reduced motion |
| Performance | p75 LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 once measurable; no private cache leakage |

## 7. Rollout and rollback

- Deploy backend migrations before dependent app releases using expand–contract.
- Deploy a new application independently behind its canonical host after smoke tests.
- Keep the previous app build available for rollback; rollback must not depend on a database downgrade where data is already written.
- Feature flags are allowed only for reversible, documented behaviour; they do not replace access control.
- Payment and order changes require a reconciliation check after rollout.
- Location publication/closure requires cache invalidation confirmation before considering the change complete.
- A failed cross-app contract check blocks the release, not just the affected page.

## 8. Risks and decision dependencies

| Risk/dependency | Effect | Mitigation |
| --- | --- | --- |
| Founder approval delayed | No implementation starts | Keep docs reviewable; resolve gates in order |
| Monorepo tooling not accepted | Repository plan changes | npm workspaces fallback preserves app boundaries |
| Identity provider undecided | Auth work blocked | Prototype only after provider decision; do not fake SSO |
| Commercial values missing | Checkout/catalogue publishing blocked | Render unconfigured; do not invent |
| Hosting/DNS undecided | Cannot verify host-scoped cookies or canonical SEO | Approve deployment target before auth/SEO launch |
| Admin role matrix missing | Permission implementation blocked | Use deny-by-default and document proposed roles only |
| Locations data not approved | Locations publishing blocked | Seed synthetic fixtures; no fake outlets/hours |
| Content/asset approval missing | Public launch blocked | Use explicit placeholders; no stock/AI fake assets |
| Shared backend becomes a bottleneck | Delivery slows | Module ownership, read models and later extraction only with evidence |
| Contract drift | Cross-app failures | OpenAPI contract tests and coordinated versioning |

## 9. Definition of done for the UDE

The ecosystem is not "done" because four apps exist. It is done for a release only when:

- every canonical route has one host and one owner;
- every public experience is accessible and truthful;
- B2C and B2B share one commerce engine without leaking protected data;
- Admin operations are permissioned, audited and independent;
- Locations publishes only approved outlet facts;
- sessions are host-scoped and audiences cannot be substituted;
- one database has clear module ownership and tested backup/restore;
- contracts, migrations, deployments and rollbacks are independently verifiable;
- no placeholder, invented commercial value or fake integration is presented as live functionality;
- founder approval and launch gates are recorded.

## 10. Related documents

- [00 — Project charter](00-project-charter.md)
- [12 — Deployment and environments](12-deployment-and-environments.md)
- [13 — Open decisions and assumptions](13-open-decisions-and-assumptions.md)
- [14 — Requirements traceability](14-requirements-traceability.md)
- [24 — Unified digital ecosystem architecture](24-unified-digital-ecosystem-architecture.md)
- [25 — Application boundaries and deployment](25-application-boundaries-and-deployment.md)
- [26 — Shared services and API architecture](26-shared-services-and-api-architecture.md)
- [27 — Cross-subdomain identity and security](27-cross-subdomain-identity-and-security.md)
