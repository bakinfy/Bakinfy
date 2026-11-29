# 54 — API Contract and Type-Generation Decision

> Status: Phase 03.1.1 decision record for ADR-009 (revised and **Accepted** 2026-11-25 with conditions; implementation not authorized).

> **Change note (2026-11-25 — Phase 03.1.1 & Founder Approval):** Audited actual NestJS + Zod + Standard Schema + OpenAPI 3.1 + `nestjs-zod` + `openapi-typescript` compatibility; documented `cleanupOpenApiDoc` requirement, Zod v3 vs Zod v4.2+ differences against the repo's current `zod@^3.24.2` dependency, and authoritative contract-first workflow. **Accepted by founder on 2026-11-25** with 4 conditions (tRPC & GraphQL rejected).

## 1. Approved decision (`ADR-009`, Accepted 2026-11-25)

Adopt **REST over HTTP (`/v1`) with OpenAPI 3.1.0 as the authoritative contract (`packages/contracts/openapi/openapi.yaml`)**, **`openapi-typescript`** for generating TypeScript request/response types, and **Zod** for runtime boundary validation in both `packages/api-client` / app Server Actions and `services/api` (subject to the 4 conditions in `ADR-009`; documentation-only, no dependencies or implementation authorized).

## 2. OpenAPI 3.1 + Zod + NestJS compatibility findings (verified 2026-11-25)

Phase 03.1 previously claimed `@nestjs/swagger` and Zod Standard Schema support OpenAPI generation without documenting version boundaries or OpenAPI 3.1 caveats. Direct verification shows:

1. **`@nestjs/swagger` OpenAPI 3.1.0 support (`https://docs.nestjs.com/openapi/introduction`):**
   - `DocumentBuilder` supports `.setOpenAPIVersion('3.1.0')`.
   - `@nestjs/swagger` natively supports libraries implementing the **Standard JSON Schema** extension (`~standard.jsonSchema`), which **requires Zod v4.2+** (or supplying a custom `standardSchemaConverter` in `SwaggerDocumentOptions`).
2. **`nestjs-zod` OpenAPI 3.1 generation (`https://www.npmjs.com/package/nestjs-zod`):**
   - `nestjs-zod` (v5+) uses Zod v4's native `z.toJSONSchema()` when paired with Zod v4, or a custom `zodV3ToOpenAPI` translator for Zod v3 (which has edge-case limitations on complex refinements/transforms).
   - **Mandatory post-processing limitation:** Raw `SwaggerModule.createDocument(app, config)` output is **not** valid OpenAPI 3.1 on its own when using `nestjs-zod` — you **must** run `cleanupOpenApiDoc(document, { version: '3.1' })` or schema `$ref`s and nullable/union types break.
   - Proprietary helpers from older versions (`z.password()`, `z.dateString()`) were dropped in v5.
3. **Current repository constraint:**
   - Existing manifests (`packages/validation/package.json`, `packages/contracts/package.json`) currently declare **`"zod": "^3.24.2"`** (Zod v3) and do not yet install `@nestjs/swagger` or `nestjs-zod`.
   - Therefore, claiming out-of-the-box NestJS Standard Schema → OpenAPI 3.1 generation on the current repo dependencies would be inaccurate without either upgrading to **Zod v4.2+ + `nestjs-zod` v5 + `cleanupOpenApiDoc(..., { version: '3.1' })`** or adopting contract-first YAML.
4. **TypeScript generation (`openapi-typescript`):**
   - `openapi-typescript` natively parses **OpenAPI 3.1.0** (full JSON Schema Draft 2020-12 alignment, native `type: ["string", "null"]`, clean unions) from static YAML/JSON files without requiring a running NestJS server.

## 3. Toolchain strategy & ownership

| Component | Recommended tool / version | Role |
| --- | --- | --- |
| Authoritative spec | OpenAPI 3.1.0 YAML (`packages/contracts/openapi/openapi.yaml`) | Single source of truth owned by `@bakinfy/contracts` |
| TypeScript generator | `openapi-typescript` (devDependency in `@bakinfy/contracts`) | Generates `src/generated/api-types.ts` directly from `openapi.yaml` |
| Boundary runtime validation | `zod` (`^3.24.2` currently, or upgrade to `^4.2` in T2) | Validates HTTP payloads, Server Action inputs, and API client responses |
| NestJS docs / runtime pipe (optional spike) | `@nestjs/swagger` + `nestjs-zod` v5 + `cleanupOpenApiDoc(..., { version: '3.1' })` | If NestJS code-level validation/Swagger UI is desired alongside contract-first diffing |
| Server-only client | `@bakinfy/api-client` (`./server`) | Typed `fetch` wrapper guarded by `import "server-only"` |

```mermaid
flowchart TB
  Spec[OpenAPI 3.1.0 YAML in packages/contracts] --> Gen[openapi-typescript]
  Gen --> Types[Generated TS request/response types]
  Types --> Client[packages/api-client server-only]
  Types --> Backend[services/api handlers & DTOs]
  Zod[Zod boundary schemas] --> Backend
  Zod --> Actions[App Server Actions & API client response checks]
  Spec --> CI[CI: OpenAPI lint + generated-types diff + parity tests]
```

## 4. Contract rules & CI validation

- Version prefix `/v1`; breaking changes require `/v2` or expand–contract migration.
- Stable success `{ data, meta }` and error `{ error: { code, message, fieldErrors, details }, meta }` envelopes (`docs/33` §2.1).
- `Idempotency-Key` required on order, payment and quote-conversion mutations; `If-Match`/version on Admin concurrency-sensitive mutations.
- **CI `contract-check` gate:**
  1. Lint/validate `openapi.yaml` against OpenAPI 3.1.0 schema rules (e.g. Redocly CLI or Spectral).
  2. Re-run `openapi-typescript` in CI and fail if generated types have uncommitted drift.
  3. Compile `@bakinfy/contracts`, `@bakinfy/api-client`, all 4 apps, and `services/api`.
  4. Run contract parity tests ensuring NestJS endpoints/Zod schemas match the OpenAPI 3.1 response and error envelopes.

## 5. Limitations & fallback

- Maintaining `openapi.yaml` alongside Zod schemas introduces spec discipline overhead, mitigated by automated `openapi-typescript` checks and endpoint contract tests.
- If the founder prefers Zod-single-source generation inside NestJS later, upgrade `zod` to `>=4.2` + `nestjs-zod` v5 (`cleanupOpenApiDoc(..., { version: '3.1' })`) and run a reproducible validation spike before exporting `openapi.json` to `packages/contracts` (`openapi-typescript`).

## 6. Approval record & validation conditions

- **Accepted on 2026-11-25** (`ADR-009`): Option 1 (contract-first OpenAPI 3.1.0 + `openapi-typescript` + Zod) approved with 4 conditions (`openapi.yaml` single source of truth, strict `/v1` envelopes + `Idempotency-Key`/`If-Match` safety rules, CI `contract-check` drift/parity gate, and pre-T2/T3 spike if NestJS-side code-first emission is ever pursued); documentation-only (no dependencies or implementation authorized).
