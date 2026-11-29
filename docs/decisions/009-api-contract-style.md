# ADR-009 — API Contract Style

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 (conditions apply) |
| Date | 2026-11-20 (revised 2026-11-25 in Phase 03.1.1; accepted 2026-11-25) |
| Decision owner | Founder / engineering |
| Approver | Founder |
| Related documents | `docs/33`, `docs/29`, `docs/54` |
| Supersedes | None |
| Superseded by | None |

## Context

Four independent Next.js applications (`www`, `shop`, `admin`, `locations`) and one backend (`services/api`) plus Razorpay webhooks need a stable, testable boundary. Phase 03.1.1 verified the exact NestJS + Zod + Standard Schema + OpenAPI 3.1 + TypeScript client-generation toolchain.

## Decision (Accepted 2026-11-25)

Adopt REST over HTTP (`/v1`) with **OpenAPI 3.1.0 as the authoritative contract source** under `packages/contracts` (`@bakinfy/contracts`), **`openapi-typescript`** for generated TypeScript request/response types consumed by `packages/api-client` (`@bakinfy/api-client`) and `services/api`, and **Zod** for runtime boundary validation. **tRPC** and **GraphQL** are rejected.

Mandatory conditions (founder-approved 2026-11-25; documentation-only — no packages or implementation authorized):
1. **Single authoritative spec:** `packages/contracts/openapi/openapi.yaml` (OpenAPI `3.1.0`) is the source of truth; generated TypeScript types come from `openapi-typescript` (no hand-copied cross-app DTOs).
2. **Strict `/v1` envelopes & safety rules:** Preserve `/v1` versioning, stable success/error envelopes (`docs/33` §2.1), Zod unknown-field stripping at boundaries, `Idempotency-Key` on order/payment/quote-conversion mutations, and `If-Match`/version concurrency checks on Admin edits.
3. **CI parity & drift gate:** CI `contract-check` must lint `openapi.yaml`, verify zero uncommitted drift in `openapi-typescript` generated types, compile `@bakinfy/contracts`, `@bakinfy/api-client`, all 4 apps, and `services/api`, and check backend DTO/Zod parity against the OpenAPI spec.
4. **Optional NestJS code-first spike rule:** If engineering later wants NestJS-side Swagger/OpenAPI emission, it must first pass a pre-T2/T3 spike (either upgrading to `zod>=4.2` + `nestjs-zod` v5 + `cleanupOpenApiDoc(..., { version: '3.1' })` or keeping YAML authoritative) without breaking `packages/contracts`.

**Toolchain finding (Phase 03.1.1):**
- `@nestjs/swagger` supports `DocumentBuilder().setOpenAPIVersion('3.1.0')` and native Standard Schema inspection (`~standard.jsonSchema`, implemented in **Zod v4.2+**).
- `nestjs-zod` (v5+) supports Zod v4 (`z.toJSONSchema()`) and Zod v3 (custom `zodV3ToOpenAPI`), **and requires `cleanupOpenApiDoc(doc, { version: '3.1' })`** to produce valid OpenAPI 3.1 output (raw `SwaggerModule.createDocument()` output is incomplete/broken without it).
- Because the repository's current workspace manifests declare `zod@^3.24.2` (Zod v3) and do not yet install `@nestjs/swagger` / `nestjs-zod`, **contract-first OpenAPI 3.1 YAML (`packages/contracts/openapi/openapi.yaml`) + `openapi-typescript` + Zod boundary validation** is adopted as the authoritative path (`docs/54`).

Accepted by the founder on 2026-11-25 (documentation-only; no dependencies or implementation authorized).

## Alternatives

| Option | Pros | Cons |
| --- | --- | --- |
| Contract-first OpenAPI 3.1 + `openapi-typescript` + Zod validation (recommended) | True OpenAPI 3.1 (JSON Schema 2020-12); zero framework coupling; works with any Zod version | Requires CI parity check between OpenAPI spec and Zod DTOs |
| Code-first NestJS + Zod v4.2+ + `nestjs-zod` + `cleanupOpenApiDoc(..., { version: '3.1' })` | Single-source DTO definitions in NestJS | Requires Zod >= 4.2 + `cleanupOpenApiDoc` post-processing; couples contract emission to NestJS |
| tRPC | Strong TS DX in single-repo apps | Couples clients to backend implementation; weak webhook/external boundary |
| GraphQL | Flexible queries | N+1, caching and auth complexity disproportionate to launch |

## Consequences

- `packages/contracts` owns the authoritative OpenAPI 3.1 specification and generated TypeScript types.
- CI validates OpenAPI 3.1 schema linting, `openapi-typescript` generation currency, and backend/frontend contract parity.
- Breaking changes require `/v2` or expand–contract migration; deprecation policy TBD.

## Security implications

Generated DTOs prevent accidental PII/secret leakage; stable error codes (`docs/33` §2.1); Zod validation strips unknown fields at boundaries.

## Phase 03.1.1 evidence (2026-11-25)

Verified via official NestJS OpenAPI docs (`https://docs.nestjs.com/openapi/introduction`), `nestjs-zod` docs (`https://www.npmjs.com/package/nestjs-zod`), and OpenAPI/Zod docs: `@nestjs/swagger` supports `.setOpenAPIVersion('3.1.0')` and Standard JSON Schema (`~standard.jsonSchema` in Zod v4.2+), while `nestjs-zod` requires `cleanupOpenApiDoc(doc, { version: '3.1' })` to emit valid OpenAPI 3.1 documents (and Zod v3 relies on custom `zodV3ToOpenAPI` translation with edge cases). `openapi-typescript` consumes OpenAPI 3.1 natively. **Accepted by the founder on 2026-11-25** with recorded conditions.

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Pending | Revised in Phase 03.1.1 (verified OpenAPI 3.1 + Zod v3/v4 + `cleanupOpenApiDoc` + `openapi-typescript` toolchain); awaiting founder decision |
| 2026-11-25 | Founder | Accepted | Option 1 (REST `/v1` + Contract-First OpenAPI 3.1.0 + `openapi-typescript` + Zod) approved with 4 conditions (single authoritative spec, `/v1` envelopes + idempotency/concurrency rules, CI `contract-check` drift & parity gate, optional NestJS code-first spike rule); tRPC and GraphQL rejected; documentation-only (no implementation authorized) |
