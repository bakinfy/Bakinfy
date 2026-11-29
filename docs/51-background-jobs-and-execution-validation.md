# 51 — Background Jobs and Execution Validation

> Status: Phase 03.1.1 decision record for ADR-005 (revised 2026-11-25). **ADR-005 Option 1 is Accepted (2026-11-25)** with founder-approved conditions.

> **Change note (2026-11-25 — Phase 03.1.1):** Added explicit Cloud Run 10-second `SIGTERM` → `SIGKILL` shutdown mechanics, request-based vs instance-based billing comparison, Cloud Tasks and Cloud Run Jobs comparison, exact mid-job instance termination recovery behaviour, and concrete triggers for migrating off the in-process runner.

## 1. Recommendation

Keep **PostgreSQL (`outbox_events` / `background_jobs`) as the single durable source of truth** (never use in-memory queues as authoritative storage).

For initial launch execution, compare two runtime-aligned patterns:
1. **Recommended initial design:** **PostgreSQL outbox + bounded in-process runner** inside `services/api` running on **Cloud Run with `min-instances >= 1` and instance-based billing (CPU always allocated)**.
2. **Recommended scale-to-zero alternative:** **PostgreSQL outbox + Cloud Tasks HTTP push dispatch** if you prefer Cloud Run request-based billing (scale-to-zero) without paying for an always-on idle CPU.

Do **not** deploy a separate worker service initially unless one of the triggers in §6 is hit.

## 2. Cloud Run billing, CPU allocation & shutdown facts (verified 2026-11-25)

Verified from official Google Cloud documentation (`https://cloud.google.com/run/pricing`, `https://cloud.google.com/run/docs/container-contract#shutdown`, `https://cloud.google.com/tasks/pricing`):

| Cloud Run behaviour | Official rule & implication for BAKINFY |
| --- | --- |
| Request-based billing (default) | CPU is allocated **only during HTTP request processing, startup and shutdown**. Outside active HTTP requests, CPU is throttled — an in-process DB poller will stall or starve. |
| Instance-based billing (CPU always allocated) | CPU and memory stay allocated for the entire container lifetime (even when idle). Required for an in-process poller on `min-instances >= 1`. |
| Minimum instances (`min-instances >= 1`) | Prevents scale-to-zero; idle instances incur idle vCPU/memory charges (or full instance-based rates when CPU is always allocated). |
| Instance termination (`SIGTERM` → `SIGKILL`) | Cloud Run sends **`SIGTERM` (Signal 15)** and grants a **strict 10-second grace period** before sending **`SIGKILL` (Signal 9)**. Resource usage during the 10-second grace period is **billed**. |

## 3. Execution option comparison

| Option | Durable state | Scale-to-zero compatible? | Multi-instance safe? | Ops & cost | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1. PG outbox + bounded in-process runner (`min-instances >= 1`, CPU always allocated) | PostgreSQL | **No** (requires continuous CPU) | Yes (`FOR UPDATE SKIP LOCKED` + lease) | Single deploy; pays continuous min-1 CPU | **Recommended initial** |
| 2. PG outbox + Cloud Tasks push dispatch | PostgreSQL + Cloud Tasks | **Yes** (request-based billing) | Yes (Cloud Tasks delivers HTTP POST with OIDC auth) | 1M ops/mo free ($0.40/1M beyond in 32 KB chunks); extra IAM/queue config | **Recommended if scale-to-zero chosen** |
| 3. Separate Cloud Run worker service | PostgreSQL | No (unless event-driven) | Yes | Extra deploy unit, IAM, secrets, always-on compute | Defer until trigger (§6) |
| 4. Cloud Run Jobs | PostgreSQL / GCP | Yes (run-to-completion) | Single/indexed tasks | Ideal for daily batch/reconciliation; too slow to cold-start for 1–5s order emails | Use for scheduled batch jobs later |

## 4. What happens when an instance terminates mid-job

```mermaid
sequenceDiagram
  participant CR as Cloud Run
  participant API as In-process Runner
  participant DB as PostgreSQL (jobs table)
  CR->>API: Send SIGTERM (10s timer starts)
  API->>API: Stop claiming new jobs
  alt Handler finishes within ~8s
    API->>DB: Mark job COMPLETED (with idempotency key)
    API->>CR: Process exits 0 cleanly
  else Handler exceeds 10s or process crashes
    CR->>API: Send SIGKILL at t=10s
    Note over DB: Row remains locked until lease_expires_at
    Note over DB: Survives restart in PostgreSQL
    API->>DB: New/other instance claims expired lease via SKIP LOCKED
    API->>API: Re-run idempotent handler (no duplicate side effect)
  end
```

1. **Graceful drain (`0–8s`):** On `SIGTERM`, NestJS `onModuleDestroy` stops the polling loop immediately, waits up to ~8 seconds for active handlers to finish and close DB connections cleanly before the 10s `SIGKILL` deadline.
2. **Crash / `SIGKILL` (>10s):** The row in PostgreSQL is **not lost**. Its `locked_until` lease expires (e.g. 60–120s), after which another instance (or the restarted instance) reclaims it safely using `FOR UPDATE SKIP LOCKED`.
3. **Duplicate execution prevention (at-least-once delivery):** Because crash recovery re-delivers unfinished jobs, every handler **must** be idempotent (unique `idempotency_key` such as `order_id:confirmation:v1` or `provider_event_id`, verified before external email/SMS/Razorpay calls).
4. **Polling load control:** Bound concurrency (e.g. 2–4 jobs per instance) and use adaptive backoff polling (e.g. 1s when busy, backing off to 5s–10s when empty, or PostgreSQL `LISTEN/NOTIFY` wake-up hint with fallback poll) so idle DB CU-hours stay minimal.
5. **Scheduled tasks:** Use Cloud Scheduler (authenticated HTTP endpoint) or Cloud Tasks rather than relying on fragile `setInterval` timers if multiple instances run.
6. **Dead-letter recovery:** After `max_attempts` with exponential backoff + jitter, move status to `dead_letter` and trigger an alert/Admin replay action.

## 5. Workload-to-execution matrix

| Workload | Trigger | Latency tolerance | Idempotency key | Execution |
| --- | --- | --- | --- | --- |
| Order confirmation notification | `order.confirmed` outbox | Seconds | `order_id:confirmation:v1` | In-process runner |
| Payment webhook follow-up | webhook inbox | Seconds | `provider_event_id` | In-process runner |
| Quote / business decision notice | domain event outbox | Seconds/minutes | `entity_id:event:v1` | In-process runner |
| Scheduled reminders / reconciliation | Cloud Scheduler | Minutes/hours | `date:job_type` | Authenticated endpoint / Cloud Run Job |

## 6. Precise conditions to move to Cloud Tasks or a separate worker

Introduce **Cloud Tasks** or a **separate Cloud Run worker service** when any of the following occurs:
1. Founder selects request-based scale-to-zero Cloud Run billing instead of always-allocated `min-instances >= 1`.
2. Background job CPU/memory (e.g. PDF generation, heavy image processing, bulk reporting) measurably degrades HTTP API p95 latency.
3. Handler execution times routinely exceed 8 seconds (risking `SIGKILL` during deploys).
4. Job queue backlog grows faster than bounded per-instance concurrency can drain without starving the DB connection pool.
5. Workload isolation requires separate IAM credentials or independent scaling.

## 7. Official sources (accessed 2026-11-25)

- Cloud Run container shutdown (`SIGTERM` 10s): `https://cloud.google.com/run/docs/container-contract#shutdown`
- Cloud Run billing & CPU allocation: `https://cloud.google.com/run/pricing`
- Cloud Tasks pricing: `https://cloud.google.com/tasks/pricing`
- PostgreSQL `FOR UPDATE ... SKIP LOCKED`: `https://www.postgresql.org/docs/current/sql-select.html`

## 8. Founder action and validation

- Approve/reject `ADR-005` (PG outbox + in-process runner on always-allocated `min-instances >= 1`, or PG outbox + Cloud Tasks if scale-to-zero is preferred).
- Category D validation: simulate `SIGTERM` mid-job, verify lease-expiry recovery, duplicate suppression, and DB connection pool headroom.
