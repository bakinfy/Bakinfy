# ADR-003 — Backend Runtime and Framework

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 (pre-T3 validation spike required) |
| Date | 2026-11-20 (revised 2026-11-25 in Phase 03.1.1) |
| Decision owner | Founder / engineering |
| Approver | Founder |
| Related documents | `docs/31`, `docs/37`, `docs/48`, `ADR-005` |
| Supersedes | None |
| Superseded by | None |

## Context

BAKINFY needs one modular-monolith backend with versioned HTTP APIs and background job capability. It must run on a long-lived runtime if in-process jobs are used. Phase 03.1.1 reassessed `FastifyAdapter` against the newer `NodeAdapter` (`@nestjs/platform-node`, introduced in NestJS v12) using current official NestJS documentation.

## Decision

Use TypeScript on a maintained Node.js LTS runtime (`v20.19+` / `v22.12+` / `v24+` LTS) in a long-lived process in a managed container (`services/api`). Adopt **NestJS with `FastifyAdapter` (`@nestjs/platform-fastify`)** on NestJS 11/12 LTS, with **`NodeAdapter` (`@nestjs/platform-node`, NestJS v12+)** retained as the documented alternative (`docs/48`). ExpressAdapter, Fastify-only, Next.js Route Handlers, serverless functions, Hono and Go/Java are rejected. A short pre-T3 validation spike (raw-body webhook capture, OpenAPI generation, graceful shutdown, job execution) remains required before T3 implementation. Accepted by the founder on 2026-11-25.

## Alternatives

| Option | Pros | Cons |
| --- | --- | --- |
| NestJS + `FastifyAdapter` (recommended) | Mature across NestJS v11–v12; native `rawBody: true`; low-overhead Fastify routing/serialization; `@fastify/multipart` if needed | Requires Fastify plugins or `middie` for Express-only middleware; learning curve |
| NestJS + `NodeAdapter` (`@nestjs/platform-node`, NestJS v12+) | Native `node:http` with highest raw benchmark throughput; Express-style helpers (`helmet`, Multer `FileInterceptor`) without Express/Fastify framework dependency | Requires NestJS v12+ (Node `20.19+` / `22.12+` / `24+`); newer adapter with smaller production track record |
| NestJS + `ExpressAdapter` | Broadest legacy middleware compatibility | Higher overhead; no advantage for greenfield API |
| Fastify only | Lowest abstraction overhead | Must build DI, module encapsulation and OpenAPI conventions manually |
| Next.js Route Handlers / Serverless / Hono / Go | Fewer deploys or lighter edge runtime | Weak module boundaries, poor continuous job fit, or language mismatch |

## Reasons

1. Concrete BAKINFY requirements are modular encapsulation across 17 domain modules, DI/guards/pipes, `rawBody` Razorpay webhook verification, OpenAPI 3.1 contract alignment, CORS/`helmet`/`@nestjs/throttler`, and **minimal backend multipart upload load** (because R2 presigned `PUT` handles file uploads directly).
2. Both `FastifyAdapter` and `NodeAdapter` support `rawBody: true`, DI, guards, pipes, `@nestjs/swagger`, and Jest/Vitest testing. `FastifyAdapter` wins today on NestJS v11–v12 maturity and Fastify plugin stability; `NodeAdapter` becomes attractive if upgrading to NestJS v12+ to eliminate external HTTP framework dependencies.

## Consequences

- Backend becomes its own standalone deployment unit (`services/api`).
- Runtime must be chosen/validated alongside `ADR-005` and `ADR-008`.
- Moving between `FastifyAdapter` and `NodeAdapter` later only changes bootstrap/adapter middleware and request-type imports (`FastifyRequest` vs Express-style `Request`) provided domain modules stay framework-agnostic.
- Short validation spike required before T3.

## Security implications

HTTP adapter must support `rawBody: true` webhook verification, explicit request size limits, security headers (`@fastify/helmet` or `helmet`), strict CORS allow-list, proxy trust settings behind Cloud Run, and structured error handling.

## Operational implications

Health endpoint (`/v1/health`), `SIGTERM` graceful shutdown within Cloud Run's 10-second grace period, process supervision, structured JSON logs with `requestId`, and deploy rollback are mandatory.

## Phase 03.1.1 evidence (2026-11-25)

Official NestJS docs (`https://docs.nestjs.com/faq/http-adapter`, `https://docs.nestjs.com/techniques/file-upload`, `https://docs.nestjs.com/openapi/introduction`) confirm `@nestjs/platform-node` (`NodeAdapter`) was introduced in **NestJS v12** (supporting Node.js `v20.19+`, `v22.12+`, `v24+`) using native `node:http` with Express-style helpers and Multer-based `FileInterceptor` from `@nestjs/platform-node`, plus `rawBody: true`. `FastifyAdapter` supports `rawBody: true`, `@fastify/multipart`, and mature NestJS v11/v12 production usage. Accepted by the founder on 2026-11-25 (`FastifyAdapter` primary; `NodeAdapter` retained as NestJS v12+ alternative in `docs/48`), subject to the pre-T3 validation spike.

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Pending | Revised in Phase 03.1.1 (`NodeAdapter` vs `FastifyAdapter` reassessment); awaiting founder decision |
| 2026-11-25 | Founder | Accepted | NestJS + `FastifyAdapter` on long-lived Node.js LTS container approved; pre-T3 validation spike required; `NodeAdapter` (v12+) retained as documented alternative; ExpressAdapter, Fastify-only, Hono, Next.js Route Handlers, serverless and Go/Java rejected (`docs/48`) |
