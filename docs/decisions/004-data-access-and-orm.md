# ADR-004 — Data Access and ORM

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 |
| Date | 2026-11-20 |
| Decision owner | Founder / engineering |
| Approver | Founder |
| Related documents | `docs/32`, `docs/31` |
| Supersedes | None |
| Superseded by | None |

## Context

The backend needs typed data access, migrations and transactional integrity on PostgreSQL. No schema or ORM exists. Official Prisma documentation was reviewed: Prisma v7 uses driver adapters by default for relational databases, connection pooling must be configured per driver, and pooled/direct connection URLs have asymmetric failure modes; Prisma also defaults to foreign-key relation mode for relational databases.

## Decision

Use **Prisma ORM with PostgreSQL** in the backend, accessed only through module repositories. Use pooled connection for runtime queries and direct connection for migrations/admin tooling. Keep foreign-key relation mode. Avoid Prisma-specific types leaking beyond the backend package. Drizzle and raw SQL + `pg` are rejected for launch in favour of Prisma's declarative schema and migration tooling for the ~60-entity model (`docs/49`). Accepted by the founder on 2026-11-25.

## Alternatives

| Option | Pros | Cons |
| --- | --- | --- |
| Prisma | Typed client, migrations, strong DX, pooling guidance | Generated client, connection-pool care, v7 adapter changes |
| Drizzle | SQL-first, lightweight | More manual migration/relationship discipline |
| Raw SQL + pg | Maximum control | Highest implementation and maintenance cost |

## Reasons

Prisma reduces boilerplate and provides a clear migration workflow for a solo founder while PostgreSQL constraints remain authoritative.

## Consequences

- Schema design in `docs/32` becomes Prisma schema later.
- `packages/database` is server-only.
- Pool/direct URL configuration must be validated at startup.
- Long-running jobs may need direct connection rules if query-time constraints apply.

## Security implications

Database credentials remain backend-only; RLS/row scoping is defence in depth; repositories enforce module ownership and tenant scope.

## Operational implications

Migrations use expand–contract; backup/restore must verify constraints; pool exhaustion alerts required.

## Reversal / migration

Repository interfaces keep modules independent of Prisma. Replacing the ORM requires rewriting `packages/database`, not business modules.

## Phase 03.1 evidence

Prisma official docs confirm v7 driver adapters for relational databases, pooled/direct URL separation, and foreign-key relation mode as the relational default. Drizzle official docs confirm transactions, isolation configuration and SQL migration generation. `docs/49` recommends Prisma with module repositories and pooled/direct connections because the ~60-entity model benefits from declarative schema and migration tooling. Accepted by the founder on 2026-11-25.

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Accepted | Prisma ORM with pooled runtime URL, direct migration URL and module repositories approved; Drizzle and raw SQL + `pg` rejected (`docs/49`) |
