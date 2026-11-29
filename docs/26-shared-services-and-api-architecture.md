# 26 — Shared Services and API Architecture

> Status: **Technical architecture synchronized 2026-11-25 (`ADR-001`–`ADR-005`, `ADR-007`–`ADR-009` Accepted with recorded conditions/spikes/deferred private R2 uploads; `ADR-006` remains `Proposed`).** Documentation only. All open technical validation gates remain uncompleted and **implementation authorization is NOT GRANTED**.
>
> This document defines the shared backend (`services/api`), module ownership, API contract and shared-package model for the four-application UDE. It is the architecture companion to `docs/05` (frontend architecture), `docs/06` (data model) and `docs/07` (endpoint contracts).

## 0. Decision classification

### Founder-approved (`ADR-001` 2026-11-20; `ADR-002`–`ADR-005`, `ADR-007`–`ADR-009` 2026-11-25 with conditions)

Four independent applications on the exact approved hosts; one shared Commerce engine for B2C and B2B; dedicated Admin with root-level routes; dedicated Locations for company-owned and franchise-operated outlets; no franchise/partner subdomains at launch; **Turborepo + pnpm** (`ADR-002`, npm workspaces fallback); **NestJS + `FastifyAdapter`** (`ADR-003`, `NodeAdapter` v12+ alternative, pre-T3 validation spike required); **Prisma ORM + PostgreSQL** (`ADR-004`, Prisma Migrate exclusive for DDL); **PG durable outbox/jobs + bounded in-process runner on always-allocated `min-instances >= 1` (`>= 1 vCPU`)**, with **no separate worker deployment initially** (`ADR-005`, 6 conditions apply); **Cloudflare R2** (`ADR-007` — `bakinfy-public` via `cdn.bakinfy.com`, `bakinfy-private` reserved with private uploads deferred/disabled at launch, plus `cdn.bakinfy.com` & `api.bakinfy.com` infra-only hostname exceptions); **Vercel (`bom1`; Hobby dev / Pro commercial launch) + Cloud Run `asia-south1` (`>= 1 vCPU`, `min-instances >= 1`) behind Cloudflare Worker / Edge Proxy (`api.bakinfy.com` with origin auth & no direct `*.run.app` bypass) + Supabase Pro `ap-south-1` (daily 7d backups accepted with ~24h RPO; PITR NOT enabled; Studio operational inspection only; no Neon)** (`ADR-008`, 6 conditions & 6 open validation gates); and **REST + OpenAPI 3.1.0 contract-first `/v1` + `openapi-typescript` + Zod** (`ADR-009`, 4 conditions).

### Proposed technical (`ADR-006` — selected for review, formal founder approval outstanding)

**Supabase Auth** (`ADR-006` — Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`, no password login, host-only `__Host-` BFF cookies, NestJS JWKS + DB role/`aal2` authority; 7 proposed conditions & 7 pre-T4 validations outstanding).

### Unresolved

Formal founder approval of `ADR-006`, plus all open technical validation gates (`ADR-003` pre-T3 spike, `ADR-005` runtime/pool validations, `ADR-006` 7 proposed conditions & 7 pre-T4 auth validations, `ADR-007` upload/CORS/lifecycle/residency/private-download validations, `ADR-008` 6 open validations including Supavisor/Prisma, restore drill, Cloud Run `1 vCPU`/`SIGTERM`, Cloudflare Worker anti-bypass/TLS/CORS/Host/`rawBody` webhooks, and Vercel `bom1`, `ADR-009` CI `contract-check`), DNS/notification/SMTP/India SMS-DLT setup, Admin role matrix and Category C/D items (`docs/13`, `docs/60`, `docs/61`). **Implementation authorization is NOT GRANTED.**

### Future expansion

Microservice extraction, separate worker deployment, additional subdomains, franchise-management tooling, partner portals, advanced analytics and multi-outlet routing. None is created or provisioned.

## 1. Interface model

BAKINFY uses one backend service with a contract-first HTTP API and application-level server boundaries.

```txt
Browser
  │
  ├── Corporate / Commerce / Admin / Locations (Next.js server components + server actions)
  │        │
  │        └── typed server-side API client
  │
  └── limited public read endpoints (only where explicitly documented)
           │
           ▼
   Modular-monolith backend (versioned /v1)
           │
           ▼
   One PostgreSQL database
```

### Rules

1. Browser code never receives database, service-role or provider credentials.
2. A frontend application's Server Actions/Route Handlers may orchestrate UX, but business rules execute in the backend.
3. Public read endpoints may be called from the browser only when documented as public and cache-safe. Private reads and all mutations are server-side.
4. The OpenAPI contract is the source of shared request/response types. Hand-copied DTOs are not permitted.
5. Every mutation accepts an idempotency key where retry is possible and returns a stable error envelope.
6. Every request carries a request ID through apps, backend, provider calls and audit.
7. No application imports backend internals. It imports generated contract types/client helpers only.
8. No application imports another application's server modules or UI.

## 2. Backend deployment shape

The backend is **one deployable modular-monolith service**. It may run as a long-lived Node.js service with:

- a public/ingress HTTPS listener for webhooks and approved versioned APIs;
- a private listener/service origin for frontend server calls;
- an in-process background job capability for notifications, webhook retries, cache invalidation and scheduled reconciliation.

**No separate worker deployment is created at the beginning.** Jobs are recorded durably in PostgreSQL and processed by the backend process with bounded concurrency. This gives background job capability without a second deployment unit, credential set or scaling policy. A separate worker is introduced later only if measurement shows a clear operational reason: sustained job backlog, API latency impact, resource contention, independent scaling need, or failure isolation requirement. The condition, owner and migration path must be recorded in an ADR before adding it. It is not a microservice split by domain.

Framework, ORM/query layer, hosting provider, job/queue implementation and migration tool remain TBD. The architectural boundary does not depend on those choices.

## 3. Module map

| Module | Responsibilities | Explicitly not responsible for |
| --- | --- | --- |
| Identity and access | Supabase Auth JWT/JWKS verification (`ADR-006` Proposed — selected for review), host-scoped BFF session binding, Admin TOTP `aal2` enforcement, `staff_roles`, business membership checks (`business_members`), capability tokens | Customer profile content, order state, pricing |
| Catalogue | Products, variants, categories, media metadata, publication, channel visibility, search index input | Prices, stock reservation, orders |
| Pricing | B2C price, fixed wholesale, quantity tiers, overrides, MOQ/order rules, price audit, price resolution | Cart ownership, payment, catalogue publication |
| Commerce | Carts, cart lines, checkout orchestration, order snapshots, order status, repeat-order validation | Payment truth, catalogue master data |
| Payments | Razorpay order creation, attempts, signature verification, webhook inbox, reconciliation, payment state | Order line content, fulfilment state |
| Fulfilment | Delivery areas, dates, slots, serviceability, cutoff configuration, fulfilment status | Payment state, product price |
| Locations | Outlets, addresses, hours, services, city/area publication, public location read model | Product pricing, delivery promises, franchise operations |
| Business accounts | Applications, review status, memberships, suspension/reactivation | Catalogue visibility, quote authoring |
| Quotes | Custom-cake enquiries, B2B quote requests, response terms, acceptance, expiry, conversion | Payment confirmation, order fulfilment |
| Content | Homepage sections, featured content, pages, policy publication state, SEO fields | Product prices, catalogue eligibility |
| Admin and audit | Permission enforcement, sensitive action audit, operational read models | A second copy of domain rules |
| Notifications and integrations | Outbound email/SMS/WhatsApp jobs, provider adapters, retries, delivery status | Business state ownership |

### Cross-module calls

- **In-process service calls** are preferred inside the modular monolith. They are explicit interfaces, not direct table access.
- **Synchronous transactions** are used only where immediate consistency is required: price resolution at checkout, order creation, payment state application, quote conversion, location publication.
- **Asynchronous events** are used for side effects: notifications, cache invalidation, analytics, search index refresh and non-critical read-model updates.
- Events are at-least-once; consumers are idempotent and keyed by event ID.
- No module writes another module's tables. A transaction that spans modules is owned by the initiating use case and calls module services; it does not bypass them.

## 4. Data ownership matrix

One central PostgreSQL database. Table names below are logical groups; physical schema naming is an implementation detail.

| Data group | Owning module | Consumers (read) | Write rule |
| --- | --- | --- | --- |
| `profiles`, `staff_roles`, `staff_permissions`, identity/session records | Identity and access | Admin, Commerce | Identity module only |
| `businesses`, `business_memberships`, `business_applications` | Business accounts | Identity checks, Commerce, Quotes, Admin | Business accounts module only |
| `products`, `product_variants`, `categories`, `product_media`, `product_order_rules` | Catalogue | Commerce, Admin, Corporate overview, Locations context | Catalogue module only |
| `price_lists`, `variant_prices`, `quantity_price_tiers`, `business_price_overrides` | Pricing | Commerce, Admin | Pricing module only |
| `carts`, `cart_items`, `orders`, `order_items`, `order_delivery`, `order_status_history` | Commerce | Admin, Payments, Fulfilment, Quotes conversion | Commerce module only |
| `payment_attempts`, `payment_webhook_events`, reconciliation records | Payments | Commerce, Admin | Payments module only |
| `delivery_zones`, `delivery_slots`, `delivery_settings`, fulfilment history | Fulfilment | Commerce, Admin | Fulfilment module only |
| `outlets`, `outlet_addresses`, `outlet_hours`, `outlet_services`, `outlet_media`, `city_pages` | Locations | Admin, Locations app, Commerce location context | Locations module only |
| `quote_requests`, `quotes`, `quote_items`, `quote_access_tokens`, quote history | Quotes | Admin, Commerce customer/business views | Quotes module only |
| `content_pages`, `homepage_sections`, `featured_categories`, SEO fields | Content | Corporate, Commerce, Admin, Locations (approved shared content only) | Content module only |
| `audit_events`, admin notes, request traces | Admin and audit | Admin, security operations | Append-only audit module |
| Notification jobs, provider delivery records | Notifications | Admin support | Notifications module only |

### Shared-data rules

- Catalogue, Pricing and Content are the only sources of public product/category/price/content truth. No application or module keeps a mutable copy.
- Commerce may store immutable order-item snapshots. A snapshot is historical evidence, not a second catalogue.
- Locations stores outlet facts only. It must not claim delivery availability. Commerce resolves serviceability from Fulfilment and Pricing.
- A B2C or B2B frontend reads the same catalogue and price engine; channel visibility and access rules determine what is returned.
- Cross-module reporting uses read-only views or backend report contracts. Direct SQL from an app is prohibited.
- Deleting a referenced record is not allowed where history depends on it; archive or soft-delete with retention rules.

## 5. API boundaries and versioning

### Base contract

- Versioned HTTP JSON API under `/v1`.
- OpenAPI 3.1 contract stored in the shared contracts package.
- Generated TypeScript types and a server-side client.
- Stable error envelope:

```json
{
  "error": {
    "code": "PRICE_CHANGED",
    "message": "The price of an item changed. Review the updated total.",
    "requestId": "req_...",
    "details": []
  }
}
```

- ISO 8601 UTC timestamps; money as integer paise with explicit `INR`.
- Cursor or page/limit pagination with a stable sort.
- `Idempotency-Key` required for order creation, payment initiation, quote conversion, refunds and other retryable mutations.
- ETags or version fields for optimistic concurrency on admin edits.
- Rate limits by actor, IP and endpoint class; public forms and auth have stricter limits.
- No PII in URLs. Capability tokens are opaque and carried in headers or secure document flows as specified.

### API classes

| Class | Path example | Caller | Cache |
| --- | --- | --- | --- |
| Public read | `/v1/public/products`, `/v1/public/locations`, `/v1/public/content/home` | Application server; browser only if documented | Cacheable with tags/ETag |
| Account read | `/v1/account/orders`, `/v1/business/quotes` | Application server | Private, no-store |
| Checkout | `/v1/checkout/*` | Commerce server | Private, no-store |
| Payment webhook | `/v1/webhooks/razorpay` | Razorpay only | Never cached; signature verified |
| Admin | `/v1/admin/*` | Admin server | Private, no-store |
| Internal module | not public | Backend modules | N/A |

### Endpoint ownership by module

| Prefix | Module | Notes |
| --- | --- | --- |
| `/v1/identity/*` | Identity | Login/issuer endpoints, session exchange, logout/revocation |
| `/v1/public/catalogue/*` | Catalogue | Published B2C/public catalogue; B2B protected endpoints are separate |
| `/v1/public/content/*` | Content | Homepage, policy state, approved page content |
| `/v1/public/locations/*` | Locations | Published outlets and approved city pages only |
| `/v1/pricing/*` | Pricing | Server price resolution; never trusts client amounts |
| `/v1/cart/*`, `/v1/checkout/*`, `/v1/orders/*` | Commerce | Session/guest-token scoped |
| `/v1/payments/*` | Payments | Attempts, verification, status |
| `/v1/fulfilment/*` | Fulfilment | Zones, dates, slots, serviceability |
| `/v1/business/*` | Business + Commerce | Applications, membership, orders, quotes |
| `/v1/quotes/*` | Quotes | Guest/account/business/admin quote actions |
| `/v1/admin/*` | Admin facade over modules | Permission checked, audited |
| `/v1/webhooks/razorpay` | Payments | Provider-signed; idempotent |

The existing contracts in `docs/07` remain valid in intent. This document adds the ownership and deployment model; exact endpoint naming is finalised with the OpenAPI contract in implementation.

## 6. Shared packages

Approved workspace packages (`ADR-002`, Accepted 2026-11-25; scaffolded as package shells matching `docs/29` and `docs/47`):

| Package | Purpose | Allowed dependencies |
| --- | --- | --- |
| `@bakinfy/design-tokens` | Palette, typography, spacing, radii, shadows, semantic tokens | None |
| `@bakinfy/ui` | Accessible UI primitives and brand-approved shared components | `@bakinfy/design-tokens`, React |
| `@bakinfy/contracts` | OpenAPI 3.1 document, generated types, shared DTOs, error codes (`ADR-009` Accepted 2026-11-25) | OpenAPI / Zod tooling |
| `@bakinfy/validation` | Browser-safe Zod boundary validation schemas | Zod, `@bakinfy/contracts` types |
| `@bakinfy/api-client` | Server-only typed backend HTTP client | `@bakinfy/contracts` |
| `@bakinfy/auth` | Server-only / framework-safe BFF session helpers, `__Host-` cookie utilities, JWT/JWKS claim verification helpers, and Commerce/Admin boundary constants (`ADR-006` Proposed; no browser `localStorage` tokens or `SUPABASE_SERVICE_ROLE_KEY`) | `@bakinfy/contracts`, framework-safe runtime |
| `@bakinfy/database` | Backend-only Prisma client and module repositories (`ADR-004` Accepted) | Prisma, `@bakinfy/config` |
| `@bakinfy/config` | Shared TypeScript, ESLint, Tailwind and test configuration | None |
| `@bakinfy/utilities` | Pure formatting, date and integer-paise money helpers | None |

*Note on future optional packages:* Conceptual capabilities such as `@bakinfy/analytics` and `@bakinfy/testing` noted in `docs/02` §7 are **not** part of the nine `ADR-002`-approved packages and are deferred until analytics/consent (`docs/13`) and CI/test tooling (`docs/55`) are finalized.

### Package rules

- `apps/*` may import browser-safe packages (`design-tokens`, `ui`, `contracts`, `validation`, `utilities`) and server-only helpers (`api-client`, `auth`) inside server code; applications may not import each other.
- `services/api` may import `contracts`, `validation`, `database`, `auth`, `config` and `utilities`; it must not import Next.js UI packages.
- `ui` contains no pricing, authorisation, order or payment logic.
- `contracts` contains no secrets and no runtime business logic.
- Shared package versions are explicit in the workspace. A breaking contract change requires a coordinated release and contract test.
- Design tokens are the single source for colour and type; application CSS must not fork token values.
- Any new shared package requires a named owner and a delete/review plan.

## 7. Transaction and invariant boundaries

| Use case | Invariants | Transaction/consistency |
| --- | --- | --- |
| Resolve price | One source only: active override > applicable tier > base wholesale; B2C price separate; no client value trusted | Synchronous within checkout/order creation |
| Create order | Server total, order snapshot, idempotency key, one order per key | Single database transaction owned by Commerce |
| Payment attempt | Unique provider order/attempt, no overwrite of a successful attempt by a failed retry | Payments module transaction; webhook effect idempotent |
| Apply payment webhook | Signature valid, amount/currency/order match, duplicate/out-of-order safe | Webhook inbox + state transition transaction |
| Quote conversion | Only accepted quote; terms snapshot; one conversion | Quotes + Commerce coordinated use case; idempotent |
| Publish product | Required fields, at least one valid variant/price, approved channel visibility | Catalogue + Pricing validation before commit |
| Publish location | Valid address, approved hours/services, slug unique, publish checklist complete | Locations transaction + audit + cache invalidation |
| Admin sensitive action | Permission, reason where required, audit event | Domain transaction plus append-only audit record |

If a side effect fails after the core transaction (notification, cache invalidation, analytics), the core business state remains valid and the side effect is retried idempotently. The UI must not claim the side effect succeeded until confirmed.

## 8. Caching and invalidation

- Public catalogue/content/location reads may use tag-based caching.
- Private account, business, cart, checkout, order, quote and Admin reads are uncached or `no-store`.
- Public cache keys include channel and publication scope. B2B protected data never enters a public cache.
- Product/category/content/location publication triggers targeted cache tags.
- Cross-application invalidation is explicit: Locations publication invalidates the Locations app and any approved Commerce location links; it does not flush Commerce catalogue cache.
- Cache invalidation jobs are idempotent and observable.
- A stale cache must degrade to a safe "refresh/retry" state, never to private data or an invented value.

## 9. Contract tests and versioning

Before a release:

1. OpenAPI contract lint and backward-compatibility check.
2. Generated client builds in every consuming application.
3. Module-owner contract tests for success and error envelopes.
4. Cross-application E2E for B2C, B2B, Admin and Locations critical journeys.
5. Authorisation matrix tests across hosts and audiences.
6. Idempotency, webhook replay and price-precedence tests.
7. Cache-tag/invalidation test for product, content and location publication.

A breaking API change requires a new version or a coordinated expand–contract migration. Frontends and backend must not be forced to release simultaneously unless the contract explicitly supports it.

## 10. Deployment and observability

- The single backend service (including in-process background jobs) deploys independently of the four frontends. No separate worker deployment exists initially.
- Each app has its own environment, API base URL, canonical host, cache namespace and error tracking; Commerce and Admin additionally maintain separate server-side Supabase Auth BFF configs and `__Host-` cookies (Corporate and Locations remain anonymous at launch).
- Secrets are per environment and per service; no shared wildcard secret.
- Structured logs include request ID, app, host, route class, actor type and outcome; never passwords, full payment payloads, tokens or unnecessary PII.
- Metrics: request rate, latency, error rate, payment/webhook failures, order creation failures, quote conversion failures, cache invalidation lag and location publish/read failures.
- Traces propagate from app request to backend module to provider call where supported.
- Audit events are append-only and access-controlled; operational logs are not a substitute for audit.

## 11. Anti-patterns prohibited

- One shared database with unrestricted cross-module table writes.
- Four databases or per-app catalogues.
- Frontend-computed prices, MOQ, discounts, tax or order totals.
- A public API that exposes B2B prices without membership checks.
- A blanket cross-subdomain session cookie.
- A direct browser connection to PostgreSQL, storage admin credentials or Razorpay secrets.
- Duplicating legal policies or product copy across hosts.
- An Admin implementation that reimplements commerce logic instead of calling the shared backend.
- Treating a cache invalidation as a transaction or a notification as business truth.
- Shipping empty modules, placeholder routes or unused microservices.

## 12. Open decisions

| Decision | Effect | Owner | Status |
| --- | --- | --- | --- |
| Turborepo + pnpm vs npm workspaces (`ADR-002`) | Tooling, CI and lockfile migration | Founder/engineering | **Accepted (`2026-11-25`)**; npm fallback retained |
| Backend framework (`ADR-003`) & ORM (`ADR-004`) | NestJS + `FastifyAdapter` + Prisma ORM | Founder/engineering | **Accepted (`2026-11-25`)**; `ADR-003` pre-T3 spike pending |
| Background jobs (`ADR-005`) | PG durable outbox + in-process runner (`min-instances >= 1`) | Founder/engineering | **Accepted (`2026-11-25`)**; 6 conditions & pool validation |
| Hosting (`ADR-008`) & infra hostnames (`api.bakinfy.com`, `cdn.bakinfy.com`) | Vercel (`bom1`; Hobby dev / Pro commercial launch) + Cloud Run `asia-south1` (`>= 1 vCPU`, `min-instances >= 1`) via **Cloudflare Worker (`api.bakinfy.com`)** + Supabase Pro `ap-south-1` (daily 7d backups; Studio inspection only; Prisma Migrate exclusive; no Neon) | Founder/engineering | **Accepted with conditions (`2026-11-25`)**; 6 validation gates OPEN; implementation NOT authorized |
| Storage provider (`ADR-007`) & API contract (`ADR-009`) | Cloudflare R2 (`bakinfy-public` active; `bakinfy-private` reserved/deferred); REST + OpenAPI 3.1 `/v1` | Founder/engineering | `ADR-007` **Accepted (`2026-11-25`**, conditions/deferred private uploads); `ADR-009` **Accepted (`2026-11-25`**, 4 conditions) |
| Identity provider (`ADR-006`) | Supabase Auth (Email OTP/Magic Link, Google, Phone OTP, Admin TOTP `aal2`; no password login) + host-only `__Host-` BFF cookies | Founder/engineering | **Proposed** *(Selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations outstanding)* |
| Observability stack (`docs/56`) | Error tracking, logs, uptime, backup/restore drills | Engineering | Recommended baseline; account setup pending |
| Retention and deletion periods | Privacy and audit design | Founder/legal | Open (Category C) |

None of these choices changes the four-application, one-backend, one-database boundary.

## 13. Related documents

- [05 — Website architecture](05-website-architecture.md)
- [06 — Database and data model](06-database-and-data-model.md)
- [07 — API and integration contracts](07-api-and-integration-contracts.md)
- [09 — Security, privacy and compliance](09-security-privacy-and-compliance.md)
- [12 — Deployment and environments](12-deployment-and-environments.md)
- [24 — Unified digital ecosystem architecture](24-unified-digital-ecosystem-architecture.md)
- [25 — Application boundaries and deployment](25-application-boundaries-and-deployment.md)
- [27 — Cross-subdomain identity and security](27-cross-subdomain-identity-and-security.md)
- [28 — Ecosystem implementation roadmap](28-ecosystem-implementation-roadmap.md)
