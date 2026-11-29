# 53 — Hosting, Regional Alignment and Deployment Decision

> Status: Phase 03.1.1 decision record for ADR-008 (**Accepted with conditions 2026-11-25**; 6 architectural conditions & 6 technical validation gates remain open). **Implementation is NOT authorized.** No DNS, Worker, or cloud resource has been created.

> **Change note (2026-11-25 — Founder Conditional Approval):** Recorded founder approval with conditions for **`ADR-008` (2026-11-25)**: Vercel (`bom1` pinned; Hobby dev/non-commercial testing only, Pro mandatory before commercial launch), Cloud Run `asia-south1` (`>= 1 vCPU`, `min-instances >= 1`, always-allocated CPU, corrected `~$44–$45/mo` planning estimate), **Cloudflare Worker / Edge Proxy** for `api.bakinfy.com` (origin auth + direct `*.run.app` bypass prevention), Supabase PostgreSQL Pro `ap-south-1` (no Neon; Studio operational inspection only; Prisma Migrate exclusive DDL), and **Supabase Pro daily 7-day backups** (~24h potential RPO accepted; **PITR not enabled at initial launch**). All 6 technical validation gates remain open.

## 1. Approved architecture (`ADR-008` Accepted with conditions 2026-11-25)

- **Frontends (Vercel):** Four independent Next.js 16 Vercel projects (`www`, `shop`, `admin`, `locations`) under a tiered plan policy, with **Vercel Functions explicitly pinned to `bom1` (Mumbai)** where supported:
  - **Vercel Hobby (Free):** Permitted **only** for personal development, prototypes, and non-commercial testing (never commercial bakery operations, production e-commerce, checkout, payments, or commercial promotions).
  - **Vercel Pro ($20/mo per deploying seat + $20 credit):** **Required** before commercial production launch or serving commercial workloads (upgrade when financially ready for commercial launch).
- **Backend (`services/api`):** **Google Cloud Run in Mumbai (`asia-south1`)**, Tier 1 pricing; production requires **`min-instances >= 1`**, **at least `1 vCPU`**, and **always-allocated CPU (instance-based billing)** consistent with accepted `ADR-005` (corrected planning estimate: **`~$44–$45/mo`** for `1 vCPU / 512 MiB`). Staging may use `min-instances = 0` request-based billing.
- **API ingress (`api.bakinfy.com`):** **Cloudflare Worker / Edge Proxy** (`~$0–$5/mo` planning estimate) mapped to `api.bakinfy.com` (because native Cloud Run custom domain mappings do **not** support `asia-south1`). Worker must authenticate requests to the Cloud Run origin, prevent direct `*.run.app` bypass, and preserve `rawBody` / TLS / CORS / Host allow-list rules.
- **Database:** **One central Supabase PostgreSQL instance in Mumbai (`ap-south-1`)** — **Supabase Pro ($25/mo)** for production, accessed via **Prisma ORM** (`ADR-004`, accepted) with Supavisor pooled runtime URL (`:6543?pgbouncer=true`) and migration URL (`:5432`). **Supabase Studio** is for operational inspection only; **Prisma Migrate is the exclusive schema migration mechanism**. **Do not introduce Neon as a second database provider.**
- **Backup strategy:** **Supabase Pro daily backups with 7-day retention** (~24-hour potential RPO accepted by founder for initial commercial launch) + mandatory pre-launch restore drill. **PITR is NOT enabled** for initial commercial launch (remains a future upgrade option, not an approved launch expense).
- **Identity:** **Supabase Auth** (`ADR-006`, **Proposed** — selected for review; formal founder approval & 7 pre-T4 validations outstanding) inside the same Supabase project.
- **Storage/CDN:** **Cloudflare R2** (`ADR-007`, **Accepted** 2026-11-25; `bakinfy-public` via `cdn.bakinfy.com`, `bakinfy-private` reserved & private uploads deferred/disabled at launch).
- **CI/CD & Observability:** GitHub Actions + Turborepo filters (`docs/55`); Sentry Team (`docs/56`).

## 2. Database and backend regional alignment

### 2.1 Verified provider regional availability (accessed 2026-11-25)

| Provider | Mumbai (`ap-south-1` / `asia-south1`) | Singapore (`ap-southeast-1` / `asia-southeast1`) | Notes |
| --- | --- | --- | --- |
| Google Cloud Run | **Yes** (`asia-south1`, **Tier 1** pricing) | **Yes** (`asia-southeast1`, Tier 2 pricing) | `https://cloud.google.com/run/docs/locations` |
| Supabase PostgreSQL | **Yes** (`ap-south-1`) | **Yes** (`ap-southeast-1`) | `https://supabase.com/docs/guides/platform/regions` |
| AWS RDS PostgreSQL | **Yes** (`ap-south-1`) | **Yes** (`ap-southeast-1`) | `https://aws.amazon.com/rds/postgresql/pricing/` |
| Neon PostgreSQL *(Not selected)* | No | Yes (`aws-ap-southeast-1`) | **Not used — founder selected Supabase; do not introduce Neon** |

### 2.2 Co-located Mumbai benefits (`Cloud Run asia-south1` + `Supabase ap-south-1`)

- **Lowest user-to-API + app-to-DB latency:** Varanasi users reach Mumbai (`asia-south1`) in ~20–35 ms, and Cloud Run Mumbai reaches Supabase Mumbai (`ap-south-1`) in **~2–10 ms**, avoiding cross-region WAN RTT on multi-query transactions.
- **Lower Cloud Run tier:** `asia-south1` (Mumbai) is **Tier 1** Cloud Run pricing (cheaper than Singapore Tier 2).
- **India-resident database:** Customer, order, B2B and identity records reside in Mumbai (`ap-south-1`).
- **Single data/auth platform:** Consolidates PostgreSQL, Supavisor connection pooling, Supabase Studio, and Supabase Auth into one Supabase Pro ($25/mo) organization.

### 2.3 Topology comparison

| Criterion | **Cloud Run Mumbai + Supabase Mumbai** *(Accepted w/ conditions)* | Cloud Run Mumbai + AWS RDS Mumbai | Cloud Run SG + Neon SG *(Superseded)* |
| --- | --- | --- | --- |
| App-to-DB latency | **~2–10 ms (co-located Mumbai)** | ~2–10 ms (co-located Mumbai) | ~1–5 ms (Singapore, higher user RTT from India) |
| Connection pooling | **Supavisor built-in (`:6543?pgbouncer=true`)** | Needs **RDS Proxy (~$22–$27/mo)** | Neon PgBouncer built-in |
| Backups & PITR | **Daily backups (7d) included on Pro (~24h RPO accepted)**; PITR not enabled at launch *(future upgrade ~$100/mo + Small compute +$5/mo net)* | Automated + 35d PITR included | 7d PITR ($0.20/GB-mo) |
| Auth & Studio included | **Yes (Supabase Auth 100k MAU + Studio inspection)** | No (separate IdP & DB GUI needed) | No (separate IdP needed) |
| Cloud Run tier | **Tier 1 (`asia-south1`, `>= 1 vCPU` always-allocated)** | Tier 1 (`asia-south1`) | Tier 2 (`asia-southeast1`) |
| Monthly DB + Auth baseline *(planning estimate)* | **$25/mo Pro** (Staging Micro +$10/mo if always-on) | ~$18/mo DB + ~$22–$27/mo Proxy + separate IdP | Neon usage + $35/mo Auth0 |

## 3. Supabase Free vs Pro operational limits (critical)

| Feature | Supabase Free ($0) | Supabase Pro ($25/mo) | Production suitability |
| --- | --- | --- | --- |
| Project pausing | **Auto-pauses after 7 days low activity** | **Never pauses** | Free **unsuitable** for production |
| Automated backups | **None (manual `pg_dump` only)** | **Daily backups (7-day retention)** | Pro **minimum** for production *(accepted initial launch strategy)* |
| Database / Egress / MAUs | 500 MB / 5 GB / 50k MAUs | 8 GB / 250 GB / 100k MAUs + $10 compute credit | Pro required for launch |
| PITR (sub-daily) | Not available | Future upgrade option: **~$100/mo (7d)** + Small compute `+$5/mo` net | **Not enabled at initial launch** (not an approved launch expense) |

## 4. Prisma pooling & IPv4/IPv6 network notes

- **Runtime (`DATABASE_URL`):** Supavisor Transaction Mode (`aws-0-ap-south-1.pooler.supabase.com:6543?pgbouncer=true`) — natively **IPv4-compatible**.
- **Migrations (`DIRECT_URL`):** Prisma Migrate (`port 5432`) is the exclusive schema migration mechanism (Supabase Studio is for operational inspection only). Note that Supabase direct Postgres (`db.<ref>.supabase.co:5432`) is **IPv6-only by default** unless enabling the `$4/mo` Supabase IPv4 add-on — alternatively, validate **Supavisor Shared Pooler Session Mode (`aws-0-ap-south-1.pooler.supabase.com:5432`)**, which is natively IPv4-compatible at `$0` extra cost while preserving session state for `prisma migrate deploy`.

## 5. Frontend hosting, `api.bakinfy.com` ingress & environments

- **Vercel (`bom1` pinned; Hobby dev/non-commercial only → Pro `$20/mo` commercial launch):** Four independent Next.js 16 projects (`www`, `shop`, `admin`, `locations`), pinning Vercel Functions to **`bom1` (Mumbai)** where supported (avoiding Vercel's default `iad1` US East region). Hobby must never serve production e-commerce, checkout, payments, or commercial promotions.
- **API ingress (`api.bakinfy.com` via Cloudflare Worker / Edge Proxy):** Native Cloud Run custom domain mappings do **not** support `asia-south1`. `api.bakinfy.com` is routed via a **Cloudflare Worker / Edge Proxy** to Cloud Run Mumbai (`asia-south1`). The Worker **must authenticate requests to the Cloud Run origin** and **prevent direct-origin bypass via the public `*.run.app` URL**; validate TLS, CORS, host allow-list, and Razorpay `rawBody` webhook signatures end-to-end.
- **Environments:** Local (`localhost`), Preview (Vercel preview URLs, `noindex`), Staging (separate staging Supabase project + Cloud Run staging `min-instances = 0`), Production (four canonical hosts + `api.bakinfy.com`, Cloud Run `min-instances >= 1` + `>= 1 vCPU` always-allocated CPU).

## 6. Mandatory pre-implementation validation gates (ALL OPEN)

1. Prisma runtime connection pooling (`Supavisor :6543?pgbouncer=true`) stability under HTTP + `ADR-005` job load.
2. Prisma Migrate (`DIRECT_URL :5432`) connectivity via Shared Pooler Session Mode (IPv4) vs direct IPv6 / `$4/mo` IPv4 add-on from CI.
3. Backup restoration drill in staging before commercial launch (validating Supabase Pro daily 7-day backups with accepted ~24h potential RPO; PITR remains future-only).
4. Cloud Run `asia-south1` `1 vCPU` `min-instances >= 1` always-allocated CPU + `10s` `SIGTERM` graceful job drain (`ADR-005`).
5. Cloudflare Worker / Edge Proxy validation for `api.bakinfy.com`: origin authentication header, rejection of direct `*.run.app` bypass, TLS, strict Host allow-list, CORS, and Razorpay `rawBody` webhook HMAC verification.
6. Vercel `bom1` function region latency pinning, `noindex` preview isolation, and `__Host-` cookie separation.

**Implementation authorization is NOT GRANTED until required gates pass and explicit founder authorization is recorded.**
