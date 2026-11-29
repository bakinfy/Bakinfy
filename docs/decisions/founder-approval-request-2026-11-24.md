# Founder Approval Request — Technical ADRs 002–009

> Prepared 2026-11-24; revised 2026-11-25 in **Phase 03.1.1** (Architecture Evidence Correction & Final ADR Review Preparation). This is a decision request, not a decision record. Every ADR (`002`–`009`) remains **Proposed** unless explicitly recorded as Accepted in §7. Per `docs/28` §2, silence is not approval.

> **Historical / Superseded Reference Note (2026-11-25):** This pack preserves its original 2026-11-24/2026-11-25 request history and recorded founder approvals (`ADR-001` on 2026-11-20; **`ADR-002`–`ADR-005`, `ADR-007`, `ADR-008`, `ADR-009`** on 2026-11-25 with conditions, spikes, deferred private R2 uploads, and open validation gates). **`ADR-006` remains Proposed** (Supabase Auth selected for review; formal founder approval outstanding per [`docs/decisions/006-identity-provider-and-sessions.md`](./006-identity-provider-and-sessions.md)). Any remaining earlier references in this file to **Auth0**, **Neon**, or `$18–$26/mo` Cloud Run estimates (for example in §3–§6) are **superseded and historical only**. For current status and validation gates, refer directly to [`docs/decisions/006`](./006-identity-provider-and-sessions.md), [`docs/decisions/008`](./008-hosting-and-deployment.md), `docs/50`, `docs/53`, `docs/59`, `docs/60`, and `docs/61`. **Implementation authorization is NOT GRANTED.**

## 1. What this pack asks

Eight approve/reject/conditions decisions, one per ADR. Each ADR file in `docs/decisions/` holds the full context, options, comparison, consequences and validation list; the corrected evidence-backed comparisons are in `docs/46`–`docs/60`. This pack is the summary the founder can decide from.

How to respond: for each ADR, record **Approve**, **Reject**, or **Approve with conditions** in the checklist in §7 (or reply with the ADR numbers and approve/reject plus any conditions). Approval is recorded per the protocol in §8.

## 2. Already founder-approved — no action needed

- `ADR-001` (Accepted 2026-11-20): four applications on `www` / `shop` / `admin` / `locations.bakinfy.com`, one shared Commerce engine, dedicated Admin and Locations, root-level Admin routes, no franchise/partners subdomains.
- Product scope: delivery date/time-slot selection P0; custom-cake enquiry/quote P0; coupons P1; Razorpay confirmed (sandbox first); B2B price precedence (override > tier > base, no stacking); guest checkout with optional accounts; host-qualified quote routes; Admin usable from 320px.
- Phase 01 baseline (`docs/00`–`14`) and Phase 02 UI/UX baseline (`docs/15`–`23`).

## 3. Decision requests (revised 2026-11-25)

### ADR-002 — Monorepo and package manager (`docs/decisions/002…`, evidence `docs/47`)

| Field | Content |
| --- | --- |
| Recommendation | **Turborepo + pnpm**; npm workspaces stays the fallback if pnpm is rejected |
| Why | Task graph + caching across 4 apps + 1 backend; strict dependency boundaries; less CI time |
| Trade-offs | One-time npm→pnpm migration; extra tooling for a solo founder |
| Cost | Free tooling; caching reduces CI minutes |
| Unblocks | Gate UDE-G3; Phase 03 repository restructuring |
| Validation before build | Workspace filter commands, graph cycle check |

### ADR-003 — Backend runtime and framework (`docs/decisions/003…`, evidence `docs/48`)

| Field | Content |
| --- | --- |
| Recommendation | **NestJS with `FastifyAdapter`**, TypeScript, long-lived Node.js LTS in a managed container (`NodeAdapter` via `@nestjs/platform-node` in NestJS v12+ documented as alternative) |
| Why | Mature across NestJS v11–v12; strong modular-monolith DI/guards/pipes; `rawBody: true` webhooks; minimal backend multipart need since R2 presigned `PUT` handles uploads |
| Trade-offs | Learning curve; Fastify plugins or `middie` needed for Express-only middleware (`NodeAdapter` avoids Fastify dep but requires NestJS v12+ and is newer) |
| Cost | Container compute; needs continuous CPU if in-process jobs are kept |
| Unblocks | Backend foundation (T3); part of gate UDE-G2 |
| Validation | Short framework spike: `rawBody`, OpenAPI 3.1 generation, 10s `SIGTERM` shutdown, job execution |

### ADR-004 — Data access and ORM (`docs/decisions/004…`, evidence `docs/49`)

| Field | Content |
| --- | --- |
| Recommendation | **Prisma** with PostgreSQL; pooled runtime URL + direct migration URL; module repositories only |
| Why | Migration tooling and typed client suit the ~60-entity model; PostgreSQL constraints stay authoritative |
| Trade-offs | Generated client; driver-adapter configuration; medium lock-in |
| Cost | Tooling free; database compute is ADR-008's line |
| Unblocks | T3 schema and migration work |
| Validation | Migration + restore drill; pooled/direct connection behaviour |

### ADR-005 — Background job execution (`docs/decisions/005…`, evidence `docs/51`)

| Field | Content |
| --- | --- |
| Recommendation | **PostgreSQL-backed durable outbox/jobs (`FOR UPDATE SKIP LOCKED`, leases, idempotency keys, dead-letter) with bounded in-process runner** on Cloud Run `min-instances >= 1` + instance-based billing (CPU always allocated); **no separate worker initially** |
| Why | Single deployment unit while preserving durable PostgreSQL truth; handles Cloud Run's strict 10s `SIGTERM`→`SIGKILL` window via short handlers + lease expiry recovery |
| Trade-offs | Continuous idle CPU/memory cost for min instance 1; if scale-to-zero request-based billing is preferred instead, switch dispatch to **Cloud Tasks** (1M free ops/mo) before launch |
| Cost | Continuous backend compute (part of ADR-008 budget) |
| Unblocks | Notifications, payment reconciliation, quote expiry, cache invalidation |
| Validation | `SIGTERM` 10s drain, lease recovery after crash, duplicate suppression, pool sizing |

### ADR-006 — Identity provider and sessions (`docs/decisions/006…`, evidence `docs/50`)

| Field | Content |
| --- | --- |
| Selected option for review | **Supabase Auth** (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`) + **BAKINFY-owned host-only session cookies** (`__Host-`, no `.bakinfy.com` cookie, no `localStorage`/URL tokens); NestJS verifies JWTs via JWKS and enforces roles/permissions |
| Why | Consolidates DB + Auth onto Supabase Pro ($25/mo, 100k MAUs, TOTP MFA included) while keeping strict host-scoped server sessions and backend authorization |
| Trade-offs | Single Supabase project shares one Auth issuer — requires strict BFF `__Host-` cookie separation and NestJS `aal2`/role checks; India Phone OTP requires Twilio/`Send SMS Hook` + TRAI DLT |
| Cost | Included in Supabase Pro ($25/mo); India SMS OTP + TRAI DLT + custom SMTP billed separately |
| Unblocks | Gate UDE-G4; T4 identity and access |
| Validation | JWT JWKS verification, Commerce/Admin isolation, account linking/recovery, Google OAuth, India SMS/DLT, custom SMTP, Admin TOTP `aal2` |

### ADR-007 — Storage and media (`docs/decisions/007…`, evidence `docs/52`)

| Field | Content |
| --- | --- |
| Recommendation | **Cloudflare R2**: public bucket (CDN) + private bucket (backend-mediated access for sensitive docs; short 60–300s presigned `PUT` with signed `Content-Type`/`Content-Length` on `<account>.r2.cloudflarestorage.com` + `HeadObject` confirm). Cloudinary deferred |
| Why | S3 API compatibility, $0 egress, low cost, clean public/private separation |
| Trade-offs | Presigned URLs do not work on custom domains, lack AWS Presigned `POST` policy ranges, and are **reusable & unrevocable** until expiry (hence short TTL + backend-mediated private downloads) |
| Cost | $0 within free tier (<10 GB, 1M Class A, 10M Class B); $0.015/GB-mo beyond |
| Unblocks | T8 media (Admin uploads, product/outlet/B2B files) |
| Validation | Bucket policy, CORS, signed header rejection (`403`), private denial |

### ADR-008 — Hosting and deployment (`docs/decisions/008…`, evidence `docs/53`)

| Field | Content |
| --- | --- |
| Selected option for review | **Vercel** (**Hobby** free for personal dev/prototypes/non-commercial testing only; **Pro** mandatory before commercial production/checkout/payments/promotions), **Cloud Run Mumbai (`asia-south1`)** (`min-instances >= 1`, always-allocated CPU) + **Supabase PostgreSQL Mumbai (`ap-south-1`, Pro $25/mo)** + **Supabase Studio** (DB admin), **Cloudflare R2** (`ADR-007` Accepted), and **`api.bakinfy.com`** + **`cdn.bakinfy.com`** infra-only hostnames (`ADR-007` Accepted) (**no Neon**) |
| Why | Co-locates API + DB in Mumbai (`~2–10 ms` DB RTT, Tier 1 Cloud Run pricing, India-resident DB) and consolidates DB + Auth + Studio on Supabase Pro; avoids paying Vercel Pro before commercial readiness while enforcing Pro before live e-commerce |
| Trade-offs | Supabase Free auto-pauses (7d) with no backups so Pro ($25/mo) is required; 7d PITR add-on costs ~$100/mo; direct `:5432` migrations use IPv6 by default; Hobby must not serve commercial operations |
| Cost | **$0 Vercel Hobby pre-commercial**; at **commercial launch: ~$71/mo fixed subscriptions** (Vercel Pro $20 + Supabase Pro $25 + Sentry Team $26) **+ Cloud Run Mumbai compute** (~$18–$26/mo est.; +~$100/mo if 7d PITR enabled — see `docs/59`) |
| Unblocks | Gate UDE-G7; T1/T13; DNS/TLS and environment setup |
| Validation | Supavisor `:6543` pooling, direct `:5432` IPv4/IPv6 migrations, backup/restore DR, Supabase Free vs Pro limits, domain/TLS |

### ADR-009 — API contract style (`docs/decisions/009…`, evidence `docs/54`)

| Field | Content |
| --- | --- |
| Recommendation | **REST + OpenAPI 3.1.0 contract-first** (`packages/contracts`), Zod validation at boundaries, `openapi-typescript` generated TS types, `/v1` versioning, CI parity checks |
| Why | Durable boundary across 4 apps & Razorpay webhooks; `openapi-typescript` supports OpenAPI 3.1 (JSON Schema 2020-12) natively. Note: NestJS-side emission requires `@nestjs/swagger` + Zod v4.2+ (or `nestjs-zod` v5 + mandatory `cleanupOpenApiDoc(..., { version: '3.1' })`) |
| Trade-offs | Spec discipline and generation step; current repo uses Zod v3 (`^3.24.2`) so contract-first YAML + `openapi-typescript` avoids Zod v3 OpenAPI 3.1 conversion gaps |
| Cost | Low |
| Unblocks | T2 contract package; cross-app integration checks |
| Validation | OpenAPI 3.1 lint, `openapi-typescript` compile, contract parity tests |

## 4. Recommended approval order

1. **ADR-008** (regional backend/DB alignment, hosting, `api.bakinfy.com`) — everything else assumes its shape.
2. **ADR-002 + ADR-009** (repository and OpenAPI 3.1 contract model).
3. **ADR-003 → ADR-004 → ADR-005** (backend core; 005 carries the continuous-runtime gate from 008).
4. **ADR-007 + ADR-006** (storage security and identity; 006 pairs with Admin role matrix & MFA policy in Category C).

## 5. Cost summary (`docs/59`, verified 2026-11-25; planning figures, not quotes)

| Component | Category | Early-launch planning figure |
| --- | --- | --- |
| Vercel (Hobby $0 dev → **Pro $20 commercial launch**, 4 projects, 1 seat) | Fixed subscription | **$20/mo at launch** (includes $20 usage credit; $0 Hobby dev/non-commercial only) |
| **Supabase Pro (Mumbai DB + Auth + Studio)** | Fixed subscription | **$25/mo** (100k MAUs, TOTP MFA, 8 GB DB, daily 7d backups; +~$100/mo if 7d PITR add-on enabled) |
| Sentry Team (annual billing) | Fixed subscription | $26/mo (unlimited users, base quotas) |
| Cloud Run (`asia-south1` Mumbai, min 1, always-allocated CPU) | Usage-based | Calculator required; ~$18–$26/mo illustrative (Tier 1) |
| Cloudflare R2 (<10 GB) | Usage-based | $0 within free tier (10 GB, 1M Class A, 10M Class B, $0 egress) |
| GitHub Actions | Usage-based | $0 within included allowance ($0.006/min Linux beyond) |
| Notifications (Custom SMTP + India Phone OTP + TRAI DLT) | Account-specific | Unknown (Category D) |
| Razorpay | Per-transaction | 1.95%–2.0% + 18% GST on fee (standard domestic; promo caveats apply) |

**Early-launch planning total: ~$71/mo fixed subscriptions + ~$18–$26/mo illustrative Cloud Run Mumbai usage ≈ $89–$97/mo** *(or ~$189–$197/mo with optional 7d PITR; before taxes, SMS/SMTP, and Razorpay fees)*.

## 6. What approval does NOT authorise

- **No production feature implementation starts automatically.**
- **Category C business input is still required**: prices, MOQ/tiers, delivery areas/fees/cutoffs/slots, refund/cancellation/deposit rules, quote validity, Admin role matrix, session lifetimes/MFA policy, legal India data-residency confirmation, outlet facts, notification consent.
- **Category D account validation is still required**: Razorpay sandbox, Auth0 tenant + Admin MFA + India SMS/DLT/email, Cloud Run continuous runtime & 10s SIGTERM drain, R2 bucket policies/CORS, Neon backup/restore drill.

> *Historical note on Category D bullet above:* The `Auth0 tenant` and `Neon backup/restore drill` phrasing above is preserved from the original 2026-11-24/03.1.1 draft and is **superseded**; current **Proposed** validation scope uses **Supabase Auth** and **Supabase PostgreSQL** per [`006-identity-provider-and-sessions.md`](./006-identity-provider-and-sessions.md) (`ADR-006`, **Proposed**) and [`008-hosting-and-deployment.md`](./008-hosting-and-deployment.md) (`ADR-008`, **Proposed**).

## 7. Founder decision checklist

| ADR | Decision requested | Founder decision | Conditions / notes |
| --- | --- | --- | --- |
| 002 | Turborepo + pnpm (npm workspaces fallback) | Accepted (2026-11-25) | Option B (Turborepo + pnpm) approved; npm workspaces fallback retained; Nx rejected |
| 003 | NestJS + `FastifyAdapter` (`NodeAdapter` v12+ alternative) | Accepted (2026-11-25) | NestJS + `FastifyAdapter` approved; pre-T3 validation spike required; `NodeAdapter` (v12+) retained as alternative |
| 004 | Prisma ORM, pooled + direct connections | Accepted (2026-11-25) | Module repositories only; Drizzle and raw SQL rejected |
| 005 | PG outbox/jobs + in-process runner on min-1 continuous CPU (Cloud Tasks if scale-to-zero) | Accepted (2026-11-25) | Option 1 approved with conditions: durable PG outbox/jobs, leases/recovery, idempotency, retries/DLQ, 10s SIGTERM graceful shutdown, DB pool sizing validation; no separate worker initially |
| 006 | Supabase Auth (Email OTP/Magic Link, Google, Phone OTP, Admin TOTP `aal2`) + host-only `__Host-` sessions | Proposed (Selected for review) | Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validation tests (`docs/50`) outstanding; documentation-only (no implementation authorized) |
| 007 | Cloudflare R2 public CDN + private bucket (backend-mediated sensitive docs, short presigned PUT) | Accepted (2026-11-25) | Cloudflare R2 approved (`bakinfy-public` via `cdn.bakinfy.com` active scope; `bakinfy-private` reserved with private uploads deferred/disabled at launch); `cdn.bakinfy.com` & `api.bakinfy.com` approved as infrastructure-only hostname exceptions to `ADR-001`; upload/CORS/lifecycle/residency/private-download validations retained; implementation not authorized |
| 008 | Vercel (`bom1`; Hobby dev / Pro commercial) + Cloud Run `asia-south1` (`>= 1 vCPU`) via Cloudflare Worker (`api.bakinfy.com`) + Supabase Pro `ap-south-1` (daily 7d backups; no PITR; Studio inspection only; Prisma Migrate exclusive; no Neon) + R2 (`ADR-007`) | Accepted (2026-11-25) | Conditional approval: 6 architectural conditions & 6 open technical validation gates (`docs/53`, `docs/59`, `docs/60`); Cloudflare Worker origin auth + block `*.run.app` direct bypass; daily 7d backups (~24h RPO) accepted & PITR not enabled at launch; **implementation authorization NOT GRANTED** |
| 009 | REST + OpenAPI 3.1.0 contract-first + Zod + `openapi-typescript` | Accepted (2026-11-25) | Option 1 approved with 4 conditions (`openapi.yaml` single source of truth, `/v1` envelopes + `Idempotency-Key`/`If-Match`, CI `contract-check` drift/parity gate, optional NestJS code-first spike rule); tRPC and GraphQL rejected; documentation-only (no implementation authorized) |

## 8. How approval will be recorded

On the founder's decision (with date and conditions):

1. Each approved ADR file: Status → Accepted, approval-record row filled, follow-up actions updated.
2. `docs/13` §2A/§2B and `docs/44` §5 statuses updated.
3. `docs/28` gates UDE-G2/G3/G4/G7 marked closed as applicable; `docs/46`/`docs/60` registers updated.
4. Rejected alternatives are recorded with reasons so they are not silently re-proposed.
