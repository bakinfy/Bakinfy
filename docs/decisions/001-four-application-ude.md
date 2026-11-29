# ADR-001 — Four-application Unified Digital Ecosystem

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-20; **amended 2026-11-27 (Single-App `/x` System)** |
| Date | 2026-11-20 |
| Decision owner | Founder / architecture owner |
| Approver | Founder |
| Related requirements | P0-SF-01–12, P0-B2C-01–10, P0-B2B-01–12, P0-ADM-01–15, P0-LOC-01–04 |
| Related documents | `docs/00`, `docs/02`, `docs/05`, `docs/06`, `docs/07`, `docs/09`, `docs/12`, `docs/13`, `docs/14`, `docs/24`–`docs/28`, `ADR-002` |
| Supersedes | Prior single-app/admin-under-`/admin` architecture baseline and the superseded seven-subdomain proposal |
| Superseded by | None |

## Context

BAKINFY needs a brand-led public presence, B2C commerce, B2B wholesale ordering, protected operations and public outlet discovery. The earlier baseline assumed one Next.js application with Admin routes under `/admin`. The founder approved the UDE direction on 2026-11-20 and then confirmed the exact Day-One domains and route convention.

The four experiences have different audiences, access rules, release risks and SEO surfaces. B2C and B2B must not duplicate catalogue, pricing, order or payment logic.

## Founder-approved decision

*(2026-11-27 Founder Amendment: Subdomain applications are retired completely. BAKINFY operates as a **single unified web application** at `https://www.bakinfy.com` (`apps/corporate`) using `/x` path-based routing for Storefront & Brand (`/`, `/shop`, `/categories/[slug]`, `/products/[slug]`, `/checkout`, `/custom-cakes`), Protected Admin Operations (`/admin/*`: `/admin/login`, `/admin/dashboard`, `/admin/products`, `/admin/categories`, `/admin/content`, `/admin/orders`, `/admin/quotes`, `/admin/delivery`), and Public Locations (`/locations`). No separate `admin.`, `locations.`, `shop.`, `partners.`, or `franchise.` subdomains are created or deployed.)*

Adopt **three** Day-One frontend applications, each with its own route tree and deployment boundary:

| Application | Founder-approved canonical host |
| --- | --- |
| Storefront & Corporate (`apps/corporate`) | `https://www.bakinfy.com` |
| Admin (`apps/admin`) | `https://admin.bakinfy.com` |
| Locations (`apps/locations`) | `https://locations.bakinfy.com` |

Additional approved constraints:

- B2C and B2B are separate experiences inside one shared Commerce application and commerce engine.
- Admin is a separate protected application with no public registration.
- Locations is a dedicated Day-One application supporting company-owned and franchise-operated physical outlets. It is not a franchise-management portal.
- Admin uses **root-level routes** on its dedicated host (`/login`, `/dashboard`, `/products`, `/categories`, `/orders`, `/businesses`, `/quotes`, `/locations`, `/settings`, and supporting routes). The former `/admin/*` prefix is not canonical; no redirect or duplicate canonical route is created because no public routes have shipped.
- `franchise.bakinfy.com` and `partners.bakinfy.com` are future applications only. Do not create them.
- No additional application subdomains are approved. *(2026-11-25 founder exception via `ADR-007` approval: **`cdn.bakinfy.com`** for public media delivery and **`api.bakinfy.com`** for backend API ingress are approved as **infrastructure-only hostnames**; they do not create additional applications.)*

The canonical route registry is `docs/02`; every existing route has exactly one application owner. IDs are preserved even where paths changed.

## Decisions not made by the founder

The following remain technical recommendations or unresolved choices and are not converted into founder-approved policy by this ADR:

- Monorepo tooling and package manager — see accepted `ADR-002`.
- Backend framework, ORM, migration tooling and API ingress hostname.
- DNS provider, hosting provider and deployment target.
- Identity provider, session lifetimes and MFA policy.
- Background job implementation details, provided the initial topology has **no separate worker deployment** (see `docs/26`).
- Admin role/permission matrix and all commercial/policy values.

## Options considered

| Option | Summary | Pros | Cons / risks | Verdict |
| --- | --- | --- | --- | --- |
| A | Four independent applications + one modular-monolith backend + one database | Clear audience boundaries, independent releases, isolated Admin, shared commerce invariants, one source of truth | More deployment units, contract/CI discipline, monorepo tooling | **Accepted** |
| B | One Next.js application with `/admin`, `/business`, `/locations` route groups | Fewer deployments and simplest initial tooling | Shared blast radius, coupled releases, weak host/SEO separation, contradicts approved direction | Rejected |
| C | Four applications + four databases | Strong app isolation on paper | Duplicated catalogue/pricing/orders/payments; irreconcilable state | Rejected |
| D | Microservices per domain | Independent scaling | Premature operational and consistency cost; small team and launch scale do not justify it | Rejected |
| E | Seven public subdomains / separate franchise app | More surfaces per audience | Superseded; no Day-One need; new subdomains not approved | Rejected |

## Consequences

### Positive

- Admin can be hardened, deployed and rolled back without public-app coupling.
- Corporate, Commerce and Locations can tune SEO, performance and navigation to their audiences.
- B2C and B2B still share one catalogue, price resolver, order/payment foundation and audit model.
- Root-level Admin routes remove redundant path segments on an already dedicated host.
- Locations can grow with published outlet records without a new app or subdomain.

### Negative / trade-offs

- Four app pipelines plus one backend pipeline require contract and CI discipline.
- Root-level Admin paths create host-qualified path collisions with Commerce (`/login`, `/quotes/[quoteId]`, `/products`, `/locations`). The host is therefore part of every canonical route.
- Shared design tokens and UI packages need governance to prevent drift.
- The repository must migrate from a single root app to the target workspace after the tooling ADR is approved.
- A modular monolith still requires strict module ownership to avoid a distributed-monolith outcome.

### Risks and mitigations

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| Shared backend becomes tightly coupled | Medium | High | Module ownership, no cross-module writes, contract tests, read models | Engineering |
| Four apps drift visually | Medium | Medium | Shared tokens/UI, cross-app visual review | Design/engineering |
| Host/path collision confusion | Medium | Medium | Host-qualified route registry; canonical URLs always name the host | Engineering |
| Monorepo tooling not approved | Low | Medium | `ADR-002` accepted (2026-11-25); npm-workspaces fallback retained | Founder/engineering |
| Route/SEO duplication | Medium | Medium | One owner per route, app sitemaps, no cross-host duplicate copy | Engineering/content |
| Locations data invented or stale | Medium | High | Admin-managed publication, verified fields, publish checklist, no inferred services | Founder/operations |

## Verification

- `docs/02` route sets and application totals match `docs/17` and `docs/14`.
- Every route has exactly one host-qualified owner.
- No canonical Admin route retains the `/admin` prefix.
- No route is implemented on two hosts as a fallback.
- Four exact domains are recorded as founder-approved in `docs/24` and `docs/25`.
- Future subdomains are documented but not created.
- Locations renders published records only and does not promise delivery/pickup.
- Contract, authorisation and independent rollback tests are run after implementation.

## Follow-up actions

| Action | Owner | Due or phase | Status |
| --- | --- | --- | --- |
| Approve `ADR-002` monorepo/package manager | Founder | Before Phase 03 | Complete (2026-11-25) |
| Record backend/API ingress ADR | Engineering | Phase 03/04 | Complete w/ open validation gates (`ADR-003`, `ADR-007`, & `ADR-008` accepted w/ conditions `2026-11-25`; `api.bakinfy.com` via Cloudflare Worker / Edge Proxy + origin auth + no direct `*.run.app` bypass; validation gates open) |
| Record identity provider ADR | Engineering/security | Phase 04 | Pending (`ADR-006` Proposed — Supabase Auth selected for review; formal founder approval & 7 pre-T4 validations outstanding) |
| Update remaining cross-document references after route change | Documentation owner | Same change | Complete |
| Verify host-scoped session and audience tests | Engineering/security | Phase 04 | Open |
| Begin Phase 03 implementation | Founder gate | After approvals | Blocked (awaiting final ADR review) |

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Accepted | Four domains, four independent apps, shared Commerce engine, dedicated Admin and Locations confirmed |
| 2026-11-20 | Founder | Accepted | Root-level Admin routes; future `franchise`/`partners` subdomains not created |
| 2026-11-26 | Founder | Amended | Merged Corporate (`www.bakinfy.com`) and Commerce (`shop.bakinfy.com`) into one unified Storefront & Corporate app at `https://www.bakinfy.com` (3 Day-One frontend apps: `www`, `admin`, `locations`); `partners.bakinfy.com` deferred until main e-commerce site is completed |

## References

- Founder pack: `BAKINFY_Project_Documentation/`
- Root documentation: `docs/00`, `docs/02`, `docs/13`, `docs/24`–`docs/28`
- Monorepo ADR: `docs/decisions/002-monorepo-and-package-manager.md`
- Traceability: `docs/14-requirements-traceability.md`
