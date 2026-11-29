# 48 — Backend Framework, HTTP Adapter and Runtime Decision

> Status: Phase 03.1.1 decision record for ADR-003 (revised 2026-11-25). **ADR-003 is Accepted (2026-11-25)** subject to the pre-T3 validation spike.

> **Change note (2026-11-25 — Phase 03.1.1):** Reassessed `FastifyAdapter` against NestJS's newer `NodeAdapter` (`@nestjs/platform-node`, introduced in NestJS v12) and `ExpressAdapter`; added full adapter comparison matrix, concrete BAKINFY requirements, migration implications, and official NestJS source references.

## 1. Recommendation

Recommend **NestJS (`services/api`) with `FastifyAdapter` (`@nestjs/platform-fastify`)** on a **long-lived Node.js LTS runtime (`v20.19+` / `v22.12+` / `v24+`) in a managed container (Cloud Run Mumbai `asia-south1` per `ADR-008` [Accepted with conditions 2026-11-25], with `>= 1 vCPU`, `min-instances >= 1` always-allocated CPU per accepted `ADR-005`)**.

Documented alternative: **`NodeAdapter` (`@nestjs/platform-node`, introduced in NestJS v12)** if the team explicitly upgrades `services/api` to NestJS v12+ and prioritizes eliminating third-party HTTP framework dependencies while retaining Express-style middleware helpers. Fastify-only and Hono remain secondary/rejected options for the 17-module monolith.

## 2. Why `NodeAdapter` vs `FastifyAdapter` was reassessed

Official NestJS documentation (`https://docs.nestjs.com/faq/http-adapter`) introduces `@nestjs/platform-node` (`NodeAdapter`) in **NestJS v12**, running directly on Node's native `node:http` with Express-style request/response helpers and showing higher raw throughput in NestJS's benchmarks than Express and Fastify. Rather than choosing Fastify by popularity, BAKINFY's concrete requirements dictate the choice:

1. **17-module encapsulation, DI, guards & pipes**: Handled identically by NestJS core across adapters.
2. **Webhook raw-body capture (Razorpay HMAC)**: Both `FastifyAdapter` and `NodeAdapter` support `NestFactory.create(..., { rawBody: true })` and `RawBodyRequest<T>` (`req.rawBody` Buffer).
3. **File uploads**: **Minimal backend multipart load** — ADR-007 uses direct R2 presigned `PUT` uploads from the browser, so backend multipart parsing is rarely needed (though `@fastify/multipart` vs Multer `FileInterceptor` in `@nestjs/platform-node` remain available if needed).
4. **OpenAPI 3.1 + Zod**: `@nestjs/swagger` works with both adapters; `nestjs-zod` + `cleanupOpenApiDoc(..., { version: '3.1' })` is adapter-agnostic at controller level (see `docs/54`).
5. **Version & plugin maturity**: The repository's existing `services/api` skeleton targets NestJS v11 (`@nestjs/core ^11.0.0`); `NodeAdapter` requires **NestJS v12+** (supporting Node `v20.19+`, `v22.12+`, `v24+`) and is newer with a smaller real-world plugin track record than `FastifyAdapter`.

## 3. HTTP adapter comparison matrix (`NodeAdapter` vs `FastifyAdapter` vs `ExpressAdapter`)

| Criterion | `FastifyAdapter` (`@nestjs/platform-fastify`) | `NodeAdapter` (`@nestjs/platform-node`) | `ExpressAdapter` (`@nestjs/platform-express`) |
| --- | --- | --- | --- |
| Supported NestJS versions | NestJS v10, v11, v12+ | **NestJS v12+ only** | All NestJS versions |
| Supported Node.js versions | Node 20.x / 22.x / 24+ LTS | Node `v20.19+`, `v22.12+`, `v24+` (NestJS 12) | Node 20.x / 22.x / 24+ LTS |
| Underlying engine | Fastify | Native `node:http` + Express-style helpers | Express |
| Adapter maturity | High (years of production NestJS usage) | New (introduced in NestJS v12) | Highest (historical default) |
| Middleware & plugins | Fastify plugins (`@fastify/helmet`, `@fastify/cors`) or `middie` | Standard Express-style middleware (`helmet`, `cors`) directly | Full Express ecosystem |
| DI, guards, pipes, interceptors | Full NestJS core parity | Full NestJS core parity | Full NestJS core parity |
| Raw-body webhooks | Supported (`{ rawBody: true }` + `RawBodyRequest<FastifyRequest>`) | Supported (`{ rawBody: true }` + `RawBodyRequest<Request>`) | Supported (`{ rawBody: true }`) |
| File uploads | `@fastify/multipart` | Multer-based `FileInterceptor` from `@nestjs/platform-node` | Multer from `@nestjs/platform-express` |
| OpenAPI (`@nestjs/swagger`) | Full support | Full support | Full support |
| Testing | `@nestjs/testing` + `app.inject()` (Fastify light-my-request) | `@nestjs/testing` + Supertest | `@nestjs/testing` + Supertest |
| Security (headers/CORS/rate limit) | `enableCors`, `@fastify/helmet`, `@nestjs/throttler`, `trustProxy` | `enableCors`, `helmet`, `@nestjs/throttler`, proxy trust config | `enableCors`, `helmet`, `@nestjs/throttler`, `trust proxy` |
| Performance | High throughput, Ajv serialization | Highest raw throughput in NestJS 12 benchmarks | Lowest raw throughput |
| Long-term compatibility | Proven across major versions; decoupled from Express | First-party NestJS direction for v12+ to remove Express/Fastify dep | Legacy baseline |

## 4. Trade-offs and migration implications

- **Choosing `FastifyAdapter` now:** Works on NestJS v11–v12, offers fast Fastify `.inject()` unit/integration testing without opening network sockets, native `bodyLimit` / `trustProxy`, and proven raw-body behaviour. Trade-off: requires Fastify-native plugins (avoiding Express middleware wrappers where possible).
- **Migrating between `FastifyAdapter` and `NodeAdapter` later:** Domain modules, Prisma repositories, services, DTOs, guards and pipes are adapter-independent. Only `services/api/src/main.ts`, request/response type imports (`FastifyRequest` vs Express-style `Request`), security middleware (`@fastify/helmet` vs `helmet`), and HTTP test harness (`app.inject` vs Supertest) change — provided controllers do not leak `@Res()` passthrough objects.

## 5. Framework & runtime comparison

| Criterion | NestJS + `FastifyAdapter` | Fastify only | Hono |
| --- | --- | --- | --- |
| Modular-monolith support | Modules with explicit `imports`/`exports` | Plugins; module boundaries manual | Minimal; no built-in DI/module system |
| DI/testing | Built-in DI for repository/mock injection | Manual composition | Manual composition |
| OpenAPI & validation | `@nestjs/swagger` + Zod / `nestjs-zod` | `@fastify/swagger` + custom wiring | Extra tooling |
| Solo-founder maintenance | Structure prevents drift across 17 modules | More manual discipline | Too manual for 17 modules |

| Runtime option | Webhooks | DB transactions | In-process jobs | Graceful shutdown | Verdict |
| --- | --- | --- | --- | --- | --- |
| Long-running Node.js container (`min-instances >= 1`, CPU always allocated) | Good | Good | Supported (short idempotent handlers) | `SIGTERM` 10s grace period | **Recommended** |
| Standard serverless functions | Cold starts | Good per invocation | Unreliable | Limited | Not recommended |
| Dedicated VM / PaaS / Kubernetes | Good | Good | Native | Strong | Alternative / overkill |

## 6. Official sources (accessed 2026-11-25)

- NestJS HTTP Adapters (`NodeAdapter`, `FastifyAdapter`, `ExpressAdapter`): `https://docs.nestjs.com/faq/http-adapter`
- NestJS File Upload (`@nestjs/platform-node` & Fastify): `https://docs.nestjs.com/techniques/file-upload`
- NestJS OpenAPI / Swagger: `https://docs.nestjs.com/openapi/introduction`
- NestJS Security (CORS, Rate Limiting): `https://docs.nestjs.com/security/cors` ; `https://docs.nestjs.com/security/rate-limiting`

## 7. Founder action and validation

- Approve/reject `ADR-003` (`FastifyAdapter` primary vs `NodeAdapter` on NestJS 12+).
- Pre-T3 spike & Category D validation: `rawBody: true` Razorpay HMAC verification, OpenAPI 3.1 export, Cloud Run `min-instances >= 1` + 10s `SIGTERM` shutdown drain, and DB pool behaviour.
