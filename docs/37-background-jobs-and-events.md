# 37 — Background Jobs and Events

> Status: Phase 03 technical design. Recommendation is **Proposed** in `ADR-005`. No queue, worker, scheduler or deployment has been created.

## 1. Job inventory

| Job | Trigger | Owner module | Idempotency key | Failure impact |
| --- | --- | --- | --- | --- |
| Order confirmation notification | `order.confirmed` | Notifications | `order_id:confirmation:v1` | Customer lacks receipt; state unaffected |
| Business application notification | `business.application.submitted/decided` | Notifications | `application_id:decision:v1` | Applicant uninformed |
| Quote response notification | `quote.quoted` | Notifications | `quote_id:revision:n:v1` | Customer uninformed |
| Payment reconciliation | Scheduled | Payments | `date:provider:window` | Stale payment state detected late |
| Quote expiry | Scheduled | Quotations | `quote_id:expiry` | Quote remains accepted too long |
| Cache invalidation | Domain events | Content/Locations/Catalogue | `entity:id:version` | Stale public page |
| Audit aggregation | Sensitive events | Audit | `event_id` | Delayed reporting only |
| Operational reminders | Scheduled | Operations | stable key | TBD |

## 2. Runtime validation

The current preference is no separate worker, but it is valid only if the chosen backend runtime supports continuous or reliably scheduled execution.

| Option | Process lifetime | Reliability | Persistent state | Retry/backoff | Concurrency | Cost | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Durable PostgreSQL jobs + bounded in-process runner on long-lived Node.js | Continuous | High if process stays up; jobs persist in DB | Yes | Yes, implemented | Bounded | Low | **Recommended initially** |
| Dedicated worker process | Continuous | High; isolated from HTTP | Yes | Yes | Independently scalable | Medium | Add only when needed |
| Managed queue/event service | Managed | High | Provider-managed | Built-in | Elastic | Medium-high | Add if ops justify |
| Serverless function cron only | Short-lived | Weak for continuous work | External store required | Provider-dependent | Limited | Low | Not recommended for continuous jobs |

**Runtime gate:** if the selected hosting model cannot guarantee a long-lived process or reliable scheduled invocation, `ADR-005` must be revised before implementation to choose a dedicated worker or managed queue. Do not assume a serverless function can execute continuous background work reliably.

## 3. Recommended design

```mermaid
flowchart TD
  UseCase[Domain use case] --> TX[(Transaction)]
  TX --> State[Business state]
  TX --> Outbox[Outbox event]
  Runner[In-process job runner] --> Poll[Claim due jobs/events]
  Poll --> Lock[Row lock / lease with owner + expiry]
  Lock --> Handler[Idempotent handler]
  Handler --> Success{Done?}
  Success -->|yes| Done[Mark done + audit]
  Success -->|no| Retry[Retry with backoff]
  Retry --> Attempts{Attempt limit?}
  Attempts -->|no| Due[Set run_at + available_at]
  Attempts -->|yes| Dead[Dead job + alert]
  Done --> Next[Emit follow-up event]
```

### 3.1 Durable job record

Fields: `id`, `type`, `payload` (safe JSON), `idempotency_key` unique, `status` (`pending`/`running`/`done`/`dead`), `attempts`, `max_attempts`, `available_at`, `locked_at`, `locked_by`, `last_error`, `created_at`, `completed_at`.

### 3.2 Claiming and concurrency

- `SELECT ... FOR UPDATE SKIP LOCKED` or equivalent lease mechanism.
- Bounded concurrency per job type.
- Lease expiry allows recovery from crashed process.
- Handlers are idempotent by `idempotency_key` and event ID.

### 3.3 Retry and dead-letter

- Exponential backoff with jitter; exact timings configurable and TBD.
- Attempts recorded; `last_error` is safe and redacted.
- Dead jobs appear in Admin operations view once implemented; alert to operator.
- No silent requeue loop.

## 4. Event model

### 4.1 Outbox

Domain state change and outbox event commit in the same database transaction. A dispatcher publishes/marks events to jobs. Consumers are idempotent by event ID. If the dispatcher fails, events remain pending and are retried.

### 4.2 Events emitted

`order.created`, `order.confirmed`, `order.cancelled`, `payment.paid`, `payment.failed`, `refund.completed`, `quote.quoted`, `quote.accepted`, `quote.converted`, `quote.expired`, `business.approved`, `business.suspended`, `product.published`, `content.published`, `location.published`, `location.archived`, `identity.role.changed`.

### 4.3 Events consumed

Notifications, cache invalidation, audit aggregation, analytics (after consent), reconciliation scheduling.

## 5. Failure recovery

| Scenario | Recovery |
| --- | --- |
| Process crashes mid-job | Lease expires; job reclaimed; idempotency prevents duplicate effect |
| Handler throws | Backoff retry; dead after limit; alert |
| Duplicate event | Event ID dedupe; no second effect |
| Provider timeout | Retry with idempotency key; reconciliation later |
| DB unavailable | Jobs remain pending; backend health degrades; no false success |
| Backlog grows | Alert; concurrency bounded; separate worker evaluation triggered |

## 6. Observability

- Job queue depth, oldest pending age, success/failure rate, retry count, dead-job count, handler latency.
- Structured logs with `jobId`, `type`, `attempt`, `requestId`, no PII.
- Alerts on sustained backlog, repeated dead jobs and stale locks.
- Trace propagation from originating request to job processing where supported.

## 7. Separate worker trigger

Introduce a dedicated worker only when one of these is measured:

1. Job backlog affects HTTP latency.
2. Jobs require independent scaling or resource isolation.
3. Runtime cannot guarantee long-lived execution.
4. Failure isolation requires separate credentials or deployment.
5. Scheduled work exceeds practical in-process limits.

The change requires a new/updated ADR with rollback and operational ownership.

## 8. Related documents

- `docs/31`, `docs/36`, `docs/42`
- `ADR-005`
