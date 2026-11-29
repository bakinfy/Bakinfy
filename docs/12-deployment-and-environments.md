# 12 — Deployment & Environments

> Current status: foundation only. No deployment, DNS, database migration, auth, payment integration or CI is part of the documentation phase. Founder-approved UDE boundaries are in `docs/24`–`docs/28`; Phase 03 technical deployment design is in `docs/39` and `docs/40`.

## 1. Current repository checks

| Check | Command | Notes |
| --- | --- | --- |
| Install | `npm ci` | Use the current root lockfile; Node.js ≥ 20.9. After monorepo approval this becomes workspace-specific commands. |
| Dev | `npm run dev` | Turbopack; Next may point to `.next/dev/lock` if already running. |
| Lint | `npm run lint` | ESLint 9 flat config; `next lint` no longer exists. |
| Typecheck | `npx tsc --noEmit` | Requires generated `.next/types/` and `next-env.d.ts`; run dev/build first. |
| Build | `npm run build` | Includes type-checking and Cache Components prerender validation; does not run ESLint. |
| Prerender debug | `npx next build --debug-prerender` | Readable stacks; never deploy that build. |

There is no `npm test`, coverage, formatter or CI workflow configured. Do not claim tests or CI exist. These commands verify the current root foundation only; they do not prove the four-app target is deployed.

## 2. Environment model

| Environment | Purpose | Data/payment |
| --- | --- | --- |
| Local | Developer machine | Isolated development DB, synthetic data, Razorpay test mode only if configured. |
| Preview | Review every change per application | Separate preview deployment/host, restricted access, synthetic data, test payment credentials, `noindex`. |
| Staging | Integration across four apps and backend | Separate staging DB/hosts, synthetic data, test payment credentials, contract and E2E checks. |
| Production | Live BAKINFY | Production DB, live Razorpay only after approval, hosting secrets, backups/monitoring, no test data. |

Each application and the backend has separate credentials per environment. Preview/staging must never use production database, storage, payment, identity or notification credentials.

## 3. Target deployment topology

Five deployable units, not five public product applications:

| Unit | Canonical host/origin | Scope | Public indexing |
| --- | --- | --- | --- |
| Corporate app | `www.bakinfy.com` | Brand, company, content, policies, B2B links | Indexable approved pages |
| Commerce app | `shop.bakinfy.com` | B2C + B2B commerce experience | Public catalogue/wholesale indexable; private noindex |
| Admin app | `admin.bakinfy.com` | Protected staff operations | Never indexable |
| Locations app | `locations.bakinfy.com` | Published outlets and approved cities | Published pages indexable |
| Backend service | `api.bakinfy.com` (Cloudflare Worker / Edge Proxy → Cloud Run `asia-south1`; `ADR-007` & `ADR-008` Accepted w/ conditions) | Modular monolith, in-process background jobs, webhooks | No browsing surface |

**No separate worker deployment is created initially.** Background jobs run inside the backend service with durable job records in PostgreSQL. A separate worker requires a later ADR showing a measured operational need.

The four application hosts above plus infrastructure-only hostnames **`cdn.bakinfy.com`** (public media) and **`api.bakinfy.com`** (API ingress via Cloudflare Worker / Edge Proxy) and hosting providers (`ADR-008` Accepted with conditions `2026-11-25`: Vercel `bom1` Hobby dev / Pro commercial launch, Cloud Run `asia-south1`, Supabase Pro `ap-south-1` with daily 7d backups) are founder-approved; **pre-implementation validation gates, DNS provider setup, and explicit implementation authorization remain open**. Apex `bakinfy.com` permanently redirects to `www.bakinfy.com`. `api.bakinfy.com` and `cdn.bakinfy.com` are infrastructure endpoints, not additional product applications. Admin must not be served on a public host, including as a rewrite, alias or shared route group.

Provider configuration details, CI vendor selection, DNS records, and pre-implementation validations remain gated until approved (`docs/13`, `docs/60`). **Implementation authorization is NOT GRANTED.**

## 4. DNS, TLS and host rules

- Four canonical hosts plus apex redirect; DNS records are created only after approval.
- HTTPS and HSTS on all hosts once the domain model is confirmed.
- Host-header validation rejects unknown hosts at the edge and in each application.
- Preview hosts are `noindex`, excluded from sitemaps and never emit a production canonical.
- Cross-app links use absolute canonical URLs, not rewrites or proxies.
- No blanket `.bakinfy.com` session cookie; host-scoped sessions require correct host/cookie configuration.
- Admin receives the strictest CSP, no framing and no public links.

## 5. Environment variable groups

Use exact provider variable names aligned with `docs/40` (`ADR-006` **[Proposed — Supabase Auth selected for review; founder approval outstanding]**; `ADR-008` **[Accepted w/ conditions 2026-11-25]**). Placeholders only in `.env.example`; `.env.local` is gitignored.

Per application (server-side runtime only unless explicitly prefixed `NEXT_PUBLIC_*`):

- `BACKEND_API_URL` (API base URL / backend contract endpoint for its environment).
- `APP_CANONICAL_HOST` and canonical public site URLs (`NEXT_PUBLIC_*` canonical hosts).
- **Commerce (`shop.bakinfy.com`) and Admin (`admin.bakinfy.com`) server-side auth BFF config only** (`ADR-006` **[Proposed]** — Supabase Auth selected for review): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, host-matched `AUTH_CALLBACK_URL`, and an independent BFF session sealing secret (`AUTH_COMMERCE_SESSION_SECRET` / `AUTH_ADMIN_SESSION_SECRET`) to mint host-only `__Host-` cookies. **Corporate (`www`) and Locations (`locations`) remain anonymous at launch and receive no auth client config.**
- Optional analytics/consent (`NEXT_PUBLIC_ANALYTICS_ID`) and map/directions configuration (Locations only, if approved).
- Per-application feature flags only if reversible and documented.

Backend service only (`services/api`, including `ADR-005` Accepted in-process jobs):

- Pooled runtime (`DATABASE_URL`, Supavisor `:6543?pgbouncer=true`) and Prisma Migrate (`DIRECT_URL`, `:5432`) PostgreSQL connection credentials (`ADR-004` & `ADR-008` Accepted w/ conditions), plus `EDGE_ORIGIN_AUTH_SECRET` verifying `api.bakinfy.com` Cloudflare Worker traffic and blocking direct `*.run.app` bypass.
- `SUPABASE_URL`, `SUPABASE_JWKS_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and BFF session verification secrets (`ADR-006` **[Proposed]**).
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
- Object storage credentials (`ADR-007` **[Accepted 2026-11-25]**, Cloudflare R2 — `bakinfy-public` via `cdn.bakinfy.com`, `bakinfy-private` reserved with private uploads deferred/disabled at launch) and signed-upload configuration.
- Notification credentials (custom email SMTP, India SMS hook / Twilio / WhatsApp).
- Audit/observability exporter credentials (`docs/56`).

Never put secrets in `NEXT_PUBLIC_*`, source control or agent prompts. Never expose `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, or `DIRECT_URL` to any frontend application or browser bundle. Separate credentials per environment; rotate compromised credentials per `docs/40`.

## 6. CI and quality gates (planned)

When CI is introduced, each affected unit must:

1. Install from the correct lockfile.
2. Lint.
3. Typecheck.
4. Run unit/integration tests when a runner exists.
5. Run OpenAPI contract lint and compatibility checks.
6. Production build for the affected application/service.
7. Dependency/secret scanning.
8. Run cross-application E2E, accessibility, responsive and performance checks in staging.
9. Deploy per unit with an audit record and rollback artefact.

No CI pipeline exists yet. P0 release gates are defined in `docs/11-quality-assurance-and-testing.md` and `docs/28`.

## 7. Database release

- One central PostgreSQL database; no per-application database.
- Review every migration and its RLS/constraints.
- Back up before risky production changes.
- Apply in a controlled window; verify schema, constraints, RLS and critical queries.
- Use forward-only production migrations with expand–contract patterns and a documented rollback/compensation plan.
- No destructive migration or data deletion without explicit approval.
- Never put real data in development; seed only synthetic demo data.
- Do not invent live SKUs, prices, MOQ values, delivery fees, policies or outlet facts in seeds.
- Backend migration must be compatible with both old and new app versions during rollout.

## 8. Deployment order and smoke tests

Recommended rollout order after approval (subject to rollback safety):

1. Backend service, including migrations and in-process job capability.
2. Admin app (operations capability).
3. Commerce app.
4. Corporate app.
5. Locations app with published outlet data.
6. Cross-application E2E and SEO verification.

Smoke tests by unit:

- **Backend:** health, contract version, database connectivity, webhook endpoint signature rejection/acceptance, background job backlog/lag, structured logs with request IDs.
- **Corporate:** homepage, about/kitchen/contact/FAQ, canonical policy pages, Shop/Wholesale/Locations links, no cart/admin state, no duplicate product copy.
- **Commerce:** shop, category, product, search, custom-cake enquiry, guest checkout, secure order access, secure quote access, B2B landing/application, approved B2B catalogue and quote detail, private-route denial.
- **Admin:** `admin.bakinfy.com/login`, root-level product/price/order/business/quote/content/delivery/location screens, permission-denied paths, audit writes, 320px navigation.
- **Locations:** home, directory, outlet detail, approved city page, published-only reads, draft/archived not-found, directions fallback, structured data.
- **Cross-app:** canonical links, per-host sitemaps/robots, `noindex` for private routes, no cross-host cookie/session leakage.

Payment-specific checks: Razorpay sandbox signatures, webhook replay/idempotency, `authorized`/`paid` separation, failed retry after success and no client-only paid assertion. Verify production configuration separately.

## 9. Rollback and recovery

- Keep the previous build for every unit; deploy/rollback applications independently.
- Prefer backward-compatible schema changes so app rollback is possible without a database downgrade.
- Document app rollback, backend rollback and schema compensation separately.
- Never blindly roll back payment/order records; use audited compensating actions.
- A failed cross-app contract check blocks the release, not just the affected page.
- Location publish/archive rollback requires cache invalidation confirmation and public link verification.
- Test backup restore before launch; backup retention and incident contacts are TBD.

## 10. Observability

- Per-application request IDs, error tracking, structured logs and dashboards.
- Backend traces across module calls and provider calls where supported.
- Metrics: request rate/latency/error rate, payment/webhook failures, checkout failures, quote conversion failures, location publish/read failures, cache invalidation lag and audit failures.
- Redact PII, capability tokens, payment payloads and secrets from logs and analytics.
- Alerting thresholds, on-call rotation and retention are TBD.

## 11. Launch checklist

- Four canonical hosts + apex redirect + TLS/HSTS confirmed.
- Brand assets, real product photos, verified copy and licensed media available.
- Contact/business details, local SEO data, outlet facts and policies approved.
- Varanasi serviceable areas, delivery/pickup rules and slots configured; no invented values.
- Approved catalogue, variants, prices, MOQ/tiers/overrides and availability; confirmed price precedence implemented and tested (active override > applicable tier > base wholesale, no stacking).
- Razorpay sandbox end-to-end tests and webhook replay/idempotency passed; live account approval and production configuration verified separately.
- Notification sender/provider configured and consent rules approved.
- Admin roles/permissions verified; audit log active; `admin.bakinfy.com/login` separate with no public admin registration and no `/admin/*` alias; host-scoped session tested.
- Admin verified at 320px; secure guest order/quote access and recipient verification tested.
- Locations publication workflow, published-only reads, city eligibility and cache propagation verified.
- Per-host sitemap/robots/canonical and private-route `noindex` verified.
- Backup/restore tested; monitoring/alerting configured.
- Analytics/consent configured with no PII.
- Customer support and refund/cancellation process approved.
- P0 acceptance/test suite and supporting checks `SC-01`–`SC-15` passed.

Until these are complete, the ecosystem must not present itself as a live commerce service.
