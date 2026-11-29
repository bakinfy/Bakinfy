# 46 — Technical Decision Closure Overview

> Status: Phase 03.1.1 architecture evidence correction and ADR closure register (updated 2026-11-25 via ADR governance audit). `ADR-001` (**Accepted**, 2026-11-20) and `ADR-002`–`ADR-005`, `ADR-007`, `ADR-008`, `ADR-009` (**Accepted**, 2026-11-25, subject to recorded conditions/spikes/deferred private R2 uploads) are founder-approved; **`ADR-006` remains Proposed** (Supabase Auth selected for review; formal founder approval and 7 pre-T4 validations outstanding). **All pre-implementation validation gates remain open and implementation authorization is NOT GRANTED.**

> **Change note (2026-11-25 — Phase 03.1.1 & Founder Selection Alignment):** Updated repository baseline (§2), recorded `ADR-002`–`ADR-005` as **Accepted (2026-11-25)** while keeping `ADR-006`–`ADR-009` **Proposed**, aligned overview notes and validations with the founder's selections for review (**Supabase PostgreSQL Mumbai + Supabase Auth + Supabase Studio**, replacing Neon/Auth0/Clerk in `ADR-006`/`ADR-008`), preserved Workstream A–H technical findings (`NodeAdapter` vs `FastifyAdapter` in `ADR-003`, Cloud Run 10s `SIGTERM` in `ADR-005`, R2 presigned URL security in `ADR-007`, OpenAPI 3.1 + Zod v3/v4 in `ADR-009`), and kept official source access date 2026-11-25.

## 1. Mission and scope

Phase 03.1 / 03.1.1 closes technical uncertainties against the founder-approved UDE architecture and presents evidence-verified, internally consistent recommendations for founder review.

The founder-approved constraints remain fixed (`ADR-001`, 2026-11-20):

- One brand; four independent applications; one shared business backbone.
- `www.bakinfy.com` (Corporate), `shop.bakinfy.com` (Commerce), `admin.bakinfy.com` (Admin), `locations.bakinfy.com` (Locations).
- One shared modular-monolith backend; one central PostgreSQL database; no microservices.
- B2C and B2B are separate experiences in one Commerce engine.
- Admin is separate and protected; Locations is separate and public.
- Root-level Admin routes only; no `/admin` prefix.
- No additional application domains; `franchise.bakinfy.com` and `partners.bakinfy.com` are future-only and are not created.

## 2. Repository baseline verified (2026-11-25)

Direct filesystem inspection on **2026-11-25** observed the following actual state (preserving all pre-existing uncommitted work):

| Area | Verified fact |
| --- | --- |
| Root files | `package.json`, `package-lock.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `README.md`, `AGENTS.md`, `.gitignore` |
| Toolchain | Node.js `v26.13.1`, npm `11.20.0`, pnpm `9.15.0`, Turbo `2.11.13` installed; `.git/` directory present (`HEAD: ref: refs/heads/master`), `git` CLI not installed on Windows PATH |
| Root app | Legacy `app/` placeholder (`layout.tsx`, `page.tsx`, `globals.css`) preserved alongside `public/` |
| Workspace shells | `apps/corporate`, `apps/commerce`, `apps/admin`, `apps/locations` (each Next.js 16.4.6 + `/health` shell) and `services/api` (NestJS 11 + Fastify skeleton with `/v1/health`) |
| Shared packages | `packages/`: `design-tokens`, `ui`, `contracts` (OpenAPI 3.1 YAML + Zod `^3.24.2`), `validation`, `utilities`, `auth`, `api-client`, `database`, `config` |
| Backend/DB/Auth/Payment | No Prisma schema/migrations, database instance, Supabase project/Auth setup, R2 bucket, Razorpay integration, CI workflows, or `.env` files exist |
| Docs | `docs/00`–`docs/61` (62 files) + `docs/decisions/` (`000`–`009` + approval request) + `BAKINFY_Project_Documentation/` |

## 3. ADR status register

| ADR | Title | Status |
| --- | --- | --- |
| 000 | Template | Template |
| 001 | Four-application UDE | **Accepted** (2026-11-20) |
| 002 | Monorepo and package manager | **Accepted** (2026-11-25) |
| 003 | Backend runtime and framework | **Accepted** (2026-11-25; spike pending) |
| 004 | Data access and ORM | **Accepted** (2026-11-25) |
| 005 | Background job execution | **Accepted** (2026-11-25; conditions) |
| 006 | Identity provider and sessions | **Proposed** *(Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations outstanding)* |
| 007 | Storage and media provider | **Accepted** (2026-11-25; conditions & private uploads deferred) |
| 008 | Hosting and deployment | **Accepted** (2026-11-25; 6 conditions & 6 open validation gates; Vercel `bom1` Hobby dev / Pro commercial, Cloud Run `asia-south1` `>= 1 vCPU`, Cloudflare Worker `api.bakinfy.com`, Supabase Pro `ap-south-1` daily 7d backups / no PITR at launch; no Neon) |
| 009 | API contract style | **Accepted** (2026-11-25; 4 conditions) |

`ADR-001` (`2026-11-20`) and `ADR-002`–`ADR-005`, `ADR-007`, `ADR-008`, `ADR-009` (`2026-11-25`) are **Accepted with conditions**. **`ADR-006` remains Proposed** pending formal founder decision. **Technical validation gates remain open and implementation authorization is NOT GRANTED.**

## 4. Decision categories

| Category | Meaning | Examples |
| --- | --- | --- |
| A — Technical recommendation | Can be recommended from research alone | Tooling, adapter, ORM, API contract style |
| B — Founder approval required | Recommendation exists, but founder must approve | Monorepo, identity tier, regional hosting, storage, API ingress (`api.bakinfy.com`) |
| C — Business policy input required | Cannot be inferred technically | Prices, MOQ, refund rules, delivery areas, outlet facts, role matrix, data-residency confirmation |
| D — Account-based validation required | Needs real provider sandbox/account | Razorpay sandbox, Supabase Auth (JWT/JWKS, Google OAuth, custom SMTP, India SMS-DLT, Admin TOTP `aal2`), Cloud Run 10s SIGTERM/runtime, R2 CORS/policies, Supabase backup/restore drill |

## 5. Executive recommendation summary (revised 2026-11-25)

| ADR | Recommended option | Category | Approval |
| --- | --- | --- | --- |
| 002 | Turborepo + pnpm; npm workspaces fallback | A/B | Founder |
| 003 | NestJS + `FastifyAdapter` on long-lived Node.js LTS container (`NodeAdapter` v12+ alternative) | A/B | Founder + pre-T3 spike |
| 004 | Prisma ORM with pooled runtime URL and direct migration URL | A/B | Founder |
| 005 | PG outbox/jobs + bounded in-process runner on Cloud Run min-1 continuous CPU; Cloud Tasks if scale-to-zero | A/B/D | Founder + runtime validation |
| 006 | Supabase Auth (Email OTP/Magic Link, Google, Phone OTP, Admin TOTP `aal2`; no passwords) + host-only `__Host-` BFF cookies | B/D | **Proposed** (founder approval + 7 conditions & validations pending) |
| 007 | Cloudflare R2 (`bakinfy-public` via `cdn.bakinfy.com`; `bakinfy-private` reserved & private uploads deferred; `api.bakinfy.com` infra hostname approved) | B/D | **Accepted (2026-11-25)** + validations |
| 008 | Vercel (`bom1`; Hobby dev / Pro commercial launch) + **Cloud Run Mumbai (`asia-south1`, `>= 1 vCPU`, `min-instances >= 1`)** via **Cloudflare Worker (`api.bakinfy.com`)** + **Supabase Pro (`ap-south-1`, daily 7d backups; no PITR; Studio inspection only)** + R2 (`ADR-007`) *(no Neon)* | B/D | **Accepted (2026-11-25)** + 6 conditions & 6 open validations |
| 009 | REST `/v1` + OpenAPI 3.1.0 contract-first (`packages/contracts`) + `openapi-typescript` + Zod boundary validation | A | **Accepted (2026-11-25)** + 4 conditions |

## 6. Official sources consulted (accessed 2026-11-25)

Pricing is in USD unless stated and excludes taxes.

- NestJS adapters, uploads, OpenAPI, security: `https://docs.nestjs.com/faq/http-adapter` ; `https://docs.nestjs.com/techniques/file-upload` ; `https://docs.nestjs.com/openapi/introduction` ; `https://docs.nestjs.com/security/rate-limiting`
- Cloud Run locations, pricing & shutdown: `https://cloud.google.com/run/docs/locations` ; `https://cloud.google.com/run/pricing` ; `https://cloud.google.com/run/docs/container-contract#shutdown`
- Cloud Tasks: `https://cloud.google.com/tasks/pricing`
- Neon regions & pricing *(Historical alternative — not selected)*: `https://neon.com/docs/introduction/regions` ; `https://neon.com/pricing`
- Supabase regions, pricing, Auth & PITR: `https://supabase.com/docs/guides/platform/regions` ; `https://supabase.com/pricing` ; `https://supabase.com/docs/guides/platform/backups`
- AWS RDS & RDS Proxy *(Evaluated alternative)*: `https://aws.amazon.com/rds/postgresql/pricing/` ; `https://aws.amazon.com/rds/proxy/pricing/`
- Auth0 & Clerk *(Evaluated alternatives — not selected)*: `https://auth0.com/pricing` ; `https://auth0.com/docs/manage-users/user-accounts/user-account-linking` ; `https://clerk.com/pricing`
- Cloudflare R2: `https://developers.cloudflare.com/r2/api/s3/presigned-urls/` ; `https://developers.cloudflare.com/r2/platform/limits/` ; `https://developers.cloudflare.com/r2/pricing/` ; `https://developers.cloudflare.com/r2/buckets/cors/`
- Vercel, Cloudinary, Sentry, GitHub Actions, Razorpay: `https://vercel.com/pricing` ; `https://cloudinary.com/pricing` ; `https://sentry.io/pricing/` ; `https://docs.github.com/en/billing/concepts/product-billing/github-actions` ; `https://razorpay.com/pricing/`
- `nestjs-zod` & `openapi-typescript`: `https://www.npmjs.com/package/nestjs-zod` ; `https://openapi-ts.dev/`

## 7. Deliverable map

- `docs/47` monorepo and tooling decision.
- `docs/48` backend framework, HTTP adapter (`FastifyAdapter` vs `NodeAdapter`) and runtime decision.
- `docs/49` database and ORM decision.
- `docs/50` identity provider (`Supabase Auth` selected for review vs `Auth0`/`Clerk` alternatives) and session decision.
- `docs/51` background job and Cloud Run execution validation.
- `docs/52` storage and R2 security architecture decision.
- `docs/53` hosting, regional alignment and deployment decision.
- `docs/54` API contract (OpenAPI 3.1 + Zod + `openapi-typescript`) decision.
- `docs/55` CI/testing/quality toolchain.
- `docs/56` observability, backup and operations.
- `docs/57` end-to-end reference stack and diagrams.
- `docs/58` security and risk review.
- `docs/59` revised cost and operational analysis.
- `docs/60` final founder decision register and implementation-readiness assessment.
