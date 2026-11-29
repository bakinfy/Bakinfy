# 40 — Environment and Configuration Management

> Status: Phase 03 technical design (aligned 2026-11-25 with `ADR-006` **[Proposed — Supabase Auth selected for review]**, `ADR-007` **[Accepted]**, and `ADR-008` **[Accepted w/ conditions]**). **Implementation authorization is NOT GRANTED**; no `.env` file with real values exists or should be created during this phase.

## 1. Environment ownership

| Unit | Owns | Must not receive |
| --- | --- | --- |
| Corporate app | Backend base URL, canonical host (anonymous at launch) | Database, Razorpay, storage, identity/service-role secrets |
| Commerce app | Backend base URL, canonical host, server-side Supabase Auth BFF config (`SUPABASE_URL`, anon/publishable key), public analytics ID | `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SERVICE_ROLE_KEY`, payment secrets, private storage keys |
| Admin app | Backend base URL, canonical host, server-side Supabase Auth BFF config (`SUPABASE_URL`, anon/publishable key) | `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SERVICE_ROLE_KEY`, payment secrets, customer data caches |
| Locations app | Backend base URL, canonical host, map config if approved (anonymous at launch) | Any private/order/payment capability or service-role secrets |
| Backend service | `DATABASE_URL` (Supavisor `:6543`), `DIRECT_URL` (`:5432`), `SUPABASE_URL`, `SUPABASE_JWKS_URL`, `SUPABASE_SERVICE_ROLE_KEY`, Razorpay secrets, webhook secret, R2 storage keys, SMTP/SMS notification keys, job config | Browser bundle exposure |
| CI/CD | Deploy tokens and provider credentials in protected secrets | Production secrets in logs or PR previews |

## 2. Public vs private variables

- `NEXT_PUBLIC_*` is for non-sensitive values only and is embedded in browser bundles.
- Anything capable of authorising an API call, signing a token, reading a private bucket or calling a provider is server-only.
- `DATABASE_URL`, `DIRECT_URL`, key secrets, webhook secrets, signing keys and storage secrets must never be prefixed `NEXT_PUBLIC_*`.
- Configuration is validated at process start with a schema; missing/invalid values fail fast.

## 3. Proposed `.env.example` structures

### 3.1 Root / shared example (placeholders only)

```dotenv
# Canonical hosts
NEXT_PUBLIC_CORPORATE_URL=https://www.bakinfy.com
NEXT_PUBLIC_COMMERCE_URL=https://shop.bakinfy.com
NEXT_PUBLIC_ADMIN_URL=https://admin.bakinfy.com
NEXT_PUBLIC_LOCATIONS_URL=https://locations.bakinfy.com

# Backend base URL (server-side use)
BACKEND_API_URL=http://localhost:4000/v1
```

### 3.2 Backend example (placeholders only)

```dotenv
# Database (Supabase PostgreSQL via Supavisor transaction pooler for runtime, port 5432 session/direct for Prisma Migrate — ADR-008 Accepted w/ conditions)
DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
# Edge Proxy Origin Authentication (Cloudflare Worker -> Cloud Run api.bakinfy.com; blocks direct *.run.app bypass)
EDGE_ORIGIN_AUTH_SECRET=

# Identity (Supabase Auth — ADR-006 Proposed / selected for review; NestJS verifies JWTs via JWKS and enforces DB roles + aal2)
SUPABASE_URL=https://[project-ref].supabase.co
SUPABASE_JWKS_URL=https://[project-ref].supabase.co/auth/v1/.well-known/jwks.json
SUPABASE_SERVICE_ROLE_KEY=
# Server-to-server BFF origin assertion secrets (REVIEW-03 clarification; distinct from BFF session sealing secrets)
BFF_COMMERCE_SECRET=
BFF_ADMIN_SECRET=
AUTH_COMMERCE_SESSION_SECRET=
AUTH_ADMIN_SESSION_SECRET=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Storage (Cloudflare R2 — ADR-007 Accepted 2026-11-25; bakinfy-private uploads deferred/disabled at launch)
STORAGE_PROVIDER=r2
STORAGE_PUBLIC_BUCKET=
STORAGE_PRIVATE_BUCKET=
STORAGE_CDN_BASE_URL=

# Notifications (Custom Email SMTP + India SMS / Send SMS Hook)
NOTIFICATION_PROVIDER=
NOTIFICATION_API_KEY=

# Jobs (ADR-005 Accepted)
JOB_RUNNER_ENABLED=true
JOB_CONCURRENCY=2
JOB_POLL_INTERVAL_MS=5000
```

### 3.3 App example (placeholders only — Commerce / Admin BFF)

```dotenv
BACKEND_API_URL=http://localhost:4000/v1
SUPABASE_URL=https://[project-ref].supabase.co
SUPABASE_PUBLISHABLE_KEY=
AUTH_CALLBACK_URL=https://shop.bakinfy.com/api/auth/callback
APP_CANONICAL_HOST=https://shop.bakinfy.com
AUTH_COMMERCE_SESSION_SECRET=
BFF_COMMERCE_SECRET=
NEXT_PUBLIC_ANALYTICS_ID=
```

Commerce (`shop.bakinfy.com`) and Admin (`admin.bakinfy.com`) each run server-side auth BFF handlers with distinct callback URLs, distinct host-only `__Host-` session cookies (`__Host-bakinfy_commerce` vs `__Host-bakinfy_admin`), and independent session sealing secrets. Neither frontend ever receives `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, or `DIRECT_URL`.

## 4. Secret storage

- Local: gitignored `.env.local` for developers; never committed.
- Preview/staging/production: provider secret manager or encrypted CI secrets.
- Separate credentials per environment; no shared production secret across apps.
- Access to production secrets limited to named maintainers/operators.
- Secrets are masked in logs and CI output.

## 5. Rotation

| Secret | Rotation trigger | Procedure |
| --- | --- | --- |
| Database password | Scheduled/compromise | Create new credential in Supabase/secrets manager, update runtime/migration secrets, restart backend, revoke old |
| Razorpay key/webhook secret | Compromise/provider requirement | Update provider config + backend secret; verify sandbox then production |
| Supabase JWT signing keys | Scheduled/compromise | Rotate asymmetric keys in Supabase Auth (JWKS publishes new key with transition overlap), verify NestJS JWKS cache refresh |
| Supabase service-role / session secret | Compromise | Rotate key/secret in Supabase/secret manager, redeploy `services/api` / BFF, revoke old |
| Storage key (R2) | Compromise | Issue scoped replacement, update backend, revoke old |
| Google OAuth / SMTP / SMS hook credentials | Compromise | Rotate at provider + Supabase Auth config, re-verify auth flows |

Rotation windows and grace periods are TBD. No rotation may be claimed complete until dependent services are verified.

## 6. Configuration validation

At startup:

- Required variables present and non-empty.
- URLs parse and use HTTPS in production.
- Enum values in allow-list (`channel`, `provider`, `audience`).
- Numeric values within bounds.
- No production secret used in preview.
- Auth callback URL registered in Supabase Auth and matched to the app's canonical host.
- `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, and `DIRECT_URL` absent from frontend build and runtime environments.
- Webhook secret length meets provider guidance (Razorpay recommends a strong secret; exact length policy TBD).

## 7. Prohibited patterns

- Secrets in source, prompts, docs, analytics or logs.
- Shared database credential across apps.
- Production secret in preview deployment.
- Client-side service-role/admin key.
- Token in URL query string.
- Unvalidated config silently defaulting to insecure values.

## 8. Related documents

- `docs/12`, `docs/39`, `docs/09`, `docs/50`, `docs/53`
- `ADR-006` (**Proposed** — formal founder approval outstanding), `ADR-007` (**Accepted** 2026-11-25), `ADR-008` (**Accepted w/ conditions** 2026-11-25)
