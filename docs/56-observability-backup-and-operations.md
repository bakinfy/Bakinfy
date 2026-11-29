# 56 — Observability, Backup and Operations

> Status: Phase 03.1 recommendation (aligned 2026-11-25 with `ADR-008` **[Accepted with conditions]**; pre-launch backup restoration drill & monitoring validation gates remain OPEN). Implementation authorization is NOT GRANTED; no monitoring/backup account or policy has been configured.

## 1. Recommended baseline

- **Error/trace monitoring:** Sentry Team as the minimum viable paid baseline; Developer free only for non-production evaluation.
- **Structured logs:** platform logs from Vercel and Cloud Run, with JSON request IDs.
- **Tracing:** Sentry spans initially; OpenTelemetry-compatible collector later if needed.
- **Uptime:** Sentry uptime monitors or independent synthetic checks for four hosts and API health.
- **Database:** Supabase Studio (operational inspection only) plus Supavisor connection/pool alerts (`ADR-008` **[Accepted w/ conditions]**; no Neon).
- **Jobs:** backend metrics for queue depth, oldest pending age, dead jobs and stale locks.
- **Payments:** webhook processing ledger, reconciliation drift alerts.
- **Backups:** managed Supabase Pro daily 7-day backups (~24h potential RPO accepted at launch; PITR not enabled per `ADR-008`) plus a mandatory pre-launch restore drill.

Evidence: Sentry pricing (accessed 2026-11-20) shows Developer free, Team $26/mo annual with 50k errors, 5GB logs/metrics, 5M spans, 1 uptime and 1 cron monitor. Source: https://sentry.io/pricing.

## 2. Minimum viable setup

| Need | Implementation |
| --- | --- |
| Request ID | Generated at edge/app, propagated to backend and jobs |
| Error tracking | Sentry SDK per app + backend |
| Logs | Structured JSON with requestId, host, route class, status, duration |
| Audit | Append-only backend audit table |
| Job monitoring | Queue depth/age/dead-job metrics in dashboard |
| Uptime | Public checks on four hosts + `/health` |
| Backup | Supabase Pro daily backups (7d retention, ~24h RPO accepted; PITR not enabled at launch per `ADR-008`); restore drill before launch |
| Incident | Named owner, severity levels, escalation path TBD |

## 3. Growth-stage option

Add OpenTelemetry Collector, central log sink, database query analytics, synthetic checkout journey and error-budget reporting when traffic/team size justifies it. Avoid overlapping observability vendors at launch.

## 4. Trace scenario

```mermaid
sequenceDiagram
  participant U as User
  participant App as App server
  participant API as Backend
  participant DB as PostgreSQL
  participant R as Razorpay
  participant N as Job
  U->>App: Request
  App->>API: requestId + actor context
  API->>DB: transaction
  API->>R: provider call
  R-->>API: webhook
  API->>N: outbox job with correlation lineage
  Note over App,N: Logs/traces share requestId; PII and secrets excluded
```

## 5. Alert categories

- API 5xx/error-rate spike.
- Checkout validation failures spike.
- Webhook signature failures or unprocessed events.
- Payment reconciliation drift.
- DB pool utilisation high.
- Job backlog/oldest age/dead jobs.
- Failed notifications.
- Uptime failure on any canonical host or API.
- Backup missing or restore drill failed.

## 6. Backup/restore

- **Initial launch backup strategy (`ADR-008` Accepted w/ conditions 2026-11-25):** **Supabase Pro daily backups with 7-day retention** (founder accepts up to ~24-hour potential RPO for initial commercial launch). **PITR is NOT enabled at launch** and remains a future upgrade option only, not an approved launch expense.
- Direct connection (`DIRECT_URL` `:5432`) for migrations/restore; pooled (`DATABASE_URL` Supavisor `:6543?pgbouncer=true`) for runtime.
- Restore drill into a separate staging Supabase project/DB; verify constraints and critical queries.
- Object storage versioning for media if supported.
- Retention and incident contacts remain Category C.

## 7. Founder action

Category B/D: choose provider and complete account-based validation. No configuration performed.
