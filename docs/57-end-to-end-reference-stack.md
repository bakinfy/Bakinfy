# 57 — End-to-End Reference Stack

> Status: Phase 03.1.1 reference architecture (updated 2026-11-25 via ADR governance audit). `ADR-001`–`ADR-005`, `ADR-007`–`ADR-009` are **Accepted** with recorded conditions/spikes/open technical validation gates; **`ADR-006` remains `Proposed`** (Supabase Auth selected for review; formal founder approval outstanding). **Implementation authorization is NOT GRANTED** and nothing has been deployed.

> **Change note (2026-11-25 — `ADR-008` Conditional Approval Sync):** Recorded conditional approval of **Vercel (`bom1` Mumbai pinned; Hobby dev / Pro commercial launch)**, **Cloud Run Mumbai (`asia-south1`, `>= 1 vCPU`, `min-instances >= 1` always-allocated CPU)** behind **Cloudflare Worker / Edge Proxy (`api.bakinfy.com`)**, and **Supabase PostgreSQL Pro (`ap-south-1` Mumbai, daily 7d backups accepted with ~24h potential RPO; PITR NOT enabled at launch; Studio inspection only; Prisma Migrate exclusive)**.

## 1. Coherent stack

| Layer | Technology | ADR & Status | Notes |
| --- | --- | --- | --- |
| Monorepo | Turborepo + pnpm (`npm workspaces` fallback) | `ADR-002` (**Accepted**) | Workspace filters, task cache, strict deps |
| Frontend | Four Next.js 16 apps on Vercel (`bom1` pinned; **Hobby** dev/non-commercial only; **Pro** mandatory before commercial launch) | `ADR-001` (**Accepted**), `ADR-008` (**Accepted w/ conditions**) | `www`, `shop`, `admin`, `locations`; Cache Components & PPR |
| Shared packages | `design-tokens`, `ui`, `contracts`, `validation`, `utilities`, `auth`, `api-client`, `database`, `config` | `ADR-002` (**Accepted**) | Browser-safe UI/tokens separated from server-only/backend packages |
| Backend | NestJS + `FastifyAdapter`, TypeScript, Node.js LTS (`NodeAdapter` v12+ alt.) on Cloud Run `asia-south1` | `ADR-003` (**Accepted**, spike pending), `ADR-008` (**Accepted w/ conditions**) | `rawBody: true` webhooks, 17 modules, `SIGTERM` graceful shutdown; `>= 1 vCPU` + `min-instances >= 1` always-allocated CPU |
| API ingress | **Cloudflare Worker / Edge Proxy (`api.bakinfy.com`)** | `ADR-007` & `ADR-008` (**Accepted w/ conditions**) | Worker authenticates origin requests; blocks direct `*.run.app` bypass; preserves TLS/CORS/Host/`rawBody` webhooks |
| Database | **Supabase PostgreSQL Pro (Mumbai `ap-south-1`)** + **Supabase Studio** (inspection only) | `ADR-008` (**Accepted w/ conditions**) | Supavisor `:6543?pgbouncer=true` + `:5432` migrations; **daily 7d backups (~24h RPO)**; PITR NOT enabled; **no Neon** |
| ORM | **Prisma ORM** | `ADR-004` (**Accepted**) | Exclusive DDL via Prisma Migrate; pooled runtime URL + migration URL; module repositories only |
| Identity | **Supabase Auth** (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA; no password login) + BAKINFY host-only `__Host-` BFF cookies | `ADR-006` (**Proposed** — selected for review; formal approval & 7 validations outstanding) | NestJS verifies JWTs via JWKS + enforces `aal2`, Admin `shouldCreateUser: false`/revocation & DB role/membership records; no `.bakinfy.com` cookie or `localStorage` tokens |
| API contract | REST `/v1` + OpenAPI 3.1.0 contract-first + `openapi-typescript` + Zod | `ADR-009` (**Accepted** 2026-11-25; 4 conditions) | Spec in `packages/contracts`; CI `contract-check` parity gate |
| Jobs | PG outbox/jobs (`FOR UPDATE SKIP LOCKED`, leases) + bounded in-process runner | `ADR-005` (**Accepted**, 6 conditions) | Cloud Run `min-instances >= 1` always-allocated CPU; <8s handlers for 10s `SIGTERM` |
| Storage | Cloudflare R2 (`bakinfy-public` via `cdn.bakinfy.com`; `bakinfy-private` reserved/deferred) | `ADR-007` (**Accepted** 2026-11-25; conditions & deferred private uploads) | Short presigned `PUT` on S3 endpoint + `HeadObject`/magic-byte verification; private uploads disabled at launch |
| Payments | Razorpay | Confirmed | Sandbox first; `rawBody` HMAC webhook verification |
| Observability | Sentry Team ($26/mo annual) + Vercel/Cloud Run logs | `docs/56` (**Proposed**) | `requestId` propagation across app server → backend → jobs |
| CI/CD | GitHub Actions + Turbo filters | `docs/55` (**Proposed**) | Affected builds, contract parity checks, manual production approval |

## 2. System context

```mermaid
flowchart TB
  U[Customers / Staff / Public] --> C[Corporate www.bakinfy.com]
  U --> S[Commerce shop.bakinfy.com]
  U --> A[Admin admin.bakinfy.com]
  U --> L[Locations locations.bakinfy.com]
  C -->|public content reads| API[services/api - api.bakinfy.com]
  S -->|commerce & B2B API| API
  A -->|admin facade| API
  L -->|published locations| API
  API --> DB[(Supabase PostgreSQL Mumbai)]
  API --> Jobs[Bounded in-process runner]
  Jobs --> DB
  API --> R2[(Cloudflare R2 public + private)]
  API --> Razorpay
  API --> Notify[Email SMTP + India SMS/DLT]
  SAuth[Supabase Auth - OTP / Google / Phone / TOTP] --> S
  SAuth --> A
  Studio[Supabase Studio] -.->|DB administration| DB
```

## 3. Co-located Mumbai deployment topology (Selected for Review)

```mermaid
flowchart TB
  DNS[DNS + TLS] --> WWW[www Vercel bom1 - Hobby dev / Pro prod]
  DNS --> Shop[shop Vercel bom1 - Hobby dev / Pro prod]
  DNS --> Admin[admin Vercel bom1 - Hobby dev / Pro prod]
  DNS --> Loc[locations Vercel bom1 - Hobby dev / Pro prod]
  DNS --> APIHost[api.bakinfy.com - Cloudflare Worker Proxy]
  APIHost -->|Origin Auth Header| BE[Cloud Run Mumbai asia-south1 - min 1 / >= 1 vCPU]
  WWW --> APIHost
  Shop --> APIHost
  Admin --> APIHost
  Loc --> APIHost
  BE -->|Supavisor :6543 + Prisma| DB[(Supabase PostgreSQL ap-south-1 Mumbai - Daily 7d Backups)]
  BE --> R2Priv[(R2 private bucket - reserved/deferred)]
  Users[Browsers] --> CDN[cdn.bakinfy.com - R2 public bucket]
  BE --> Pay[Razorpay India]
```

*(Note: Direct public requests to Cloud Run's `*.run.app` origin are rejected unless authenticated from the Cloudflare Worker / Edge Proxy.)*

## 4. Frontend-to-backend request flow

```mermaid
sequenceDiagram
  participant Browser
  participant AppServer as Next.js Server Component/Action
  participant Client as api-client server-only
  participant API as services/api
  participant Repo as Module repository (Prisma)
  participant DB as Supabase PostgreSQL
  Browser->>AppServer: Page/action request (+ __Host- cookie if auth)
  AppServer->>Client: Server-side call + audience context
  Client->>API: HTTPS /v1 request + requestId (+ verified token)
  API->>API: Zod validate + JWKS verify + authorize
  API->>Repo: Owning module call
  Repo->>DB: Scoped query/transaction (Supavisor :6543)
  DB-->>Repo: Data
  Repo-->>API: DTO
  API-->>Client: Envelope (OpenAPI 3.1)
  Client-->>AppServer: Minimal DTO
  AppServer-->>Browser: Rendered UI
```

## 5. Authentication & session isolation flow (Supabase Auth + `__Host-` BFF cookies)

```mermaid
sequenceDiagram
  participant User
  participant App as Commerce/Admin Server (shop / admin)
  participant SAuth as Supabase Auth
  participant API as NestJS services/api
  User->>App: Sign in (Email OTP/Magic Link, Google, Phone OTP)
  App->>SAuth: Auth request / PKCE code exchange
  alt Admin staff login
    SAuth->>User: Require TOTP MFA challenge (upgrade to aal2)
  end
  SAuth-->>App: Identity tokens (server-side)
  App->>App: Set __Host-bakinfy_* HttpOnly cookie (no Domain, no localStorage)
  App->>API: API call with Bearer JWT + app audience context
  API->>API: Verify JWT via JWKS + enforce aal2 (Admin) + DB roles/memberships
```

## 6. Payment and webhook flow

```mermaid
sequenceDiagram
  participant Customer
  participant Commerce
  participant Backend
  participant Razorpay
  Customer->>Commerce: Confirm checkout
  Commerce->>Backend: Create order + payment attempt (Idempotency-Key)
  Backend->>Razorpay: Create provider order (server-resolved paise)
  Razorpay-->>Commerce: Checkout UI
  Customer->>Razorpay: Pay
  Razorpay-->>Commerce: Redirect/handler result (never trusted alone)
  Commerce->>Backend: Verify payment signature
  Razorpay->>Backend: Webhook (rawBody Buffer + HMAC signature)
  Backend->>Backend: Unique event ID + idempotent state + outbox
  Backend-->>Commerce: Verified status
```

## 7. Background job & Cloud Run shutdown recovery flow

```mermaid
sequenceDiagram
  participant TX as Business Transaction
  participant DB as Supabase PostgreSQL Outbox/Jobs
  participant Runner as In-process Runner (min-1 always-allocated CPU)
  participant CR as Cloud Run Lifecycle
  TX->>DB: Commit state + outbox row atomically
  Runner->>DB: Claim via FOR UPDATE SKIP LOCKED + lease_expires_at
  alt Normal execution (<8s)
    Runner->>Runner: Idempotent handler
    Runner->>DB: Mark COMPLETED
  else SIGTERM received (10s grace window)
    CR->>Runner: SIGTERM (10s before SIGKILL)
    Runner->>Runner: Stop claiming; drain active handlers
    Note over DB: Any uncompleted job lease expires -> reclaimed safely
  end
```

## 8. Media upload/download flow (Cloudflare R2)

```mermaid
sequenceDiagram
  participant User
  participant App
  participant Backend
  participant R2 as R2 S3 Endpoint / CDN
  User->>App: Select file (type + size)
  App->>Backend: Request upload intent (authorise + validate)
  Backend->>R2: Sign 60-300s PUT URL (Content-Type + Content-Length)
  Backend-->>App: Presigned S3 PUT URL + UUID key
  User->>R2: Direct PUT to <account>.r2.cloudflarestorage.com
  App->>Backend: Confirm upload
  Backend->>R2: HeadObject verify metadata
  Backend->>Backend: Save media record + audit
  Note over User,R2: Public published media -> cdn.bakinfy.com
  Note over User,R2: Private B2B/sensitive media -> backend-mediated stream
```

## 9. Founder action & remaining gates

`ADR-001`–`ADR-005`, `ADR-007`–`ADR-009` are **Accepted** (subject to recorded conditions, spikes, and deferred private R2 uploads); **`ADR-006` remains `Proposed`** pending formal founder approval. All **46 validation requirements** tracked in `docs/61` (`13` mandatory pre-implementation gates in `docs/60`), Category C business inputs, Category D sandbox checks, and DNS provider setup remain **open**; **implementation authorization is NOT GRANTED**.
