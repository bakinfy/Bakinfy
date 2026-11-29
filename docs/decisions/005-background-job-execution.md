# ADR-005 — Background Job Execution

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 (conditions & runtime validation required) |
| Date | 2026-11-20 (revised 2026-11-25 in Phase 03.1.1) |
| Decision owner | Founder / engineering |
| Approver | Founder |
| Related documents | `docs/37`, `docs/31`, `docs/51`, `ADR-003`, `ADR-008` |
| Supersedes | None |
| Superseded by | None |

## Context

BAKINFY needs transactional outbox notifications, payment reconciliation, quote expiry and cache invalidation without unnecessary launch infrastructure. Phase 03.1.1 validated this design against Google Cloud Run's billing, CPU allocation, and `SIGTERM`/`SIGKILL` container lifecycle.

## Decision

Adopt **Option 1 — PostgreSQL durable outbox/jobs (`FOR UPDATE SKIP LOCKED`, leases, idempotency keys, retry limits, dead-letter handling) + bounded in-process job runner** inside the standalone backend (`services/api`) on **Cloud Run with `min-instances >= 1` and always-allocated CPU** (`docs/51`). Do **not** deploy a separate worker service initially.

Approved by the founder on 2026-11-25 with mandatory conditions:
- PostgreSQL-backed durable jobs and outbox as the authoritative store (no in-memory authoritative queues).
- Job leases and automatic recovery after instance crash/`SIGKILL`.
- Strict idempotency keys to prevent duplicate processing.
- Retry limits and dead-letter handling.
- Graceful shutdown draining within Cloud Run's 10-second `SIGTERM` window.
- Database connection-pool sizing validation before release.

Cloud Tasks, separate worker services, Cloud Run Jobs (for real-time outbox) and serverless-cron-only/in-memory queues are deferred/rejected for initial launch (`docs/51`). If the selected runtime cannot meet the continuous-CPU gate, this ADR must be revised before implementation.

## Alternatives

| Option | Pros | Cons |
| --- | --- | --- |
| PG outbox + bounded in-process runner on `min-instances >= 1` (CPU always allocated) | Single deployment unit; zero extra queue service; durable DB truth | Continuous idle CPU/memory cost for min instance 1; shares process memory/CPU with API |
| PG outbox + Cloud Tasks dispatch | Allows API service to scale to zero with request-based billing; durable delivery retries | Additional GCP service/IAM/OIDC push auth setup; 32 KB payload chunk metering |
| Separate Cloud Run worker service | Full CPU/failure/scaling isolation from HTTP API | Extra container service, secrets, CI deploy unit and continuous compute cost |
| Cloud Run Jobs | Ideal for finite batch/cron tasks (daily reconciliation) | High startup overhead for sub-minute interactive notifications |
| In-memory queue / serverless cron only | Low effort | **Rejected** — loses jobs on crash/redeploy; cannot safely replace DB outbox |

## Reasons

PostgreSQL remains the single durable source of truth. Pairing it with a bounded in-process runner on one always-allocated instance avoids multi-service ops at launch while providing a clear trigger path to Cloud Tasks or a separate Cloud Run worker as load grows.

## Consequences

- Job/outbox tables and lease-recovery queries are part of T3 (`docs/32`, `docs/37`).
- In-process handlers must be short and strictly idempotent (target <8s to fit inside Cloud Run's 10s `SIGTERM` drain window).
- Scheduled reminders/reconciliation should trigger via Cloud Scheduler -> authenticated endpoint or Cloud Tasks rather than relying solely on in-process `setInterval` timers if multiple instances run.
- Separate worker or Cloud Tasks requires updating operational runbooks; triggers are codified in `docs/51` §6.

## Security implications

Job payloads contain no PII/secrets (only entity IDs/references); handlers are idempotent and authorised internally; dead-letter jobs are observable and replayable via Admin/ops controls.

## Operational implications

Cloud Run sends `SIGTERM` with a **strict 10-second grace period** before `SIGKILL` (billed during shutdown). On `SIGTERM`, the runner stops claiming new rows, drains in-flight jobs within ~8s, and relies on **lease expiry** (`locked_until`) so surviving/restarted instances safely reclaim any unfinished work after a crash. Monitor queue depth, oldest pending age, dead jobs and stale leases.

## Phase 03.1.1 evidence (2026-11-25)

Official Cloud Run docs (`https://cloud.google.com/run/docs/container-contract#shutdown`, `https://cloud.google.com/run/pricing`) confirm the **10-second `SIGTERM` → `SIGKILL` grace period** (billed) and the distinction between request-based billing (CPU throttled outside requests) and instance-based billing (CPU always allocated). Official Cloud Tasks pricing (`https://cloud.google.com/tasks/pricing`) confirms 1M free operations/month (32 KB chunks, $0.40/1M beyond). PostgreSQL docs confirm `FOR UPDATE ... SKIP LOCKED` safe multi-consumer claiming. Accepted by the founder on 2026-11-25 subject to the six recorded conditions above.

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Pending | Revised in Phase 03.1.1 (Cloud Run 10s SIGTERM, instance-based CPU, Cloud Tasks & Cloud Run Jobs comparison); awaiting founder decision |
| 2026-11-25 | Founder | Accepted | Option 1 (PG durable outbox + bounded in-process runner on Cloud Run `min-instances >= 1` always-allocated CPU; no separate worker initially) approved with 6 conditions (leases/recovery, idempotency, retries/DLQ, 10s SIGTERM drain, DB pool validation) |
