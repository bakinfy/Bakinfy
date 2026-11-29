# 39 — Infrastructure and Deployment Design

> Status: Phase 03 technical design (aligned 2026-11-25 with **`ADR-006` [Proposed — Supabase Auth selected for review]**, **`ADR-007` [Accepted]**, and **`ADR-008` [Accepted with conditions]**). `ADR-001`–`005`, `007`–`009` are Accepted subject to recorded conditions, spikes, deferred private R2 uploads, and open technical validation gates; **`ADR-006` remains `Proposed`** pending formal founder approval, and DNS provider records/CI/observability setup remain open. **Implementation authorization is NOT GRANTED** — no Cloudflare Worker, cloud resource, bucket, DNS record or deployment has been created.

## 1. Option evaluation

| Component | Option A | Option B | Recommendation |
| --- | --- | --- | --- |
| Four Next.js frontends | **Vercel** per app (`bom1` Mumbai pinned; `Hobby` dev/non-commercial testing only; `Pro` mandatory before commercial production — `ADR-008` Accepted w/ conditions) | Netlify/Cloudflare Pages/self-hosted Node | **Vercel** (**Accepted w/ conditions**, `ADR-008`): Hobby dev → Pro launch; `bom1` region pinning |
| Backend/API | **Google Cloud Run Mumbai (`asia-south1`)**, `min-instances >= 1`, **`>= 1 vCPU`**, always-allocated CPU (`ADR-005` & `ADR-008` Accepted w/ conditions; Staging `min-instances = 0`) | Serverless functions | Long-lived managed container in Mumbai (`asia-south1`); serverless rejected for continuous outbox unless `ADR-005` changes |
| API ingress (`api.bakinfy.com`) | **Cloudflare Worker / Edge Proxy** (`ADR-008` Accepted w/ conditions; origin auth + block direct `*.run.app` bypass) | GCP External ALB + Serverless NEG (`~$18+/mo`) | **Cloudflare Worker / Edge Proxy** chosen (`asia-south1` lacks native Cloud Run domain mappings); validate TLS/CORS/Host/`rawBody` webhook HMAC |
| PostgreSQL | **Supabase PostgreSQL Mumbai (`ap-south-1`)** Pro (daily 7d backups; PITR NOT enabled at launch) with Supavisor `:6543` + migration `:5432` (**Prisma Migrate exclusive**; **Supabase Studio** inspection only; no Neon) | AWS RDS Mumbai + RDS Proxy; Self-managed | **Supabase Pro** Mumbai (`ap-south-1`) (**Accepted w/ conditions**, `ADR-008`); restore drill mandatory before commercial launch |
| Media | **Cloudflare R2** (`bakinfy-public` via `cdn.bakinfy.com`; `bakinfy-private` reserved/deferred — `ADR-007` **Accepted** 2026-11-25) | AWS S3 + CloudFront / Cloudinary *(not selected/deferred)* | Cloudflare R2 **Accepted** (`ADR-007`); private uploads disabled at launch; see `docs/38` & `docs/52` |
| Observability | Hosted log/error/APM service (Sentry Team baseline, `docs/56`) | Self-hosted stack | Hosted service for launch; account validation pending |
| CI/CD | GitHub Actions (`docs/55`) or platform-native | Self-hosted runner | GitHub Actions recommended (`docs/55`); per-unit gates mandatory |

Do not assume every component uses the same provider. The founder must approve material provider choices.

## 2. Deployment topology

```mermaid
flowchart TB
  Internet[Users] --> DNS[DNS / TLS]
  DNS --> WWW[Corporate app<br/>www.bakinfy.com]
  DNS --> Shop[Commerce app<br/>shop.bakinfy.com]
  DNS --> AdminApp[Admin app<br/>admin.bakinfy.com]
  DNS --> Loc[Locations app<br/>locations.bakinfy.com]
  DNS --> Apex[apex redirect to www]
  WWW --> API[Backend API service]
  Shop --> API
  AdminApp --> API
  Loc --> API
  API --> PG[(Managed PostgreSQL)]
  API --> Store[(Object storage)]
  API --> Jobs[In-process jobs]
  Jobs --> PG
  API --> Provider[Razorpay]
  API --> Notify[Notification provider]
```

The four frontends are independent deployments. A failed Admin deploy cannot take Commerce offline; a Corporate release cannot change order state.

## 3. Domain and DNS model

| Host | Record principle | Purpose |
| --- | --- | --- |
| `www.bakinfy.com` | Application host / CNAME or A to frontend provider | Corporate |
| `bakinfy.com` | Redirect rule to `https://www.bakinfy.com` | Apex redirect |
| `shop.bakinfy.com` | CNAME/A to Commerce deployment | Commerce |
| `admin.bakinfy.com` | CNAME/A to Admin deployment | Admin |
| `locations.bakinfy.com` | CNAME/A to Locations deployment | Locations |
| API ingress | **`api.bakinfy.com`** (Cloudflare Worker / Edge Proxy → Cloud Run `asia-south1`; origin auth + block direct `*.run.app` bypass — `ADR-007` & `ADR-008` Accepted w/ conditions) | Backend/webhooks (no browsing surface) |
| Media CDN | **`cdn.bakinfy.com`** (founder-approved infra-only hostname via `ADR-007`, 2026-11-25) | Public R2 assets only |

TLS certificates for all hosts; HSTS after confirmation. Admin receives strict CSP, no framing and no public canonical links. Preview hosts are `noindex` and use synthetic data.

No additional application subdomains are approved (`cdn.bakinfy.com` and `api.bakinfy.com` are approved infrastructure-only hostnames). `franchise` and `partners` are future-only.

## 4. Environments

| Environment | Purpose | Data | Payment |
| --- | --- | --- | --- |
| Local | Developer machine | Local/isolated DB, synthetic data | Razorpay test mode only if configured |
| Preview | Per-PR review per app | Synthetic data; separate hosts | Test mode; no production credentials |
| Staging | Cross-app integration | Separate DB/storage; synthetic data | Sandbox end-to-end |
| Production | Live BAKINFY | Production DB/storage; backups | Live Razorpay only after approval |

## 5. Build and release boundaries

- Each app has its own `build`, `lint`, `typecheck` and `test` scripts.
- Contract package builds before consumers.
- Backend builds and migrates separately with expand–contract database changes.
- Frontend deploys pin the backend contract version compatible with their release.
- Independent rollback per app; backend rollback must not require database downgrade where writes occurred.
- Release order: backend → Admin → Commerce → Corporate → Locations → cross-app smoke tests.

## 6. Secrets and environment configuration

- Secrets are per unit and per environment.
- Backend-only (`services/api`): database pooled (`DATABASE_URL`, `:6543`) and direct (`DIRECT_URL`, `:5432`) URLs, Razorpay secrets, `SUPABASE_URL`, `SUPABASE_JWKS_URL`, `SUPABASE_SERVICE_ROLE_KEY`, R2 storage keys, SMTP/SMS notification keys.
- App server-only: backend API base URL, server-side Supabase Auth BFF configuration (`SUPABASE_URL`, anon/publishable key) for Commerce and Admin only (never `SUPABASE_SERVICE_ROLE_KEY`), canonical host.
- Public: non-sensitive site URL/analytics IDs only via `NEXT_PUBLIC_*`.
- No blanket secret shared across all apps.
- Rotation procedure in `docs/40`.

## 7. Preview security

- `noindex`, no sitemap inclusion, no production canonical.
- No production database, storage bucket, payment key or identity tenant.
- Access restricted to authorised reviewers.
- Webhook URLs point to sandbox/staging endpoints only.
- Data resets between preview runs where practical.

## 8. Failure isolation

| Failure | Required behaviour |
| --- | --- |
| Corporate deploy fails | Other apps unaffected; previous Corporate build retained |
| Commerce deploy fails | Admin/backend still healthy; previous Commerce retained |
| Admin deploy fails | Public traffic unaffected |
| Locations deploy fails | No effect on commerce checkout |
| Backend deploy fails | Apps show retryable error; no false success |
| Database failover | Backend reconnects via pool; healthcheck degrades; no data invented |

## 9. Deployment gate

- Domain approval recorded.
- TLS and host-header validation verified.
- Four app builds independent.
- Backend health and migration verified.
- Contract version compatible across deployed apps.
- Smoke tests per app and cross-app links pass.
- Rollback artefact retained for each unit.

## 10. Related documents

- `docs/12`, `docs/25`, `docs/28`, `docs/40`, `docs/53`
- `ADR-006` (**Proposed** — formal founder approval outstanding), `ADR-007` (**Accepted** 2026-11-25), `ADR-008` (**Accepted w/ conditions** 2026-11-25)
