# 60 — Founder Decision Register and Implementation Readiness

> Status: Decision register (updated 2026-11-25 via ADR governance audit). **`ADR-001`–`ADR-005`, `ADR-007`, `ADR-008`, and `ADR-009` are Accepted** (subject to recorded conditions, spikes, deferred private R2 uploads, and open validation gates); **`ADR-006` remains Proposed** (Supabase Auth selected for review; formal founder approval and pre-T4 conditions/validations remain outstanding). **All unresolved technical validation gates remain OPEN and implementation authorization is NOT GRANTED.**

> **Change note (2026-11-25 — Supabase selection update):** Recorded founder selections for **Supabase PostgreSQL**, **Supabase Studio**, and **Supabase Auth** (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA) as selected options for review under `ADR-006` and `ADR-008` (both kept in **Proposed** status; Neon removed; `ADR-004` Prisma + PostgreSQL remains **Accepted**; `ADR-001` unchanged). Added the 11 mandatory pre-implementation technical validations and updated `docs/59` cost figures.

## 1. Exact ADR status register

| ADR | Title | Status |
| --- | --- | --- |
| 000 | Template | Template |
| 001 | Four-application UDE | **Accepted** (2026-11-20) |
| 002 | Monorepo and package manager | **Accepted** (2026-11-25) |
| 003 | Backend runtime and framework | **Accepted** (2026-11-25; pre-T3 spike pending) |
| 004 | Data access and ORM | **Accepted** (2026-11-25) |
| 005 | Background job execution | **Accepted** (2026-11-25; 6 conditions) |
| 006 | Identity provider and sessions | **Proposed** *(Supabase Auth selected for review; formal founder approval, 7 conditions & 7 pre-T4 validations outstanding)* |
| 007 | Storage and media provider | **Accepted** (2026-11-25; conditions & private uploads deferred) |
| 008 | Hosting and deployment | **Accepted** (2026-11-25; 6 conditions & 6 open validation gates; Vercel `bom1` Hobby dev / Pro commercial, Cloud Run `asia-south1`, **Cloudflare Worker `api.bakinfy.com`**, Supabase Pro `ap-south-1` daily 7d backups / no PITR at launch; impl NOT authorized) |
| 009 | API contract style | **Accepted** (2026-11-25; 4 conditions) |

## 2. Decision matrix

| Field | Content |
| --- | --- |
| ADR | 002 — Monorepo and package manager |
| Current status | **Accepted (2026-11-25)** |
| Selected option | **Turborepo + pnpm** (`npm workspaces` fallback; Nx rejected) |
| Evidence | `docs/47` |

| Field | Content |
| --- | --- |
| ADR | 003 — Backend runtime and framework |
| Current status | **Accepted (2026-11-25)** *(pre-T3 spike pending)* |
| Selected option | **NestJS + `FastifyAdapter`** on long-lived Node.js LTS (`NodeAdapter` v12+ alternative) |
| Evidence | `docs/48` |

| Field | Content |
| --- | --- |
| ADR | 004 — Data access and ORM |
| Current status | **Accepted (2026-11-25)** |
| Selected option | **Prisma ORM** with PostgreSQL, pooled runtime URL + direct migration URL, module repositories only |
| Evidence | `docs/49` |

| Field | Content |
| --- | --- |
| ADR | 005 — Background job execution |
| Current status | **Accepted (2026-11-25)** *(6 conditions & pool/runtime validation apply)* |
| Selected option | **PG durable outbox/jobs (`FOR UPDATE SKIP LOCKED`, leases, idempotency, retries/DLQ) + bounded in-process runner** on Cloud Run `min-instances >= 1` always-allocated CPU; no separate worker initially |
| Evidence | `docs/51` |

| Field | Content |
| --- | --- |
| ADR | 006 — Identity provider and sessions |
| Current status | **Proposed** *(Supabase Auth selected for review — formal founder approval NOT granted; 7 proposed conditions & 7 pre-T4 validations outstanding; documentation-only)* |
| Selected option for review | **Supabase Auth** (Email OTP / Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`; no password login) + **host-only `__Host-` BFF cookies** (`__Host-bakinfy_commerce`, `__Host-bakinfy_admin`; no `.bakinfy.com` cookie, no `localStorage`/URL tokens, no browser `sb-*` persistence) + **NestJS JWKS & PostgreSQL authorization** (`staff_roles`, `business_members`, `aal2`, Admin `shouldCreateUser: false` & server-side revocation); guest checkout independent |
| Cost implications | Bundled in **Supabase Pro ($25/mo, 100k MAUs & Pro session controls)**; India SMS OTP + TRAI DLT + Custom SMTP billed separately |
| Founder action & open gates | Formally approve/modify/reject `ADR-006`; complete 7 pre-T4 validation tests (`docs/50`, §3 below), BFF refresh-locking, Phone↔Email/Google linking/merge policy, Admin role matrix/session TTLs/MFA recovery SOP (`Category C`) |

| Field | Content |
| --- | --- |
| ADR | 007 — Storage and media |
| Current status | **Accepted (2026-11-25)** *(conditions & deferred private uploads apply; documentation-only)* |
| Approved decision | **Cloudflare R2** (`bakinfy-public` via **`cdn.bakinfy.com`** active public media scope; `bakinfy-private` reserved with **private B2B/customer uploads deferred and disabled at launch**); **`cdn.bakinfy.com`** & **`api.bakinfy.com`** approved as infrastructure-only hostname exceptions to `ADR-001`; short 60–300s presigned `PUT` + `HeadObject`/magic-byte verification; backend-mediated private reads when enabled (`docs/52`) |
| Cost implications | $0 within free tier (<10 GB, 1M Class A, 10M Class B, $0 egress); $0.015/GB-mo beyond |
| Retained gates | Upload security, access control, CORS, lifecycle cleanup, India residency review & private-download validation; **no buckets, DNS or code authorized** |

| Field | Content |
| --- | --- |
| ADR | 008 — Hosting and deployment |
| Current status | **Accepted (2026-11-25)** *(6 architectural conditions & 6 pre-implementation validation gates apply; **implementation authorization NOT GRANTED**)* |
| Approved decision | **Vercel** (**`bom1` Mumbai pinned**; Hobby free strictly for personal dev/prototypes/non-commercial testing; **Pro `$20/mo` mandatory before commercial launch**) + **Cloud Run Mumbai (`asia-south1`)** (production **`min-instances >= 1`**, **`>= 1 vCPU`**, always-allocated CPU per `ADR-005`) + **Cloudflare Worker / Edge Proxy** for **`api.bakinfy.com`** (origin auth + prevent direct `*.run.app` bypass) + **Supabase PostgreSQL Pro (`ap-south-1` Mumbai)** + **Supabase Studio** (operational inspection only; **Prisma Migrate exclusive** for DDL; **no Neon**) + Cloudflare R2 (`ADR-007`). **Initial launch backups:** **Supabase Pro daily backups (7-day retention)** (~24h potential RPO accepted); **PITR NOT enabled at launch** (future upgrade option only, not an approved launch expense) |
| Cost implications *(planning estimates, not quotes)* | `$0` Vercel Hobby during non-commercial dev/testing; **`$71/mo` fixed SaaS** at commercial launch (Vercel Pro `$20` + Supabase Pro `$25` + Sentry Team `$26`) + **Cloud Run `1 vCPU / 512 MiB` (`~$44–$45/mo`)** + **Cloudflare Worker (`~$0–$5/mo`)** ≈ **`$115–$121/mo` planning estimate** (`+$10/mo` if persistent Staging Micro DB added; `docs/59`) |
| Open validation gates (NOT complete) | Complete **validations 8–13** below (Supavisor `:6543` runtime pooling, Prisma `:5432` migration connectivity, pre-launch backup restoration drill, Cloud Run `1 vCPU` + `10s` `SIGTERM` drain, Cloudflare Worker origin-auth/anti-bypass/TLS/CORS/Host/`rawBody` Razorpay webhook validation, Vercel `bom1` + `noindex` smoke) + DNS provider records |

| Field | Content |
| --- | --- |
| ADR | 009 — API contract style |
| Current status | **Accepted (2026-11-25)** *(4 conditions apply; tRPC/GraphQL rejected; documentation-only)* |
| Approved decision | **REST `/v1` + OpenAPI 3.1.0 contract-first (`packages/contracts/openapi/openapi.yaml`) + `openapi-typescript` + Zod boundary validation** (`docs/54`) |
| Cost implications | Low ($0 SaaS/tooling) |
| Retained conditions | Single authoritative `openapi.yaml`, `/v1` envelopes + `Idempotency-Key`/`If-Match`, CI `contract-check` drift & DTO parity gate, optional NestJS code-first spike rule |

## 3. Mandatory pre-implementation validation gates (`ADR-003`/`005`/`006`/`007`/`008`/`009` — ALL OPEN)

1. **Supabase JWT verification in NestJS:** Local JWKS (`.../auth/v1/jwks`) / asymmetric signing key verification, expiry, and revocation handling.
2. **Separate Commerce & Admin session handling:** Host-only `__Host-bakinfy_commerce` and `__Host-bakinfy_admin` cookies, no `.bakinfy.com` cookie, no `localStorage`/URL tokens, and backend rejection of Commerce tokens on Admin endpoints (plus BFF refresh-locking mutex & Admin server revocation).
3. **Supabase Auth account linking & recovery:** Safe multi-provider linking (Google + Email OTP + Phone OTP) without account-takeover/pre-hijacking risks.
4. **Google OAuth configuration:** Verified Google Cloud OAuth consent screen and strict redirect URI allow-listing.
5. **India Phone OTP delivery, SMS costs & TRAI DLT:** Twilio vs Supabase `Send SMS Hook` (e.g., MSG91), per-SMS cost, and Indian TRAI DLT entity/template compliance.
6. **Email OTP / Magic Link delivery & expiry:** Custom SMTP provider setup, link/OTP TTLs, and rate limiting.
7. **Admin TOTP MFA:** Mandatory enrollment & NestJS enforcement of **`aal2`** on all Admin routes.
8. **Prisma connection pooling with Supabase PostgreSQL (`ADR-008`):** Supavisor Transaction Mode (`:6543?pgbouncer=true`) stability under HTTP + `ADR-005` in-process job load.
9. **Prisma Migrate `DIRECT_URL` connectivity (`ADR-008`):** `:5432` migration behaviour from CI (Shared Pooler Session Mode over IPv4 vs IPv6 direct `:5432` / `$4/mo` IPv4 add-on).
10. **Pre-launch backup & restoration drill (`ADR-008`):** Restore Supabase Pro daily backup (7-day retention; ~24h potential RPO accepted at launch, PITR not enabled) into a separate Staging Supabase project and verify constraints/FKs/order queries before commercial launch.
11. **Cloud Run `asia-south1` runtime (`ADR-005`/`ADR-008`):** Validate `>= 1 vCPU`, `min-instances >= 1` always-allocated CPU, and `< 8s` handler drain within `10s` `SIGTERM` window (plus Staging `min-instances = 0` check).
12. **`api.bakinfy.com` Cloudflare Worker / Edge Proxy & anti-bypass (`ADR-008`):** Validate TLS, Cloudflare Worker origin authentication to Cloud Run, rejection of direct-origin bypass via the public `*.run.app` URL, CORS, Host allow-list, and Razorpay `rawBody` webhook HMAC verification (alongside `cdn.bakinfy.com` per `ADR-007`).
13. **Vercel `bom1` & environment isolation (`ADR-008`):** Validate Vercel Functions pinned to `bom1` (Mumbai), `noindex` on Previews, and strict Hobby vs commercial Pro release gating.

## 4. Implementation-readiness assessment & gate

- **Accepted ADRs (`8` of `9`):** `ADR-001` (`2026-11-20`) and `ADR-002`–`ADR-005`, `ADR-007`, `ADR-008`, `ADR-009` (`2026-11-25`) are **Accepted** subject to all documented conditions, spikes, deferred private R2 uploads, and mandatory open validation gates.
- **Proposed ADR (`1` of `9` — Formal Founder Approval Outstanding):** **`ADR-006` (Identity Provider & Sessions)** remains **Proposed** (Supabase Auth selected for review; formal founder approval, 7 proposed conditions, and 7 pre-T4 validations remain open).
- **Technical validation gates status:** **ALL OPEN** — see the consolidated **46-item Stage A/B/C register** in [`docs/61-architecture-validation-master-checklist.md`](./61-architecture-validation-master-checklist.md) (`0` passed, `0` failed, `9` blocked, `2` deferred, `35` not started). Do **not** mark validations 1–13, `ADR-003` spike, `ADR-007` upload/CORS/lifecycle/residency/private-download gates, or `ADR-009` CI `contract-check` parity complete until executed with evidence.
- **Still open before dependent phases:** Formal founder approval of `ADR-006`, Category C business policy inputs (SKUs/prices/MOQ/tiers, Varanasi delivery zones/fees/slots, refund/deposit rules, Admin role matrix, session lifetimes, Admin MFA recovery SOP, Phone↔Email/Google merge policy, outlet facts, notification consent, India data-residency legal confirmation), and Category D validations (1–13 above + Razorpay sandbox + R2 CORS/buckets/lifecycle/private-download gate + `ADR-003` spike).
- **Gate — Implementation authorization NOT GRANTED:** Do **not** create Cloudflare Workers, DNS records, Cloud Run services, Supabase projects, Vercel projects, accounts, or subscriptions, and do **not** start Phase 04, schema/migrations, auth wiring, R2 provisioning, or payments until `ADR-006` founder approval is recorded, required validation gates pass, and explicit founder implementation authorization is granted.
