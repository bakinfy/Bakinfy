# 49 — Database and ORM Decision

> Status: Phase 03.1 decision record for ADR-004 (updated 2026-11-25 for Supabase PostgreSQL connection alignment). **ADR-004 is Accepted (2026-11-25); do not alter its approved Prisma + PostgreSQL decision.**

> **Change note (2026-11-25):** Preserved the founder-approved **Prisma ORM + PostgreSQL** decision (`ADR-004`) and documented Supabase PostgreSQL connection pooling (**Supavisor** port `6543` with `?pgbouncer=true` for runtime `DATABASE_URL`, direct port `5432` for `DIRECT_URL` migrations including IPv4/IPv6 considerations, and Supabase Studio for read/operational administration).

## 1. Approved decision (`ADR-004`, Accepted 2026-11-25)

**Prisma ORM** with central PostgreSQL, accessed only through backend module repositories (`services/api` / `@bakinfy/database`). Use a **pooled runtime connection (`DATABASE_URL`)** for application traffic and a **direct connection (`DIRECT_URL`)** for migrations and admin tooling. Use code-first Prisma schema with reviewed SQL migrations (`Prisma Migrate`) and expand–contract deployment.

Drizzle ORM and raw SQL + `pg` were rejected at approval (`ADR-004`).

## 2. Comparison (historical decision basis)

| Criterion | Prisma *(Approved)* | Drizzle *(Rejected)* |
| --- | --- | --- |
| PostgreSQL support | Mature connector; driver adapters in v7 | Mature pg-core dialect |
| Type safety | Generated client from schema | TypeScript schema inference |
| Schema management | `schema.prisma` source of truth | TS schema source of truth |
| Migrations | Prisma Migrate with SQL files | `generate`/`migrate`/`push`/`pull` |
| Transactions | `$transaction`, interactive transactions | `db.transaction`, savepoints, isolation config |
| Relations/constraints | Declarative relations + native FKs | Native SQL constraints in TS schema |
| Connection pooling | Driver adapters; official guidance for pooled vs direct | Uses underlying pg driver pool |
| Migration safety | Strong tooling, direct URL for CLI | SQL files with logs; `push` not recommended for production |

Evidence: Prisma official docs confirm v7 relational datasources use driver adapters, pooled/direct URL separation matters, and foreign-key relation mode is the relational default.

## 3. Fit with BAKINFY & Supabase PostgreSQL alignment

The logical model in `docs/32` has ~60 entities, many relations, immutable snapshots, audit tables and module ownership. With **`ADR-008` (Accepted with conditions 2026-11-25)** selecting **Supabase Pro PostgreSQL (`ap-south-1` Mumbai)** and **Supabase Studio** for operational inspection only:

- **Runtime (`DATABASE_URL`):** Connect through **Supavisor in Transaction Mode on port `6543`** with `?pgbouncer=true` so Prisma disables prepared statements incompatible with transaction pooling (`https://supabase.com/docs/guides/database/connecting-to-postgres#connecting-with-prisma`).
- **Migrations (`DIRECT_URL`):** **Prisma Migrate is the exclusive schema migration mechanism** (`port 5432`) for `prisma migrate deploy` (advisory locks & DDL require session/direct mode). Note that Supabase direct connections (`db.<project-ref>.supabase.co:5432`) use **IPv6 by default** — validate **Supavisor Shared Pooler Session Mode (`aws-0-ap-south-1.pooler.supabase.com:5432`)** over IPv4 (`$0`), IPv6 CI runners, or Supabase's `$4/mo` IPv4 add-on before T3/T13.
- **Supabase Studio governance:** Use Supabase Studio strictly for operational inspection, query diagnostics, and read-only admin viewing; schema/table changes in staging and production **must** go through Prisma Migrate SQL migrations, not ad-hoc Studio table edits.
- **No Neon:** Do not configure or introduce Neon as a second database provider.

## 4. Access pattern

```text
Backend module service → module repository interface → Prisma repository → DATABASE_URL (Supavisor :6543?pgbouncer=true) → Supabase PostgreSQL
Prisma Migrate / CI    → DIRECT_URL (:5432)                                                                                → Supabase PostgreSQL
Operations / inspection → Supabase Studio (read/ops governance; no ad-hoc prod DDL)
```

Rules:

- No frontend imports `@bakinfy/database` or connects directly to Supabase PostgreSQL.
- `SUPABASE_SERVICE_ROLE_KEY` and DB connection strings remain strictly server/backend-only.
- No module writes another module's tables (including Supabase `auth.*` schema — NestJS treats `auth.users` as identity verification reference only and owns `public`/module tables).
- Money remains integer paise; timestamps UTC; IDs UUID.
- `DATABASE_URL` and `DIRECT_URL` validated at startup; pool size tuned against Supabase Pro limits and `ADR-005` job concurrency.

## 5. Pre-implementation validation items

- Validate Prisma Client connection pooling (`Supavisor` port `6543`, `?pgbouncer=true`) under concurrent HTTP + `ADR-005` in-process job load.
- Validate separate `DATABASE_URL` (pooled) and `DIRECT_URL` (direct port `5432`, IPv4/IPv6) behaviour in CI and Cloud Run.
- Complete Supabase Pro backup & restore drill before launch.
