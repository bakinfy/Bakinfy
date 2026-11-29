# ADR-008 — Hosting and Deployment

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 (conditions & pre-implementation validations apply) |
| Date | 2026-11-20 (revised 2026-11-25; accepted with conditions 2026-11-25) |
| Decision owner | Founder / engineering |
| Approver | Founder |
| Related documents | `docs/39`, `docs/53`, `docs/57`, `docs/59`, `ADR-004`, `ADR-005`, `ADR-006`, `ADR-007` |
| Supersedes | None |
| Superseded by | None |

## Context

Four independent Next.js 16 applications (`www.bakinfy.com`, `shop.bakinfy.com`, `admin.bakinfy.com`, `locations.bakinfy.com`), one modular-monolith NestJS + Fastify backend (`services/api`), one central PostgreSQL database, background jobs and R2 storage need coherent hosting and regional alignment.

On **2026-11-25**, the founder **approved `ADR-008` with conditions**: adopting **Vercel** (Hobby dev/non-commercial testing only; Pro mandatory before commercial launch; Functions pinned to `bom1` where supported), **Google Cloud Run (`asia-south1` Mumbai)**, **Supabase PostgreSQL Pro (`ap-south-1` Mumbai)** + **Supabase Studio** (no Neon; Prisma Migrate exclusive for DDL; **daily 7-day backups** with ~24h potential RPO accepted at launch, **PITR not enabled**), **Cloudflare R2** (`ADR-007`), and **Cloudflare Worker / Edge Proxy** for **`api.bakinfy.com`** ingress. **Implementation authorization is NOT GRANTED**; all 6 mandatory technical validation gates remain open.

## Decision (Accepted 2026-11-25 — with conditions)

- **Four Next.js 16 frontends on Vercel (Founder Vercel Hosting Decision — 2026-11-25):**
  - **Vercel Hobby (Free):** Permitted **strictly for personal development, prototypes, and non-commercial testing only**. Must **not** be used for BAKINFY's commercial bakery operations, including production e-commerce, customer checkout, payments, or commercial promotions.
  - **Vercel Pro (`$20/mo` per deploying seat + `$20` credit):** **Mandatory before BAKINFY enters commercial production or serves commercial workloads on Vercel**; upgrade to Pro when the founder is financially ready for commercial launch.
  - **Region pinning:** Pin Vercel Functions explicitly to **`bom1` (Mumbai)** where supported so Next.js SSR/BFF handlers stay co-located with Mumbai backend infrastructure rather than defaulting to `iad1` (US East).
  - Deploy the four applications as four independent Vercel projects (`www.bakinfy.com`, `shop.bakinfy.com`, `admin.bakinfy.com`, `locations.bakinfy.com`) preserving all `ADR-001` boundaries.
- **API ingress & Media hostnames:**
  - **`api.bakinfy.com` via Cloudflare Worker / Edge Proxy (Founder-approved 2026-11-25):** Because native Cloud Run custom domain mappings do **not** support `asia-south1` (Mumbai), route `api.bakinfy.com` through a **Cloudflare Worker / Edge Proxy** (`~$0–$5/mo` planning estimate) rather than a GCP External Application Load Balancer (`~$18+/mo`). The Worker must authenticate requests to Cloud Run and prevent direct-origin `*.run.app` bypass.
  - **`cdn.bakinfy.com` via Cloudflare R2 (`ADR-007` Accepted 2026-11-25):** `bakinfy-public` via `cdn.bakinfy.com` active public scope; `bakinfy-private` reserved/deferred. Both `cdn.bakinfy.com` and `api.bakinfy.com` are infrastructure-only hostname exceptions to `ADR-001` (they do not create additional applications).

**Co-located Mumbai Backend + Database Topology:**
- **Backend:** **Google Cloud Run in Mumbai (`asia-south1`)**, Tier 1 pricing; production requires **`min-instances >= 1`**, **at least `1 vCPU`**, and **always-allocated CPU (instance-based billing)** consistent with accepted `ADR-005` (`SIGTERM` `< 8s` drain inside `10s` window; planning estimate **`~$44–$45/mo`** after free tier for `1 vCPU / 512 MiB`). Staging may use `min-instances = 0` request-based billing.
- **Database & Backup Strategy:** **One central Supabase PostgreSQL instance in Mumbai (`ap-south-1`)**, **Supabase Pro (`$25/mo`)** for production (never auto-pauses; 8 GB DB, $10 compute credit, 100k MAUs), accessed via **Prisma ORM** (`ADR-004`, accepted) with **Supavisor pooled runtime URL (`DATABASE_URL`, port `6543`, `?pgbouncer=true`)** and **Prisma Migrate migration URL (`DIRECT_URL`, port `5432`)**.
  - **Initial launch backup strategy (Founder-approved 2026-11-25):** Use **Supabase Pro daily backups with 7-day retention** (~24-hour potential RPO accepted by founder for initial commercial launch) + pre-launch restoration drill.
  - **PITR:** **Not enabled** for initial commercial launch; remains a future upgrade option (~`$100/mo` 7d PITR + mandatory Small compute `+$5/mo` net), **not** an approved launch expense.
- **Database administration & Schema governance:** **Supabase Studio** is approved strictly for operational inspection; **Prisma Migrate is the exclusive schema migration mechanism** (no ad-hoc production DDL in Studio).
- **No second database:** Neon is removed from the stack; do **not** introduce Neon as a second database provider.

## Alternatives

| Option | Backend region | Database & region | Notes |
| --- | --- | --- | --- |
| **Vercel (`bom1`) + Cloud Run Mumbai (`asia-south1`) via Cloudflare Worker + Supabase Pro Mumbai (`ap-south-1`)** *(Accepted 2026-11-25 with conditions)* | Cloud Run Mumbai (`asia-south1`, Tier 1, `>= 1 vCPU`, `min-instances >= 1`) | Supabase Pro Mumbai (`ap-south-1`, `$25/mo`, daily 7d backups; no PITR at launch) | Co-located India (~2–10 ms DB RTT); lowest user RTT from Varanasi; Cloudflare Worker solves `asia-south1` domain mapping without `$18+/mo` GCP ALB; consolidates DB + Auth + Studio |
| GCP External Application Load Balancer + Serverless NEG (`api.bakinfy.com`) | Cloud Run Mumbai (`asia-south1`) | Supabase Pro Mumbai (`ap-south-1`) | Alternative `api.bakinfy.com` ingress (`~$18+/mo` base forwarding rule + data); deferred in favour of Cloudflare Worker / Edge Proxy |
| AWS RDS Mumbai (`ap-south-1`) + Cloud Run Mumbai (`asia-south1`) | Cloud Run Mumbai | AWS RDS `db.t4g.micro` + RDS Proxy (`~$40–$45/mo`) | Alternative Mumbai option with 35d PITR included, but higher VPC/Proxy ops and no bundled Auth |
| Co-located Singapore (Neon + Cloud Run `asia-southeast1`) | Cloud Run Singapore (Tier 2) | Neon Launch Singapore (`aws-ap-southeast-1`) | **Rejected / superseded** (do not introduce Neon as a second database provider) |

## Consequences

- **Implementation authorization NOT GRANTED:** Recording this conditional acceptance does **not** authorize creating Cloudflare Workers, DNS records, Cloud Run services, Vercel projects, Supabase projects, GitHub repo connections, subscriptions, or deploying applications.
- Co-locating Vercel (`bom1`), Cloud Run (`asia-south1`), and Supabase (`ap-south-1`) in Mumbai eliminates cross-region WAN latency for both Indian users and backend↔database queries, and keeps Cloud Run on lower **Tier 1** regional pricing.
- Upgrading from Vercel Hobby to **Vercel Pro** (`$20/mo`) is a mandatory pre-commercial-launch release gate; Hobby must never serve commercial e-commerce, checkout, payments, or commercial promotions.
- Production Cloud Run's `>= 1 vCPU` + always-allocated CPU rule (`ADR-005`) brings the planning compute estimate to **`~$44–$45/mo`** (`docs/59` updated from earlier `~$18–$26/mo` illustrative figure).
- Using Supabase Pro daily backups accepts up to **~24-hour potential RPO** initially while keeping DB+Auth baseline at `$25/mo` (adding PITR later requires `~$100/mo` + Small compute upgrade `+$5/mo` net).
- Prisma direct migrations (`DIRECT_URL` on `db.<ref>.supabase.co:5432`) use IPv6 by default on Supabase, requiring validation of Supavisor Session Mode (`pooler.supabase.com:5432` over IPv4 at `$0`), IPv6 CI runners, or Supabase's `$4/mo` IPv4 add-on before T3.

## Security implications

Host-header validation, HTTPS/HSTS, strict CORS allow-list (four canonical origins + approved previews), Cloudflare Worker origin authentication + prevention of direct `*.run.app` bypass, Razorpay `rawBody` signature preservation through the edge proxy, preview `noindex`/isolation, default-deny PostgREST RLS, secret separation (`SUPABASE_SERVICE_ROLE_KEY` never exposed to browsers), and strict Admin security headers.

## Mandatory conditions & pre-implementation validation gates (6 conditions + 6 tests)

Approved on **2026-11-25** subject to all **6 architectural conditions** (documentation-only; **implementation authorization NOT GRANTED**):

1. **Vercel Tier & `bom1` Region Pinning:** Keep Vercel Hobby strictly for personal dev, prototypes, and non-commercial testing; mandate **Vercel Pro** before commercial production/checkout/payments/promotions; pin Vercel Functions to **`bom1` (Mumbai)** where supported; keep Previews `noindex` with synthetic/non-prod data only.
2. **Supabase Pro DB, Prisma Migrate Governance & Daily Backup RPO:** One central Supabase Pro (`ap-south-1` Mumbai) DB (**no Neon**); **Supabase Studio** for operational inspection only and **Prisma Migrate** as the exclusive schema migration mechanism; default-deny PostgREST RLS. Launch with **Supabase Pro daily backups (7-day retention)** (~24-hour potential RPO accepted by founder for initial launch); **PITR is not enabled** and remains a future upgrade option only, not an approved launch expense; complete a **backup restoration drill before commercial launch**.
3. **Cloud Run Production Runtime & Planning Cost Baseline:** Production Cloud Run (`asia-south1`) requires **`min-instances >= 1`**, **at least `1 vCPU`**, and **always-allocated CPU** consistent with `ADR-005` (draining within Cloud Run's 10s `SIGTERM` window; Staging may use `min-instances = 0`). Preserve corrected planning estimates (**`~$44–$45/mo`** Cloud Run `1 vCPU / 512 MiB` + **`~$0–$5/mo`** Cloudflare Worker ingress; `~$115–$120/mo` overall commercial baseline, clearly labelled as planning estimates, not quotes).
4. **Cloudflare Worker Origin Auth & Anti-Bypass:** Route `api.bakinfy.com` through a **Cloudflare Worker / Edge Proxy** (`asia-south1` lacks native Cloud Run custom domain mappings). The **Cloudflare Worker must authenticate requests to the Cloud Run origin** (signed/secret origin auth header verified in `services/api`), **prevent direct-origin bypass through the public `*.run.app` URL**, and preserve client IP, `requestId`, and raw request bodies.
5. **TLS, CORS, Host Allow-List & Webhook Verification:** Enforce apex `bakinfy.com` → `www.bakinfy.com` redirect, HTTPS/HSTS, exact 4-origin CORS, strict Host-header allow-list, and end-to-end **Razorpay `rawBody` webhook signature validation** through Cloudflare Worker → Cloud Run.
6. **Supavisor / Prisma Validation & Strict No-Implementation Gate:** Validate Supavisor runtime pooling (`:6543?pgbouncer=true`) and Prisma `DIRECT_URL` migration connectivity (`:5432`), pass all **6 validation tests** below before dependent T3/launch deployment, and do **not** provision any cloud/DNS/CI resource until implementation authorization is explicitly granted.

**Six Mandatory Technical Validation Tests (ALL REMAIN OPEN — DO NOT MARK COMPLETE):**
1. **Supavisor runtime pooling (`:6543?pgbouncer=true`):** Validate Prisma runtime connection stability alongside `ADR-005` in-process outbox polling without prepared-statement or pool-exhaustion errors.
2. **Prisma migration connectivity (`DIRECT_URL` `:5432`):** Validate `prisma migrate deploy` over IPv4 Shared Pooler Session Mode (`*.pooler.supabase.com:5432`) vs IPv6 direct `:5432` / `$4/mo` IPv4 add-on fallback from CI.
3. **Backup restoration drill (before commercial launch):** Restore a Supabase Pro daily backup into an isolated staging project and verify FKs, constraints, and critical order/payment queries (validating the accepted ~24h RPO daily-backup strategy).
4. **Cloud Run `asia-south1` runtime & `SIGTERM` drain:** Validate `1 vCPU` `min-instances >= 1` always-allocated CPU, memory footprint, and `< 8s` graceful handler drain inside the `10s` `SIGTERM` window (`ADR-005`).
5. **`api.bakinfy.com` Cloudflare Worker & origin lockdown:** Validate TLS, Worker-to-Cloud-Run origin authentication, rejection of direct `*.run.app` bypass requests, CORS, Host-header allow-list, and Razorpay `rawBody` webhook HMAC verification (alongside `cdn.bakinfy.com` TLS per `ADR-007`).
6. **Vercel `bom1` & boundary smoke:** Confirm `bom1` function region latency to `api.bakinfy.com`, `noindex` on previews, and strict `__Host-` cookie separation.

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Pending | Founder selected Supabase PostgreSQL (with Cloud Run Mumbai `asia-south1` and Supabase Studio; no Neon) for review; ADR-008 remains Proposed pending validation |
| 2026-11-25 | Founder | Pending | Founder selected Vercel Hobby (personal dev, prototypes & non-commercial testing only) with mandatory upgrade to Vercel Pro before commercial production/checkout/payments/promotions |
| 2026-11-25 | Founder | Accepted | Conditional approval: Vercel (`bom1`, Hobby dev / Pro commercial) + Cloud Run `asia-south1` (`>= 1 vCPU`, `min-instances >= 1`, always-allocated CPU) + Supabase Pro `ap-south-1` (no Neon; Studio read/ops only; Prisma Migrate exclusive; daily 7d backups accepted with ~24h RPO; PITR NOT enabled) + Cloudflare Worker / Edge Proxy for `api.bakinfy.com` (origin auth + block `*.run.app` direct bypass) + R2 (`ADR-007`). Subject to 6 architectural conditions & 6 open pre-implementation validation gates; implementation authorization NOT GRANTED |
