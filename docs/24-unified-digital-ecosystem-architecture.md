# 24 — Unified Digital Ecosystem Architecture

> Status: **Founder-approved architecture direction and exact domains; technical recommendations remain proposed.** Documentation only. No frontend, backend, database, authentication, payment, DNS or deployment change is authorised by this document.
>
> This document establishes the target architecture for the BAKINFY Unified Digital Ecosystem (UDE). It reconciles the previously approved Phase 01 and Phase 02.1 decisions with the founder-approved direction: **ONE BRAND. FOUR INDEPENDENT APPLICATIONS. ONE SHARED BUSINESS BACKBONE.**
>
> The founder-supplied pack in `BAKINFY_Project_Documentation/` remains the product source baseline. The maintained documentation set is `docs/00`–`docs/60`; this document and `docs/25`–`docs/28` extend, and do not replace, the approved decisions in `docs/00`–`docs/23`.

## 0. Decision classification

### Founder-approved

- Four Day-One frontend applications on the exact hosts `www.bakinfy.com`, `shop.bakinfy.com`, `admin.bakinfy.com` and `locations.bakinfy.com`.
- Each application has its own route tree and deployment boundary.
- B2C and B2B are separate experiences inside one shared Commerce application and commerce engine.
- Admin is a separate protected application; Locations is a dedicated public Day-One application supporting company-owned and franchise-operated physical outlets, not a franchise-management portal.
- Admin uses root-level routes; the former `/admin/*` prefix is not canonical.
- `franchise.bakinfy.com` and `partners.bakinfy.com` are future applications only; no additional subdomains are approved.

### Recommended technical

- One modular-monolith backend/API and one central PostgreSQL database.
- Background job capability inside the backend initially, with **no separate worker deployment** until a measured need exists.
- Host-scoped, audience-bound sessions from a central identity issuer; no blanket parent-domain cookie.
- Independent build, deploy and rollback per application and backend.

### Unresolved

DNS provider, hosting provider, API ingress hostname, backend framework/ORM, identity provider, Admin role matrix, session lifetimes, notification/storage providers and all commercial/policy values.

### Future expansion

`franchise.bakinfy.com`, `partners.bakinfy.com`, Corporate careers/blog, franchise-management tooling, partner portals, advanced mapping/search/filtering/analytics and multi-outlet order routing. No subdomain, empty app or placeholder route is created for these.

## 1. Architecture decision

BAKINFY launches with four independently deployable, public-facing frontend applications and one shared backend:

| Application | Founder-approved canonical host | Day-one role |
| --- | --- | --- |
| Corporate | `www.bakinfy.com` | Brand, company, products overview, manufacturing story, careers/blog extension point, contact, policies and B2B links |
| Commerce | `shop.bakinfy.com` | B2C ordering and B2B wholesale ordering on one commerce engine with separate experiences |
| Admin | `admin.bakinfy.com` | Protected operations for catalogue, pricing, orders, businesses, quotes, content, delivery and locations |
| Locations | `locations.bakinfy.com` | Public outlet discovery, outlet detail and approved city/area pages |

These four domains are **founder-approved choices**, not proposals. No fifth Day-One subdomain is approved.

The shared backbone is:

- one central PostgreSQL database;
- one separately deployed **modular-monolith backend**;
- shared, versioned packages for design tokens, UI primitives, contracts and client utilities;
- one central identity issuer with **host-scoped sessions**, not a blanket `.bakinfy.com` cookie;
- per-application build, deployment, cache, rollback and observability.

The four applications are frontend applications. The backend is a service, not a fifth public application and not a fifth product experience.

## 2. Goals and non-goals

### Goals

- Give each audience a clear entry point without making the brand feel fragmented.
- Keep B2C and B2B as distinct journeys while enforcing one catalogue, one pricing engine, one cart/order/payment foundation and one set of invariants.
- Isolate Admin from public applications so an Admin defect or release cannot expose public traffic and public traffic cannot load Admin code.
- Make Locations a first-class public experience that can list company-owned and franchise outlets without creating a separate franchise application.
- Permit independent releases while avoiding four copies of business logic or four databases.
- Preserve every confirmed requirement, acceptance criterion, test, page, component and interaction ID.
- Keep the route surface stable where it is already canonical.

### Non-goals

- Microservices for the first release.
- Four independent databases or a database per application.
- A public franchise application, franchise portal, partner portal or new subdomain in the initial release.
- Rebuilding the approved Phase 02 visual language.
- Implementing authentication, payments, hosting, DNS or infrastructure in this documentation phase.
- Adding products, prices, MOQ values, delivery rules, operating hours, certifications or outlet claims that have not been approved.

## 3. Current state versus target state

| Area | Current repository state | Target UDE state |
| --- | --- | --- |
| Frontend | One root Next.js App Router foundation at `app/` | Four independently deployed Next.js applications |
| Admin | Planned under `/admin` in the same application | Dedicated Admin application at `admin.bakinfy.com` |
| Locations | Not specified as an application | Dedicated public Locations application |
| Backend | Not implemented | One modular-monolith service with clear module ownership |
| Database | Logical model only; no migrations | One central PostgreSQL database; no per-app database |
| Package management | npm and root `package-lock.json` | Working recommendation: pnpm workspace with Turborepo; founder approval required |
| Sessions | Not implemented | Central identity issuer; audience-bound, host-scoped sessions |
| Deployment | Not implemented | Four app pipelines plus one backend pipeline; provider TBD |

The current root application is a **foundation**, not the target information architecture. It must not be extended into a single application containing `/admin`, `/business`, `/locations` or `/franchise` as its architecture.

## 4. System context

```txt
                    ┌──────────────────────────────┐
                    │      Central identity        │
                    │      issuer (backend)        │
                    └──────────────┬───────────────┘
                                   │ OIDC / server-side session exchange
      ┌────────────────┬───────────┼────────────┬────────────────┐
      │                │           │            │                │
┌─────▼─────┐   ┌──────▼─────┐ ┌───▼─────┐ ┌────▼──────┐         │
│ Corporate │   │  Commerce  │ │  Admin  │ │ Locations │         │
│   www     │   │    shop    │ │  admin  │ │ locations │         │
└─────┬─────┘   └──────┬─────┘ └───┬─────┘ └────┬──────┘         │
      │ server-side   │           │            │                │
      └───────────────┴───────────┴────────────┴────────────────┘
                                   │ HTTPS / typed contract
                         ┌─────────▼──────────┐
                         │ Modular-monolith   │
                         │ backend service    │
                         │ Identity · Catalogue│
                         │ Pricing · Commerce │
                         │ Payments · Quotes  │
                         │ Fulfilment · Content│
                         │ Locations · Admin  │
                         └─────────┬──────────┘
                                   │
                         ┌─────────▼──────────┐
                         │ One PostgreSQL DB  │
                         │ module-owned schema│
                         └─────────┬──────────┘
                                   │
              ┌────────────────────┼─────────────────────┐
              │                    │                     │
       ┌──────▼──────┐      ┌──────▼──────┐      ┌──────▼──────┐
       │  Razorpay   │      │Object storage│      │Notification │
       │ (sandbox →  │      │  (provider  │      │  providers  │
       │ production) │      │    TBD)     │      │    (TBD)    │
       └─────────────┘      └─────────────┘      └─────────────┘
```

No public application connects directly to PostgreSQL. No browser receives database credentials or a service-role key. The backend is the only business-rule and persistence authority.

## 5. Application responsibilities

| Capability | Corporate | Commerce | Admin | Locations |
| --- | --- | --- | --- | --- |
| Brand narrative and company story | Owns | Reuses approved content through contract | Edits | Reuses approved brand data only |
| Product overview | Editorial overview and cross-links | Canonical catalogue, product detail and pricing | Edits catalogue and pricing | None |
| B2C ordering | Entry links only | Owns | Operates | Location context links only |
| B2B ordering | Proposition and application links | Owns application, catalogue, cart, checkout, quotes and dashboard | Verifies businesses and operates quotes | None |
| Payments | No payment UI | Owns Razorpay handoff and return UX | Observes provider-verified state; cannot assert paid | None |
| Public location discovery | Company/location summary links | Pickup/delivery context only when configured | Edits and publishes outlets | Owns public directory, outlet detail and city pages |
| Admin operations | None | None | Owns protected staff experience | None |
| Policies and contact | Owns canonical policy and contact pages | Links to canonical policies; does not fork legal copy | Edits approved content | Links to canonical policies |
| Search | Site/content search only if later approved | Catalogue search | Admin lookup | Location search |
| Identity | Anonymous at launch | B2C and B2B accounts/guest access | Separate staff identity | Anonymous public experience |

### Commerce is one engine, two experiences

Commerce contains both B2C and B2B route families. They share:

- catalogue and product publication rules;
- price resolution and server-authoritative totals;
- cart, checkout, order, payment and fulfilment foundations;
- quote foundations for custom cakes and B2B quotes;
- audit, idempotency and notification contracts.

They do not share a visual shell, navigation model, access rule or price view. B2B data is protected by approved business membership and tenant scope. B2C data is public or owner-scoped. A shared backend does **not** mean a shared customer experience.

## 6. Shared business backbone

The backend is a modular monolith. Its modules own business capabilities and their tables:

| Module | Owns |
| --- | --- |
| Identity and access | Accounts, staff identities, sessions/audiences, roles, business memberships, quote/order capability tokens |
| Catalogue | Products, variants, categories, media metadata, publication, channel visibility |
| Pricing | B2C prices, fixed wholesale, quantity tiers, negotiated overrides, MOQ/order rules, price audit |
| Commerce | Carts, cart lines, checkout orchestration, order snapshots, order status history |
| Payments | Payment attempts, provider events, webhook inbox, reconciliation, payment status |
| Fulfilment | Delivery configuration, dates/slots, serviceability, fulfilment status |
| Locations | Outlets, addresses, hours, services, publication, city/area pages |
| Business accounts | Applications, verification, memberships, suspension/reactivation |
| Quotes | Custom-cake enquiries, B2B quote requests, responses, acceptance, conversion |
| Content | Homepage sections, featured content, pages, SEO fields, policy publication state |
| Admin and audit | Permission checks, sensitive-action audit, operational views |
| Notifications and integrations | Outbound notification jobs, provider event adapters, retries |

Cross-module reads use module contracts or read models. Cross-module writes go through the owning module inside a controlled transaction. No application and no module writes another module's tables directly.

## 7. Architecture principles

1. **One brand, four front doors.** Shared tokens, type, logo and content governance; distinct navigation and audience context.
2. **Independent applications, shared contracts.** Applications never import another application's source, routes or server internals.
3. **One database, one owner per table.** The database is shared infrastructure; table ownership is not.
4. **Server Components by default.** Client Components only for interaction.
5. **Server-authoritative business rules.** Prices, MOQ, eligibility, statuses, permissions and availability are resolved on the server.
6. **Host-scoped security.** A session for one host is not automatically valid on another.
7. **Deploy independently, verify together.** Contract tests and end-to-end journeys run across application boundaries before release.
8. **No fake integrations.** Unconfigured values render as unavailable, unconfigured or TBD; they are never invented.
9. **Accessibility and responsiveness are architectural.** They are not a late visual pass.
10. **Extension points are documented, not pre-built.** Careers, blog, franchise and partnership surfaces are namespaced and owned, but no empty application or route ships before approval.

## 8. Data ownership summary

- One PostgreSQL cluster, one production database, one set of migrations.
- Logical schemas or schema-qualified table groups per module.
- UUID keys, integer paise, UTC timestamps and explicit INR currency remain unchanged.
- RLS remains defence in depth where used; backend authorisation is mandatory regardless.
- The database is not exposed directly to frontend applications.
- Cross-module reporting uses read-only views or the backend contract, not direct table access from another module.
- Backups, restore drills, migration order and rollback are backend responsibilities.
- No application-specific database, no duplicated catalogue and no separately priced B2B store.

The table-level ownership matrix is in `docs/26` §4 and `docs/06` §14.

## 9. Identity and session summary

- A central identity issuer authenticates users and issues short-lived, audience-bound assertions.
- Each application that needs a session keeps its own host-scoped cookie.
- No `Domain=.bakinfy.com` session cookie is approved.
- Corporate and Locations are anonymous at launch. Commerce has customer/business sessions. Admin has a separate staff session and no public registration.
- Guest order and quote access use purpose-built capability tokens, not a shared session and never an order number alone.
- Cross-application sign-in uses an OIDC-style redirect with authorization code + PKCE and state/nonce validation, not a token in a query string.

The complete model, cookie rules, threat boundaries and tests are in `docs/27`.

## 10. Route and URL summary

The canonical route registry is `docs/02`. A route is identified by **application host plus path**, not by path alone. The same path may exist on different hosts only when it represents a distinct experience and is documented in the registry.

| Application | Canonical routes after this amendment |
| --- | --- |
| Corporate | 9 |
| Commerce | 29 |
| Admin | 20 |
| Locations | 4 |
| **Total** | **62** |

Admin uses founder-approved root-level routes (`/login`, `/dashboard`, `/products`, `/categories`, `/orders`, `/businesses`, `/quotes`, `/locations`, `/settings` and supporting routes) on the dedicated Admin host. The former `/admin/*` prefix is not canonical; no redirect or duplicate canonical route is created. Existing IDs are preserved.

## 11. Rejected alternatives

| Alternative | Why it is rejected |
| --- | --- |
| One Next.js application with `/admin`, `/business`, `/locations` and `/franchise` route groups | Couples public and staff releases, widens the security blast radius, prevents independent rollback and contradicts the approved four-application direction. |
| Four independent applications with four databases | Duplicates catalogue, pricing, orders, payments and identity; creates irreconcilable state and reporting. |
| Microservices for launch | Adds network, deployment, consistency and observability cost before the domain or traffic justifies it. |
| Seven public subdomains | Superseded by the founder-approved four-application direction. It multiplies SEO, session and release surfaces without a distinct user need. |
| One shared `.bakinfy.com` session cookie | Any subdomain compromise or XSS becomes shared-session risk; audience separation is lost. |
| Locations as a Corporate route group | Blurs local discovery with brand content, weakens local SEO ownership and prevents independent location releases. |
| A public franchise application at launch | Franchise operations are an extension point, not approved Day-One functionality. |
| Copying the founder pack's proposed `src/` tree | Conflicts with the installed App Router foundation and the four-app target; structure follows evidence, not a template. |

## 12. Decision closure and remaining approvals

**Founder-approved (no further approval needed to document these):**

1. Four frontend applications on the four exact named hosts.
2. Each application is independent with its own route tree and deployment boundary.
3. B2C and B2B are separate experiences in one shared Commerce engine.
4. Admin is a separate protected application with root-level routes.
5. Locations is a dedicated Day-One application with the minimum P0 scope in `docs/01`; it is not a franchise-management portal.
6. `franchise.bakinfy.com` and `partners.bakinfy.com` are future only; no additional subdomains are approved.

**Recommended technical decisions, still requiring founder approval before implementation:**

1. One modular-monolith backend/API and one central PostgreSQL database (`docs/26`).
2. Background job capability inside the backend initially; **no separate worker deployment** at launch.
3. Host-scoped, audience-bound sessions from a central issuer (`docs/27`).
4. Monorepo tooling in `ADR-002`: Turborepo + pnpm recommended, npm workspaces fallback.
5. Backend API ingress/hostname, DNS provider, hosting provider and deployment target.

Until the remaining technical approvals are recorded, no app scaffolding, package-manager migration, route construction, database migration or DNS change may begin.

## 13. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Four applications drift visually | Shared design tokens, UI primitives, content governance and cross-app visual review. |
| Route duplication or canonical confusion | `docs/02` host-qualified registry; one owner per route; canonical host checks. |
| Shared backend becomes a distributed monolith | Module ownership, no cross-module table writes, contract tests and explicit transaction boundaries. |
| Session leakage across subdomains | Host-scoped cookies, audience-bound tokens, exact-origin CORS, no blanket cookie. |
| Locations data becomes fabricated marketing | Admin-managed verified records; TBD values render as unconfigured; publish checklist. |
| Monorepo slows CI | Turborepo task graph and affected-project checks; fallback to npm workspaces if tooling is not approved. |
| Admin release breaks public traffic | Separate deployment, separate credentials, separate rollback and no shared client bundle. |
| B2C/B2B behaviour diverges | One commerce engine, shared invariants and explicit channel tests. |
| SEO cannibalisation across hosts | One canonical host per route, app-specific sitemaps, cross-app canonical links and no duplicate product/legal copy. |

## 14. Related documents

- [02 — Information architecture](02-information-architecture.md)
- [05 — Website architecture](05-website-architecture.md)
- [06 — Database and data model](06-database-and-data-model.md)
- [07 — API and integration contracts](07-api-and-integration-contracts.md)
- [09 — Security, privacy and compliance](09-security-privacy-and-compliance.md)
- [12 — Deployment and environments](12-deployment-and-environments.md)
- [14 — Requirements traceability](14-requirements-traceability.md)
- [25 — Application boundaries and deployment](25-application-boundaries-and-deployment.md)
- [26 — Shared services and API architecture](26-shared-services-and-api-architecture.md)
- [27 — Cross-subdomain identity and security](27-cross-subdomain-identity-and-security.md)
- [28 — Ecosystem implementation roadmap](28-ecosystem-implementation-roadmap.md)
