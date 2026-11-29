# 42 — Observability and Operations

> Status: Phase 03 technical design. No monitoring, alerting, backup job or runbook has been implemented.

## 1. Observability stack recommendation

| Area | Recommendation | Status |
| --- | --- | --- |
| Structured logs | JSON logs from each app and backend, request ID included | Proposed |
| Error monitoring | Hosted error tracker per app and backend | Proposed |
| APM/tracing | Distributed tracing across app → backend → provider | Proposed |
| Metrics | Per-unit dashboards and alerts | Proposed |
| Uptime | External synthetic checks on four canonical hosts + API | Proposed |
| Audit | Append-only database audit log via Audit module | Proposed design |
| Backup | Managed DB backups + tested restore drill | Proposed |

Provider selection remains unresolved. No real operational commitment is made.

## 2. Correlation model

Every request receives a `requestId` at the edge or application boundary. It propagates to backend, module use case, database query context, provider call, outbox event and job handler.

```mermaid
sequenceDiagram
  participant U as Corporate/Commerce user
  participant App as Frontend server
  participant API as Backend API
  participant DB as PostgreSQL
  participant R as Razorpay
  participant N as Notification job
  U->>App: Request (X-Request-ID or generated)
  App->>API: Call with requestId + actor context
  API->>DB: Query/transaction with requestId
  API->>R: Provider call with internal correlation id
  R-->>API: Event webhook
  API->>API: Webhook inbox + outbox event
  API->>N: Job with same correlation lineage
  N->>DB: Job state + notification record
  Note over App,N: Logs and traces share requestId/correlationId; PII and secrets excluded
```

## 3. Logs

| Unit | Required fields | Never log |
| --- | --- | --- |
| Frontend apps | requestId, host, route class, status, duration, error code, user type (not PII) | Password, OTP, tokens, full address |
| Backend | requestId, module, use case, actor type, outcome, duration, provider ref | Card data, secrets, full payloads |
| Webhook | provider event ID, verified flag, outcome | Raw payload beyond safe hash |
| Jobs | jobId, type, attempt, status, duration | Payload PII, contact details |
| Audit | actor, action, entity, reason, requestId, safe diff | Secrets, full payment payload |

## 4. Metrics and alerts

| Signal | Alert condition |
| --- | --- |
| API error rate | Sustained 5xx above provisional threshold |
| Checkout failures | Spike in PRICE_CHANGED/SLOT_UNAVAILABLE/unavailable |
| Payment webhook failures | Invalid signature or unprocessed event backlog |
| Order creation latency | p95 above provisional threshold |
| DB connections | Pool utilisation near limit |
| Job queue | Backlog/oldest pending age above threshold |
| Dead jobs | Any dead job triggers operator alert |
| Cache invalidation | Publication succeeded but invalidation failed |
| Uptime | Canonical host or API unreachable |
| Backup | Restore drill failed or backup missing |

Exact thresholds are provisional and require founder/operations approval where they imply service commitments.

## 5. Domain monitoring

- **Orders:** created/confirmed/cancelled by channel; stuck `pending_payment` age.
- **Payments:** attempts by state, webhook duplicates, amount mismatch, reconciliation drift.
- **Quotes:** state distribution, expiry job lag, conversion failures.
- **Business:** applications awaiting review, suspension events.
- **Locations:** publish/archive events, public read errors, cache staleness.
- **Notifications:** queued/sent/failed, provider latency.
- **Content:** publish events and invalid CTA rejections.

## 6. Audit and compliance

Audit events are append-only and cover:

- Price/tier/override changes.
- Product/category/content publication.
- Business approval/rejection/suspension.
- Quote response/acceptance/conversion.
- Order status and fulfilment transitions.
- Payment/refund actions and provider events.
- Location publish/archive.
- Role assignments and permission changes.
- Settings changes and secret rotation (metadata only).

Audit retention and privacy deletion policy remain TBD.

## 7. Backup and recovery

- Managed PostgreSQL automated backups with point-in-time recovery where available.
- Backup retention TBD; verify provider capability before approval.
- Restore drill before launch and periodically; document steps and owner.
- Direct connection for restore/migration operations, pooled connection for app traffic.
- Verify constraints, RLS/row scoping and critical queries after restore.
- Object storage versioning for public media where supported.
- Never delete payment/order/audit records to “fix” an incident; use compensating actions.

## 8. Incident response outline

1. Detect via alert or operator report.
2. Triage with request ID and dashboard.
3. Contain: disable affected job/feature flag if reversible; revoke sessions if security.
4. Communicate internally; customer communication only after facts verified.
5. Fix via audited compensating action or deployment rollback.
6. Verify state with reconciliation and smoke tests.
7. Post-incident review and learning log entry (process TBD).

Incident owner, contact tree and breach process are TBD.

## 9. Runbook inventory

- Backend deployment rollback.
- Frontend app rollback.
- Database migration failure.
- Payment webhook backlog/signature failure.
- Job dead-letter recovery.
- Storage/private document access incident.
- Session revocation and suspected account compromise.
- Location publication rollback/cache invalidation.
- Backup restore drill.

## 10. Related documents

- `docs/11`, `docs/37`, `docs/39`, `docs/40`
