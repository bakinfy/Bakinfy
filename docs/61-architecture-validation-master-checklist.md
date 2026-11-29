# 61 — Architecture Validation Master Checklist

> **Status:** Phase 03.2 consolidated architecture validation & readiness audit (`2026-11-25`, updated via ADR governance audit). **`ADR-001`–`ADR-005`, `ADR-007`, `ADR-008`, and `ADR-009` are Accepted** (with recorded conditions, spikes, deferred private R2 uploads, and open validation gates); **`ADR-006` remains `Proposed`** (Supabase Auth selected for review; formal founder approval and 7 pre-T4 validation requirements remain outstanding). **Acceptance is NOT technical validation, and implementation authorization is NOT GRANTED.**

---

## 1. Audit Scope, Status Rules & Master Summary

This register consolidates all validation requirements from [`docs/decisions/001`](decisions/001-four-application-ude.md)–[`009`](decisions/009-api-contract-style.md), [`docs/28`](28-ecosystem-implementation-roadmap.md), [`docs/36`](36-payment-architecture.md), [`docs/39`](39-infrastructure-and-deployment-design.md), [`docs/40`](40-environment-and-secrets-management.md), [`docs/44`](44-technical-implementation-roadmap.md), [`docs/45`](45-technical-traceability-and-gap-register.md), [`docs/46`](46-technical-decision-closure-overview.md)–[`60`](60-founder-decision-register-and-implementation-readiness.md), and [`docs/13`](13-open-decisions-and-assumptions.md).

### 1.1 Allowed validation statuses

| Status | Rule |
| --- | --- |
| `PASSED` | Verified by actual post-approval test execution, command output, or live staging/sandbox evidence. *(Zero items qualify today.)* |
| `FAILED` | Executed and failed verification. *(Zero items executed.)* |
| `BLOCKED` | Cannot start or pass because a required Category C founder business/legal decision, external regulatory onboarding (e.g., TRAI DLT), or upstream prerequisite account/policy is missing. |
| `DEFERRED` | Explicitly deferred beyond initial commercial launch by recorded founder decision (`ADR-007` private uploads; `ADR-008` PITR). |
| `NOT_STARTED` | Specification approved on paper, awaiting implementation authorization, engineering build, spike execution, or cloud/sandbox provisioning. |

### 1.2 Consolidated count summary (`46` requirements total)

| Stage | Total | `PASSED` | `FAILED` | `BLOCKED` | `DEFERRED` | `NOT_STARTED` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Stage A — Before implementation** | **17** | 0 | 0 | 1 | 0 | 16 |
| **Stage B — Before production deployment** | **22** | 0 | 0 | 4 | 0 | 18 |
| **Stage C — Before commercial launch** | **7** | 0 | 0 | 4 | 2 | 1 |
| **Grand Total** | **46** | **0** | **0** | **9** | **2** | **35** |

*Repository baseline verified on 2026-11-25:* Only workspace shells (`apps/corporate`, `apps/commerce`, `apps/admin`, `apps/locations`, `services/api`), empty/skeleton `packages/*`, and documentation (`docs/00`–`docs/61`) exist. No `.github/` CI workflow, `prisma/` schema/migrations, `openapi-typescript` contract check, Supabase project, Cloud Run service, Cloudflare Worker, R2 bucket, or Razorpay account exists.

---

## 2. ADR-by-ADR Master Validation Register (`ADR-001` through `ADR-009` + Launch Policies)

### `ADR-001` — Four-Application UDE
- **Founder-approved decision:** Accepted (`2026-11-20`) — Four independent Day-One apps (`www.bakinfy.com`, `shop.bakinfy.com`, `admin.bakinfy.com`, `locations.bakinfy.com`), shared Commerce B2C/B2B engine, dedicated Admin with root-level routes (no `/admin/*`), dedicated Day-One Locations, and no `franchise`/`partners` apps (`cdn.bakinfy.com` & `api.bakinfy.com` added as infra-only hostname exceptions via `ADR-007`).
- **Architectural conditions:** Zero cross-app route fallback, zero cross-app bundle leaks, canonical host qualification on all 62 routes / 59 specs, Locations published-only reads.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-01` | 62 canonical routes / 59 page specs host-ownership audit, zero `/admin/*` canonical aliases/redirects, no `franchise`/`partners` apps | Stage A | `NOT_STARTED` | Route inventory test + Next.js App Router route audit across all 4 apps | App route implementation | Host-qualified path collisions (`/login`, `/quotes/[quoteId]`) misrouted |
| `VAL-02` | Zero cross-app source or client-bundle imports (`www` and `locations` never load Commerce/Admin chunks) | Stage A | `NOT_STARTED` | Dependency graph check + Next.js build bundle inspection | `VAL-05`, `VAL-06` | Accidental shared-component import pulling Commerce/Auth state into public apps |
| `VAL-03` | Fail-closed Host-header validation, apex `bakinfy.com` → `www.bakinfy.com` 301 redirect, and per-host SEO (`canonical`, `robots`, `sitemap`, `noindex` on Admin/private/preview) | Stage B | `NOT_STARTED` | HTTP host-spoof test (`400`/`404`), redirect check, `sitemap.xml` & `X-Robots-Tag` assertions | DNS cutover (`VAL-32`), app builds | Preview or Admin routes accidentally indexed by search engines |
| `VAL-04` | Locations published-only guard (`draft`/`archived` return `404`), verified fields only, zero inferred hours/services/delivery promises | Stage C | `NOT_STARTED` | Integration & E2E tests (`AC-LOC-01`–`04`) against Admin publish/archive workflow | Backend Locations module, `VAL-46` | Stale or invented outlet hours/delivery promises published |

### `ADR-002` — Monorepo and Package Manager
- **Founder-approved decision:** Accepted (`2026-11-25`) — Option B **Turborepo + pnpm** (`pnpm@9.15.0`, `turbo@^2.4.0`), with **npm workspaces** retained as fallback and **Nx** rejected. Nine approved packages (`design-tokens`, `ui`, `contracts`, `validation`, `utilities`, `auth`, `api-client`, `database`, `config`).
- **Architectural conditions:** Independent app/backend `lint`, `typecheck`, `build`, `test`, and `contract-check` tasks; strict browser-safe vs server-only package boundaries; root `app/` retained cleanly until replacement is verified.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-05` | Turborepo + pnpm filter execution (`turbo run lint typecheck build --filter=<unit>`) builds each of the 4 apps and `services/api` independently | Stage A | `NOT_STARTED` | Clean local/CI `turbo run lint typecheck build` logs per filter | Implementation auth, `pnpm install` | Stale Turbo cache hiding broken cross-package inputs |
| `VAL-06` | Package boundary & circular-dependency enforcement (browser-safe packages never import `database`, `auth`, `api-client`, or secrets; `services/api` never imports `ui`/`design-tokens`) | Stage A | `NOT_STARTED` | Static boundary/import lint rule + circular-dep graph report + bundle scan | T1/T2 workspace setup | UI or validation package accidentally pulling `server-only` or DB modules |
| `VAL-07` | Single authoritative lockfile discipline (`pnpm-lock.yaml` vs legacy root `package-lock.json` reconciliation) and root `app/` retirement gate | Stage A | `NOT_STARTED` | Clean `pnpm install --frozen-lockfile` + documented retirement checklist | T1/T13 transition | Dual lockfiles (`package-lock.json` + `pnpm-lock.yaml`) causing version drift |

### `ADR-003` — Backend Runtime and Framework
- **Founder-approved decision:** Accepted (`2026-11-25`, **pre-T3 validation spike required**) — TypeScript on Node.js LTS (`v20.19+`/`v22.12+`/`v24+`) with **NestJS + `FastifyAdapter` (`@nestjs/platform-fastify`)** (`NodeAdapter` v12+ documented alternative).
- **Architectural conditions:** Pass pre-T3 validation spike before T3 build; keep domain modules framework-agnostic; enforce `rawBody: true`, `@fastify/helmet`, `@nestjs/throttler`, strict CORS, and `10s` `SIGTERM` graceful shutdown.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-08` | **Pre-T3 `FastifyAdapter` Validation Spike:** Verify NestJS DI/module encapsulation, `rawBody: true` `Buffer` capture, OpenAPI/Zod boundary pipes, and graceful shutdown hook | Stage A | `NOT_STARTED` | Reproducible spike test logs verifying `req.rawBody` `Buffer` + clean shutdown | Implementation auth (T3 entry gate) | Fastify/`middie` compatibility edge cases (`NodeAdapter` v12+ fallback if needed) |
| `VAL-09` | Backend HTTP security hardening: `@fastify/helmet`, strict 4-origin + approved preview CORS, explicit request size limits, `@nestjs/throttler` abuse rate limits | Stage A | `NOT_STARTED` | Integration test suite asserting CORS rejection, oversized payload `413`, and `429` throttle | `VAL-08` | Misconfigured Fastify CORS/proxy headers rejecting valid BFF or webhook traffic |
| `VAL-10` | `/v1/health` DB/outbox readiness check, proxy IP trust behind Cloudflare/Cloud Run, and structured JSON logging (`requestId`, status, duration) | Stage B | `NOT_STARTED` | Staging `/v1/health` probe tests + log schema inspection | Cloud Run staging deploy (`VAL-34`) | Proxy trust misconfiguration logging edge IP instead of client IP |

### `ADR-004` — Data Access and ORM
- **Founder-approved decision:** Accepted (`2026-11-25`) — **Prisma ORM** with PostgreSQL in `@bakinfy/database`, accessed solely through module repositories; pooled runtime URL + migration URL; foreign-key relation mode. Drizzle and raw SQL rejected.
- **Architectural conditions:** No cross-module direct writes; Prisma types contained inside `@bakinfy/database`; expand–contract forward-only migrations; **Prisma Migrate is the exclusive DDL mechanism** (paired with `ADR-008` Studio governance).

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-11` | Prisma v7 driver adapter config, foreign-key constraint integrity, zero Prisma type leakage outside `@bakinfy/database`, and module ownership boundary tests | Stage A | `NOT_STARTED` | Schema validate + repository integration test suite + TypeScript boundary check | `VAL-08`, T3 schema authoring | Cross-module table coupling turning modular monolith into distributed spaghetti |
| `VAL-12` | **Supavisor Runtime Pooling (`DATABASE_URL` `:6543?pgbouncer=true`)** stability & pool-exhaustion load test alongside `ADR-005` in-process outbox polling | Stage B | `NOT_STARTED` | Staging concurrency load test showing zero prepared-statement errors and healthy pool utilization | Supabase Staging DB provisioning | `pgbouncer=true` misconfiguration breaking Prisma queries under load |
| `VAL-13` | **Prisma Migrate (`DIRECT_URL` `:5432`) CI Connectivity & Expand–Contract Drill:** Validate IPv4 Shared Pooler Session Mode (`*.pooler.supabase.com:5432`) vs IPv6 direct `:5432` / `\$4/mo` IPv4 add-on fallback | Stage B | `NOT_STARTED` | Live `prisma migrate deploy` execution log from IPv4 CI runner against Supabase Mumbai | Supabase Staging DB + CI runner | IPv4 GitHub Actions failing `P1001` on IPv6-only `db.<ref>.supabase.co:5432` |

### `ADR-005` — Background Job Execution
- **Founder-approved decision:** Accepted (`2026-11-25`, **6 conditions apply**) — **PostgreSQL durable outbox/jobs (`FOR UPDATE SKIP LOCKED`, leases, idempotency keys, retries, DLQ) + bounded in-process runner** on Cloud Run `min-instances >= 1` (`>= 1 vCPU` always-allocated CPU). No separate worker initially.
- **Architectural conditions:** PG as authoritative store, lease expiry & crash recovery, strict idempotency keys, retry/DLQ limits, `< 8s` handler drain within Cloud Run's `10s` `SIGTERM` grace window, and DB pool sizing validation.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-14` | Durable `outbox_events` / `background_jobs` schema (`FOR UPDATE SKIP LOCKED`, `locked_until`, `idempotency_key`, exponential backoff, `dead_letter`) with zero PII/secrets in payloads | Stage A | `NOT_STARTED` | Unit/integration test covering multi-worker locking & payload schema lint | `VAL-11` | Blocking long handlers (>8s) or storing sensitive tokens inside job payloads |
| `VAL-15` | **`SIGTERM` 10-Second Drain & Crash Reclaim Drill:** Trigger `SIGTERM` mid-job (`< 8s` drain) and simulate `SIGKILL` crash verifying `locked_until` expiry reclaim without job loss | Stage B | `NOT_STARTED` | Staging Cloud Run shutdown logs + post-restart DB job state trace | `VAL-12`, Cloud Run staging (`VAL-34`) | Long external SMTP/SMS calls exceeding 10s grace period (`SIGKILL`) |
| `VAL-16` | Duplicate execution & external call idempotency test (`order_id:confirmation:v1`, `provider_event_id`) + bounded concurrency pool headroom test | Stage B | `NOT_STARTED` | Re-delivery integration test confirming zero duplicate emails/SMS/charges | `VAL-12`, `VAL-15` | At-least-once retry sending duplicate customer notifications or webhooks |
| `VAL-17` | Dead-letter alerting, queue depth / oldest-pending-age / stale-lease metrics, and Admin DLQ replay verification | Stage B | `NOT_STARTED` | Simulated failed job → `dead_letter` alert firing + Admin replay test | `VAL-38` observability | Silent job failures leaving orders without notifications or webhook follow-up |

### `ADR-006` — Identity Provider and Sessions
- **Status & Proposed Selection:** **`Proposed`** *(2026-11-25 — Supabase Auth selected for review; formal founder approval NOT yet granted)* — **Supabase Auth** (Email OTP/Magic Link, Google OAuth, Phone OTP, Admin TOTP MFA `aal2`; no passwords) + **host-only `__Host-` BFF cookies** (`__Host-bakinfy_commerce`, `__Host-bakinfy_admin`) + **NestJS JWKS & PostgreSQL authorization** (`staff_roles`, `business_members`).
- **Proposed architectural conditions & outstanding review scope:** Formal founder approval required alongside: keep `www`/`locations` anonymous; zero `.bakinfy.com` cookie, zero `localStorage`/URL tokens, zero browser `@supabase/supabase-js` session persistence; Admin `shouldCreateUser: false` + server revocation + `aal2`; per-session BFF refresh mutex; Custom SMTP + India SMS/TRAI DLT + Supabase Pro+; Category C role/TTL/recovery/account-merge closure.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-18` | Passwordless-only configuration & guest-checkout independence (no password login UI/grants; guest checkout & guest order/quote capability tokens work without Supabase Auth) | Stage A | `NOT_STARTED` | Auth config audit + guest flow integration tests | T4 auth design | Guest order/quote reference exposing PII without verified contact channel |
| `VAL-19` | Host-only `__Host-bakinfy_commerce` & `__Host-bakinfy_admin` BFF cookies (`HttpOnly`, `Secure`, `SameSite=Lax`, no `Domain`), zero `localStorage`/URL tokens, and BFF refresh-token mutex | Stage A | `NOT_STARTED` | Cookie-header assertions, bundle scan for `sb-*` client persistence, concurrent SSR request race test | T4 BFF implementation | Parallel RSC/SSR requests causing Supabase refresh-token reuse race logouts |
| `VAL-20` | NestJS JWKS (`.../auth/v1/jwks`) local JWT verification, asymmetric key rotation overlap, `staff_roles`/`business_members` lookups, `aal2` guard, and Admin server revocation check | Stage A | `NOT_STARTED` | Unit/integration security tests with mocked/rotated JWKS, `aal1` denial (`403`), and revoked-user denial | `VAL-08`, `VAL-11` | Relying on raw `authenticated` JWT claim without `aal2` or DB membership check |
| `VAL-21` | **Category C Identity Policy Closure:** Finalize Admin role matrix (`staff_roles`), idle/absolute session lifetimes, Admin MFA recovery SOP, and Phone OTP ↔ Email/Google merge policy | Stage A | `BLOCKED` | Founder-approved policy specs recorded in `docs/13` & `docs/34` | Founder Category C decision | **Critical blocker for T4:** Cannot enforce RBAC, TTLs, or duplicate-account merge safely without policy |
| `VAL-22` | Supabase Auth account linking & duplicate-account recovery test (Google OAuth + Email OTP + Phone OTP pre-hijacking prevention) | Stage B | `NOT_STARTED` | Live Supabase Auth staging test matrix across email/phone mismatch & merge cases | Supabase Staging, `VAL-21` | Unverified phone/email claim hijacking existing Commerce or B2B account |
| `VAL-23` | Google Cloud OAuth consent screen verification & strict server-side PKCE callback URI allow-listing (`shop` and `admin` isolated) | Stage B | `NOT_STARTED` | Google OAuth staging login test + rejected unapproved redirect URI test | Google Cloud OAuth setup, `VAL-32` | OAuth redirect leakage or unverified app warning screen in production |
| `VAL-24` | **India Phone OTP (`Send SMS Hook` / Twilio / MSG91) + TRAI DLT + Custom SMTP** live delivery, link-scanner resilience, rate limits, and per-SMS unit cost verification | Stage B | `BLOCKED` | Approved TRAI DLT registration + live India carrier OTP & Custom SMTP inbox delivery tests | External TRAI DLT + SMS/SMTP vendor accounts | **Critical India blocker:** TRAI DLT approval delays (days–weeks); Supabase built-in email capped at 2 team emails/hr |
| `VAL-25` | Live Admin TOTP MFA (`enroll`/`challenge`/`verify` → `aal2`), `shouldCreateUser: false` non-staff rejection on `/login`, Commerce→Admin token rejection, and immediate Admin revocation drill | Stage B | `NOT_STARTED` | Staging E2E security test trace proving `aal1` denial, non-staff rejection, and instant revocation | Supabase Staging, `VAL-20`, `VAL-21` | Compromised Commerce token accepted on Admin endpoint if `aal2`/`staff_roles` fails |

### `ADR-007` — Storage and Media Provider
- **Founder-approved decision:** Accepted (`2026-11-25`, **conditions & deferred private uploads apply**) — **Cloudflare R2** with two isolated buckets: `bakinfy-public` via **`cdn.bakinfy.com`** (approved launch scope), and `bakinfy-private` reserved (**private B2B/customer uploads disabled & deferred at launch**). Approved `cdn.bakinfy.com` and `api.bakinfy.com` as infra-only hostname exceptions to `ADR-001`.
- **Architectural conditions:** 60–300s presigned `PUT` URLs on `<ACCOUNT_ID>.r2.cloudflarestorage.com`, signed `Content-Type`/`Content-Length`, strict `PutBucketCORS`, opaque UUID keys, `HeadObject` + magic-byte verification, orphan cleanup/lifecycle, backend-mediated streaming if private downloads are later enabled, India residency legal review, implementation NOT authorized.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-26` | Upload-intent authorization, UUID key generation, 60–300s S3 v4 presigned `PUT` binding `Content-Type`/`Content-Length`, and post-upload `HeadObject` + magic-byte check | Stage A | `NOT_STARTED` | Backend unit/integration tests verifying unsigned/oversized/bad-MIME rejection | `VAL-08`, `VAL-14` | Accepting user filenames or unverified spoofed MIME uploads into public media records |
| `VAL-27` | Live R2 **`bakinfy-public` via `cdn.bakinfy.com`** (`r2.dev` off), `PutBucketCORS` origin test, `403 SignatureDoesNotMatch` mismatch test, `403` expired URL test, and lifecycle incomplete-multipart cleanup | Stage B | `NOT_STARTED` | Live R2 staging curl/browser test logs + bucket policy/CORS audit snapshot | Cloudflare R2 account/buckets, `VAL-32` | Overly permissive CORS or `r2.dev` remaining publicly enabled |
| `VAL-28` | **`bakinfy-private` Private Uploads & Backend-Mediated Streaming** (B2B docs, custom-cake photos, customer attachments): private `403` public denial, RBAC stream, malware/header safety | Stage C | `DEFERRED` | Security test suite + legal sign-off **prior to ever toggling feature on post-launch** | `VAL-29`, founder re-authorization | **Explicitly deferred:** R2 presigned URLs are reusable & unrevocable; must remain disabled at launch |
| `VAL-29` | **India Data-Residency Legal Review & Category C Upload Policy:** Confirm R2 `apac` hint vs AWS S3 Mumbai `ap-south-1` for regulated private documents + MIME/size/retention limits | Stage B | `BLOCKED` | Legal sign-off note + Category C policy values in `docs/13` | Legal / founder input | R2 `apac` is a latency hint, not a legal India residency lock if private docs require Mumbai storage |
| `VAL-30` | R2 key isolation (zero S3 keys in frontends/Workers) and object versioning / accidental deletion recovery drill | Stage B | `NOT_STARTED` | Env audit + R2 delete/recover check on staging `bakinfy-public` | Cloudflare R2 staging | Accidental Admin overwrite or deletion of live catalogue imagery |

### `ADR-008` — Hosting, Ingress, Backups & Operations
- **Founder-approved decision:** Accepted with conditions (`2026-11-25`) — **Vercel** (`bom1` Mumbai pinned; Hobby strictly personal/non-commercial dev only, **Pro mandatory before commercial launch**) + **Cloud Run Mumbai (`asia-south1`)** (`min-instances >= 1`, `>= 1 vCPU`, always-allocated CPU) + **Cloudflare Worker / Edge Proxy (`api.bakinfy.com`)** + **Supabase Pro (`ap-south-1` Mumbai)** + **Supabase Studio** (operational inspection only; **Prisma Migrate exclusive** for DDL; **no Neon**) + **Supabase Pro daily 7-day backups** (~24h potential RPO accepted; **PITR NOT enabled at launch**).
- **Architectural conditions:** Worker must authenticate origin requests & block direct `*.run.app` bypass; validate TLS, CORS, Host allow-list & Razorpay `rawBody` webhooks end-to-end; preserve corrected planning cost estimates (`~\$115–\$121/mo` commercial baseline); conduct pre-launch backup restoration drill; **implementation authorization NOT GRANTED**.

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-31` | Fail-fast Zod startup env schema, zero `SUPABASE_SERVICE_ROLE_KEY`/`DATABASE_URL`/`DIRECT_URL`/Razorpay/R2 secrets in `NEXT_PUBLIC_*` or browser bundles, per-env secret separation | Stage A | `NOT_STARTED` | Startup config validation tests + CI bundle secret scan | `VAL-05`, `VAL-06` | Leaking `SUPABASE_SERVICE_ROLE_KEY` or `EDGE_ORIGIN_AUTH_SECRET` into client JS |
| `VAL-32` | **DNS Zone, TLS/HSTS, Exact-Origin CORS & Preview `noindex` Gate:** Provision canonical hosts (`www`, `shop`, `admin`, `locations`, apex redirect, `api`, `cdn`) with isolated preview hosts | Stage B | `BLOCKED` | DNS resolution, SSL Labs/TLS & HSTS check, CORS preflight test, preview `noindex` & synthetic-data audit | DNS registrar selection & implementation auth | **Blocker:** DNS registrar/Cloudflare zone setup & implementation authorization not yet granted |
| `VAL-33` | **Cloudflare Worker (`api.bakinfy.com`) Origin Authentication & Anti-Bypass Drill:** Verify Worker attaches `EDGE_ORIGIN_AUTH_SECRET`/signature checked by `services/api` and direct requests to public `*.run.app` fail closed | Stage B | `NOT_STARTED` | Live curl tests: `api.bakinfy.com` succeeds via Worker; direct `*.run.app` returns `401`/`403` | Cloudflare Worker staging + Cloud Run staging (`VAL-34`) | **Critical security gate:** Attacker bypassing Worker WAF/rate limits via public `*.run.app` URL |
| `VAL-34` | **Cloud Run `asia-south1` Sizing & Cost Check:** Validate `>= 1 vCPU`, `min-instances >= 1`, always-allocated CPU in Production (`min-instances = 0` in Staging), memory ceiling, and billing telemetry vs `~\$44–\$45/mo` estimate | Stage B | `NOT_STARTED` | GCP Cloud Run revision YAML/CLI inspection + 48h staging billing/CPU utilization check | GCP Cloud Run staging | Fractional `<1 vCPU` misconfiguration disabling always-allocated CPU (`ADR-005` breach) |
| `VAL-35` | **Vercel `bom1` Pinning & Pro Upgrade Release Gate:** Confirm `"regions": ["bom1"]` across 4 Vercel projects, benchmark BFF→Mumbai latency, and enforce Hobby→Pro commercial block | Stage B | `NOT_STARTED` | Vercel deployment region header (`x-vercel-id` `bom1`) + latency benchmark + commercial launch checklist | Vercel staging/prod projects, `VAL-32` | Default `iad1` US East region adding ~180–230ms per SSR/BFF hop |
| `VAL-36` | **Razorpay `rawBody` HMAC Webhook & Idempotency End-to-End Test:** Test Razorpay sandbox → Cloudflare Worker (`api.bakinfy.com`) → Cloud Run `FastifyAdapter` verifying untouched `rawBody`, HMAC SHA-256, `x-razorpay-event-id` dedup, and retry non-overwrite | Stage B | `NOT_STARTED` | Razorpay sandbox webhook delivery log: valid `200`, tampered `401`, duplicate `200` no-op, failed retry after `paid` ignored | `VAL-08`, `VAL-33`, Razorpay sandbox account | Cloudflare Worker modifying request encoding/body and breaking `X-Razorpay-Signature` HMAC |
| `VAL-37` | **Pre-Launch Supabase Pro Backup Restoration Drill & Default-Deny PostgREST RLS:** Restore a Supabase Pro daily backup (~24h RPO) into an isolated staging DB, verify integrity/FKs/orders, and verify `anon`/`authenticated` PostgREST deny-all RLS | Stage B | `NOT_STARTED` | Timestamped restore runbook log + PostgREST `401`/`403` direct-API denial tests | Supabase Staging DB + schema (`VAL-11`) | Untested restore failing FK constraints or exposed Supabase REST API bypassing NestJS |
| `VAL-38` | **Observability, Trace Lineage & PII/Secret Log Redaction:** Verify `requestId` propagation across Vercel → Worker → Cloud Run → PG jobs, Sentry Team error/uptime alerts, pool/backlog alerts, and secret redaction | Stage B | `NOT_STARTED` | Synthetic error/trace drill confirming single `requestId` across Sentry + Cloud Run logs with zero tokens/PII | Sentry Team staging, `VAL-10`, `VAL-33` | Unredacted payment payloads, capability tokens, or phone numbers appearing in Sentry/logs |
| `VAL-39` | **Razorpay Live Account Verification & Production Alerting Owners:** Separate verification of live Razorpay KYC, auto-capture settings, live webhook secret, and incident escalation rota (`docs/56`) | Stage B | `BLOCKED` | Live Razorpay verification sign-off (₹1 test/check policy) + named on-call owner list | `VAL-36`, Razorpay KYC approval, Category C contacts | Mixing Razorpay sandbox vs live keys or launching without named payment-drift responder |
| `VAL-40` | **Supabase 7-Day PITR Evaluation & Activation (`~\$100/mo` + Small Compute `+\$5/mo` net):** Post-launch growth review if transaction volume requires sub-minute RPO over daily 7d backups | Stage C | `DEFERRED` | Cost/RPO review trigger (`docs/59`) | Post-launch order volume review | **Explicitly deferred:** Not an approved launch expense; ~24h max RPO applies until upgraded |

### `ADR-009` — API Contract Style
- **Founder-approved decision:** Accepted (`2026-11-25`, **4 conditions apply**) — **REST `/v1` + OpenAPI 3.1.0 contract-first (`packages/contracts/openapi/openapi.yaml`) + `openapi-typescript` + Zod boundary validation**. `tRPC` and `GraphQL` rejected.
- **Architectural conditions:** Single authoritative `openapi.yaml`; strict `/v1` `{ data, meta }` / `{ error, meta }` envelopes, Zod unknown-field stripping, `Idempotency-Key` on order/payment/quote mutations, `If-Match`/version on Admin mutations; CI `contract-check` drift & DTO parity gate; optional NestJS code-first spike rule (`zod>=4.2` + `nestjs-zod` v5 + `cleanupOpenApiDoc(..., { version: '3.1' })`).

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-41` | Wire real OpenAPI 3.1.0 linting (Redocly/Spectral), `openapi-typescript` zero-drift generation check, and backend DTO/Zod parity in CI `contract-check` (currently `packages/contracts` runs `tsc --noEmit` only) | Stage A | `NOT_STARTED` | Failing/passing CI `contract-check` test proving OpenAPI YAML drift fails build | Implementation auth (T2 gate) | **Current gap:** `contract-check` script is placeholder `tsc --noEmit` without spec lint or drift diff |
| `VAL-42` | Verify `/v1` envelopes, Zod unknown-field stripping, `Idempotency-Key` replay handling, `If-Match` `409` optimistic locking, and pre-T2/T3 spike if `nestjs-zod` code-first is ever used | Stage A | `NOT_STARTED` | Contract integration test suite for error codes, mutation idempotency, and optimistic concurrency | `VAL-08`, `VAL-41` | Repository currently pins `zod@^3.24.2`; incompatible with native Zod v4 Standard Schema unless YAML stays source of truth |

### Unresolved Business, Policy & Commercial Launch Gates (Category C — `docs/13`)

| ID | Validation requirement | Stage | Status | Required evidence | Dependencies | Risks & unresolved questions |
| --- | --- | --- | --- | --- | --- | --- |
| `VAL-43` | **Commercial Catalogue & Pricing Inputs:** Confirm launch SKUs, variants, B2C/B2B prices, MOQ, quantity-tier boundaries, negotiated override rules, inventory mode, GST/tax rules & server price-precedence tests | Stage C | `BLOCKED` | Signed-off founder catalogue/pricing sheet + automated price-precedence & no-stacking E2E suite | Founder Category C commercial values | **Launch blocker:** No catalogue prices, MOQ, tiers, or GST rules finalized |
| `VAL-44` | **Fulfilment, Slots & Cancellation/Refund Rules:** Confirm Varanasi PIN codes/areas, delivery/pickup fees, operating hours, same-day cutoffs, slots, custom-cake quote validity/deposits & refund/cancellation rules | Stage C | `BLOCKED` | Signed-off founder fulfilment/refund policy + slot-validation & refund state-machine tests | Founder Category C policy values | **Launch blocker:** Checkout/delivery cannot legally or operationally open without configured policies |
| `VAL-45` | **B2B Verification & Admin Operations:** Confirm B2B application fields (GSTIN/docs), approval SLAs, multi-business member rules, Admin RBAC enforcement (`T-ADM-02`), and 320px responsive audit | Stage C | `BLOCKED` | Founder B2B policy + Admin 320px Playwright/axe-core E2E pass across 53 P0/AC/T + 15 SC cases | `VAL-21`, Admin implementation | **Launch blocker:** B2B approval criteria and Admin role permissions unconfirmed |
| `VAL-46` | **Locations Facts, Privacy Retention & Support SOP:** Confirm verified Varanasi outlet names/hours/services/media, map/directions consent provider, privacy notice/data retention windows & support escalation | Stage C | `BLOCKED` | Signed-off outlet checklist + legal privacy/retention notice + accessibility (WCAG 2.2 AA) sign-off | Founder & legal inputs | **Launch blocker:** Missing retention periods, outlet facts, and map consent provider |

---

## 3. Audit Coverage Crosswalk (All 14 Required Technical Areas)

| # | Technical Audit Area | Checklist IDs | Current Status Summary |
| --- | --- | --- | --- |
| 1 | Four-application architecture & monorepo boundaries | `VAL-01`, `VAL-02`, `VAL-04` | `3 NOT_STARTED` |
| 2 | Turborepo & pnpm build isolation | `VAL-05`, `VAL-06`, `VAL-07` | `3 NOT_STARTED` |
| 3 | NestJS + `FastifyAdapter` compatibility | `VAL-08`, `VAL-09`, `VAL-10` | `3 NOT_STARTED` |
| 4 | Prisma migrations & Supabase PostgreSQL pooling | `VAL-11`, `VAL-12`, `VAL-13` | `3 NOT_STARTED` |
| 5 | Durable background jobs & recovery | `VAL-14`, `VAL-15`, `VAL-16`, `VAL-17` | `4 NOT_STARTED` |
| 6 | Supabase Auth, OTP, Google login & Admin TOTP MFA | `VAL-18`–`VAL-20`, `VAL-21` (`B`), `VAL-22`, `VAL-23`, `VAL-24` (`B`), `VAL-25` | `6 NOT_STARTED`, `2 BLOCKED` |
| 7 | Cloudflare R2 public/private bucket separation | `VAL-26`, `VAL-27`, `VAL-28` (`D`), `VAL-29` (`B`), `VAL-30` | `3 NOT_STARTED`, `1 BLOCKED`, `1 DEFERRED` |
| 8 | Cloudflare Worker API ingress & origin protection | `VAL-33`, `VAL-34` | `2 NOT_STARTED` |
| 9 | Vercel Hobby/Pro restrictions & `bom1` Mumbai region | `VAL-35` | `1 NOT_STARTED` |
| 10 | REST, OpenAPI 3.1, Zod & generated client parity | `VAL-41`, `VAL-42` | `2 NOT_STARTED` |
| 11 | Razorpay webhook security & idempotency | `VAL-36`, `VAL-39` (`B`) | `1 NOT_STARTED`, `1 BLOCKED` |
| 12 | Secrets management, logging & observability | `VAL-10`, `VAL-17`, `VAL-30`, `VAL-31`, `VAL-38`, `VAL-39` (`B`) | `5 NOT_STARTED`, `1 BLOCKED` |
| 13 | Backup restoration & disaster recovery | `VAL-37`, `VAL-40` (`D`) | `1 NOT_STARTED`, `1 DEFERRED` |
| 14 | DNS, TLS, CORS & environment isolation | `VAL-03`, `VAL-09`, `VAL-32` (`B`) | `2 NOT_STARTED`, `1 BLOCKED` |

*(Plus Commercial/Business Launch Policies: `VAL-43`–`VAL-46` = `4 BLOCKED`.)*

---

## 4. Three-Stage Readiness Summaries

### 4.1 Stage A — Pre-Implementation Readiness Summary (`17` checks: `16 NOT_STARTED`, `1 BLOCKED`)

- **Gate purpose:** Must be cleared before writing production feature modules, DB schemas, auth flows, or provisioning real cloud accounts.
- **Current verdict:** **NOT READY to begin full feature implementation (`T3`/`T4+`).**
  1. **Authorization lock:** Founder implementation authorization for code/infrastructure is **NOT GRANTED**.
  2. **Outstanding `ADR-006` founder approval & Category C identity blocker (`VAL-21`):** `ADR-006` remains **`Proposed`** (Supabase Auth selected for review; formal founder approval outstanding), and Admin `staff_roles` matrix, session TTLs, MFA recovery SOP, and Phone↔Email/Google account-merge UX must be defined before T4 auth wiring.
  3. **Required engineering spikes & toolchain gates (`VAL-05`–`VAL-08`, `VAL-41`–`VAL-42`):** `packages/contracts`'s `contract-check` currently only runs `tsc --noEmit` (no OpenAPI 3.1 lint/drift generation yet); `services/api` has not executed the `ADR-003` `FastifyAdapter` `rawBody`/shutdown spike; no lockfile reconciliation or CI workflow exists.
- **Earliest safe engineering milestone (only if founder authorizes T1/T2 separately):** Repo boundary enforcement (`VAL-05`–`VAL-07`), real OpenAPI 3.1 `contract-check` (`VAL-41`), and the isolated `FastifyAdapter` spike (`VAL-08`) — **before** database/auth/cloud provisioning.

### 4.2 Stage B — Pre-Production Deployment Readiness Summary (`22` checks: `18 NOT_STARTED`, `4 BLOCKED`)

- **Gate purpose:** Must be cleared in Staging/Sandbox before pointing canonical production DNS or accepting live customer traffic.
- **Current verdict:** **NOT READY — Zero real-infrastructure tests executed.**
- **Requires real cloud accounts/sandboxes:** `22` technical tests across Cloud Run `asia-south1` (`VAL-10`, `VAL-15`, `VAL-34`), Supabase Mumbai `ap-south-1` (`VAL-12`, `VAL-13`, `VAL-22`, `VAL-25`, `VAL-37`), Cloudflare R2 + Worker (`VAL-27`, `VAL-30`, `VAL-33`, `VAL-36`), Vercel `bom1` (`VAL-35`), Google OAuth (`VAL-23`), India SMS/TRAI DLT + Custom SMTP (`VAL-24`), Razorpay sandbox/live (`VAL-36`, `VAL-39`), Sentry Team (`VAL-38`), and authoritative DNS (`VAL-32`).
- **Critical Stage B blockers:** `VAL-24` (Indian TRAI DLT + SMS/SMTP vendor), `VAL-29` (India residency legal review), `VAL-32` (DNS provider/cutover), and `VAL-39` (Razorpay KYC/live keys).

### 4.3 Stage C — Commercial-Launch Readiness Summary (`7` checks: `1 NOT_STARTED`, `4 BLOCKED`, `2 DEFERRED`)

- **Gate purpose:** Must be cleared before enabling live commercial bakery operations, customer checkout, payments, promotions, or public outlet pages.
- **Current verdict:** **NOT READY — Blocked on mandatory Category C founder business/policy inputs (`VAL-43`–`VAL-46`) and mandatory Vercel Hobby → Pro upgrade (`VAL-35`).**
- **Explicitly deferred beyond launch (`2`):** Private R2 uploads/downloads (`VAL-28`) and 7-day PITR (`VAL-40`).

---

## 5. Dependency & Blocker Register

```mermaid
flowchart TD
  AuthGate[Explicit Founder Implementation Authorization] --> T12[Stage A: Repo Boundaries VAL-05..07 + OpenAPI VAL-41 + Fastify Spike VAL-08]
  CatCId[Category C: Admin Roles, TTLs, MFA SOP, Account Merge VAL-21] --> AuthBuild[Stage A/B Auth Build VAL-18..20,25]
  T12 --> Infra[Stage B Provisioning: Supabase + Cloud Run + Cloudflare Worker/R2 + Vercel bom1]
  DLT[External: TRAI DLT + SMS/SMTP Onboarding VAL-24] --> AuthLive[Live OTP Testing VAL-24]
  DNS[Founder/Ops: DNS Registrar & Cutover VAL-32] --> EdgeLive[TLS, OAuth Callback, CORS, Worker Anti-Bypass VAL-23,33,35,36]
  Infra --> DBDrills[Supavisor :6543 + Prisma :5432 + SIGTERM Drain + Restore Drill VAL-12,13,15,37]
  CatCBiz[Category C: SKUs, Prices, MOQ, Delivery Slots, Refunds, Outlets, B2B Rules VAL-43..46] --> Commercial[Stage C Commercial Launch + Mandatory Vercel Pro VAL-35]
  RazorKYC[Razorpay Live KYC VAL-39] --> Commercial
```

| Blocker ID | Blocker description | Blocks | Owner |
| --- | --- | --- | --- |
| `BLK-01` | **Implementation Authorization NOT GRANTED** (documentation-only boundary active) | All Stage A spikes/code & Stage B provisioning (`VAL-01`–`VAL-42`) | Founder |
| `BLK-02` | **Formal `ADR-006` Founder Approval Outstanding** & missing **Category C Identity Decisions** (`VAL-21`: Admin role matrix, session TTLs, MFA recovery SOP, Phone↔Email/Google merge UX) | `ADR-006` closure & T4 build/security sign-off (`VAL-18`–`VAL-25`, `VAL-45`) | Founder |
| `BLK-03` | **TRAI DLT Entity/Template Registration & SMS/SMTP Vendor Onboarding** (`VAL-24`) | Live India Phone OTP & Email OTP/Magic Link (`VAL-24`) | Founder / Ops |
| `BLK-04` | **Cloudflare Worker Origin-Auth & Anti-Bypass Design Verification** (`VAL-33`, `VAL-36`) | Securing `api.bakinfy.com` & Razorpay webhooks on `asia-south1` | Engineering |
| `BLK-05` | **DNS Registrar Selection & Zone Provisioning** (`VAL-32`) | Canonical TLS, OAuth URIs, R2 CDN (`cdn.bakinfy.com`), Worker (`api.bakinfy.com`) | Founder / Ops |
| `BLK-06` | **Category C Commercial, Fulfilment, Refund, B2B & Outlet Inputs** (`VAL-43`–`VAL-46`) | Stage C P0 business/SEO/checkout launch readiness | Founder / Legal |
| `BLK-07` | **India Data-Residency Legal Confirmation** (`VAL-29`) | Future activation of `bakinfy-private` (`VAL-28`, currently deferred) | Legal / Founder |
| `BLK-08` | **Razorpay Live KYC & Production Webhook Verification** (`VAL-39`) | Live commercial checkout (`VAL-39`) | Founder / Finance |

---

## 6. Cost & Operational Readiness Review

*(All pricing verified from official vendor schedules accessed `2026-11-25` in [`docs/59`](59-technology-cost-and-operational-analysis.md); planning estimates are clearly separated from verified vendor rates.)*

| Cost category | Verified vendor rates | BAKINFY phase / estimate | Operational & scaling risks |
| --- | --- | --- | --- |
| **Non-commercial dev & prototype phase** | Vercel Hobby `\$0`; Supabase Free `\$0` *(auto-pauses 7d, no backups)*; R2 Free tier `\$0`; Sentry Dev `\$0` *(1 user)* | **`\$0/mo` SaaS baseline** *(during pre-commercial dev/testing only; Cloud Run billed by usage if deployed)* | **Risk:** Free Supabase auto-pauses after 7d inactivity; Vercel Hobby is strictly prohibited for any commercial ops, checkout, payments, or promotions |
| **Fixed monthly SaaS subscriptions (Commercial Launch)** | Vercel Pro **`\$20/mo`** per deploying seat *(includes `\$20` usage credit, 1 TB Fast Data Transfer)*; Supabase Pro **`\$25/mo`** *(includes `\$10` compute credit covering 1 Micro DB, 100k MAUs, 8 GB DB, 250 GB egress, daily 7d backups)*; Sentry Team **`~\$26/mo`** annual *(unlimited users, base quotas)* | **`\$71/mo` fixed SaaS baseline** *(verified vendor base rates; excludes additional seats or staging project)* | **Risk:** Adding a persistent always-on Staging Supabase Micro project adds **`+\$10/mo`**; extra deploying Vercel seats cost `+\$20/mo` each |
| **Variable compute & edge ingress (Commercial Launch)** | Cloud Run `asia-south1` Tier 1 instance-based (`>= 1 vCPU` required): **`\$0.00001800/vCPU-s`**, **`\$0.00000200/GiB-s`** *(after `240k vCPU-s` + `450k GiB-s` monthly free tier)*; Cloudflare Workers Free (`100k req/day`) or Paid **`\$5/mo`**; R2 Free (`10 GB`, `1M` Class A, `10M` Class B, **`\$0` egress**) | **Planning estimates (not quotes):** Cloud Run `1 vCPU / 512 MiB` `min-instances=1` = **`~\$44–\$45/mo`**; Cloudflare Worker = **`~\$0–\$5/mo`**; R2 = **`\$0/mo`** | **Risk:** Scaling Cloud Run from 1 to 2 `1 vCPU` instances adds ~`\$44+/mo`; Staging Cloud Run MUST keep `min-instances = 0` or double compute cost; Vercel transfer overage `\$0.15/GB` |
| **Backups & disaster recovery** | Supabase Pro daily backups (7d retention) **included in `\$25/mo`**; optional 7-day PITR add-on **`~\$100/mo`** + mandatory Small compute **`\$15/mo`** (`+\$5/mo` net) | **Launch:** **`\$0` extra** (daily 7d backups accepted with ~24h potential RPO). **PITR deferred** (`+\$105/mo` future option) | **Risk:** Up to ~24h data-loss exposure between daily snapshots on catastrophic rollback until PITR is funded; restore drills remain unvalidated (`VAL-37`) |
| **SMS & Email delivery** | Twilio / Indian DLT SMS carrier rates + TRAI DLT registration + Custom SMTP (Resend/SES/Postmark) | **Unpriced TBD (`Category D`)** — depends on OTP volume & Indian carrier quotes | **Risk:** Built-in Supabase email is hard-capped at 2 team emails/hr; SMS OTP spikes/abuse without `@nestjs/throttler` can generate surprise carrier bills |
| **Payment gateway fees** | Razorpay India standard domestic: **`1.95%–2.0% + 18% GST on fee`** per transaction (`~3% + GST` intl); ₹0 setup/AMC *(KYC/promo caveats apply)* | **Variable (% of GMV)** + **18% GST on Razorpay fees** | **Risk:** Cross-border USD SaaS invoices (Vercel/Supabase/Cloudflare/Sentry/GCP) also require Indian finance review for GST reverse-charge (RCM) & FX markup |
| **Total Commercial Early-Launch Planning Baseline** | Combined verified base plans + usage estimates | **`~\$115–\$121/mo` planning estimate** *(Prod DB only; `~\$125–\$131/mo` w/ persistent Staging Micro DB)* | Excludes India SMS/TRAI DLT, Custom SMTP, Razorpay GMV fees, taxes/GST RCM, and any future PITR (`+\$105/mo`) or Cloudinary (`\$89–\$99/mo`) |

---

## 7. Unresolved Business Requirements (`Category C` — Zero Invented Values)

None of the following operational/commercial inputs may be invented or seeded as real production data (`docs/13` §3):

1. **Product catalogue & SKUs:** Actual launch SKUs, product names, descriptions, variants/units, ingredients/allergen claims, shelf life, made-to-order vs ready-stock rules, quote-only product scope.
2. **B2C & B2B pricing, MOQ & tiers:** B2C prices, base wholesale prices, MOQ/step quantities, tier boundaries/prices, negotiated override approval workflow *(precedence confirmed, values TBD)*, GST inclusive/exclusive rules, invoice fields.
3. **Delivery areas, slots & fees:** Serviceable Varanasi PIN codes/radius, delivery vs pickup fees, operating hours, slot length/capacity, same-day cutoffs, holiday rules, order min/max, product/custom-cake lead times.
4. **Cancellation, refund & quote/deposit policies:** Cancellation/refund eligibility windows, custom-cake enquiry fields, quote validity periods, advance deposits, payment timing.
5. **Admin roles & permissions:** Exact permission matrix (`staff_roles`), idle/absolute session lifetimes, Admin MFA recovery SOP, Phone↔Email/Google duplicate-account merge policy.
6. **Business verification rules:** Required B2B registration fields (GSTIN/docs), approval SLAs, rejection/needs-info reasons, multi-business membership permissions.
7. **Data retention, privacy & support:** Privacy notice wording, order/upload/audit retention and deletion windows, India data-residency confirmation for regulated B2B/customer attachments, notification consent channels, support process.
8. **Locations & brand content:** Verified Varanasi outlet names/types/addresses/hours/services/accessibility, city-page eligibility, map/directions provider & consent, brand tagline, licensed product photography, legal policy copy.

---

## 8. Final Implementation-Readiness Determination

- **Can production feature implementation safely begin right now?** **NO.**
  1. **Founder implementation authorization is NOT GRANTED** (`AGENTS.md` & `docs/60` §4), and **`ADR-006` (Identity Provider & Sessions) remains `Proposed`** pending formal founder decision.
  2. **Stage A technical prerequisites remain `NOT_STARTED` / `BLOCKED`:** No `FastifyAdapter` spike (`VAL-08`), no live OpenAPI 3.1 `contract-check` linter/drift gate (`VAL-41`), and missing Category C identity policies (`VAL-21`).
  3. **All Stage B infrastructure validations remain unexecuted:** Cloud Run `1 vCPU`/`SIGTERM`, Cloudflare Worker origin-auth/anti-bypass + Razorpay `rawBody`, Supabase Supavisor/Prisma `:5432`/backup restore, India TRAI DLT + SMTP, and Vercel `bom1` all require provisioned staging/sandbox accounts.
  4. **All Stage C commercial policies (`VAL-43`–`VAL-46`) remain TBD.**
