# ADR-002 — Monorepo Tooling and Package Manager

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 |
| Date | 2026-11-20 |
| Decision owner | Founder / engineering owner |
| Approver | Founder |
| Related requirements | Four independent Day-One applications, shared design tokens, typed contracts |
| Related documents | `docs/24`, `docs/25`, `docs/26`, `docs/28`, `docs/13`, `ADR-001` |
| Supersedes | None |
| Superseded by | None |

## Context

BAKINFY has four independent frontend applications and one shared modular-monolith backend. The repository currently contains one root Next.js application, npm and a root `package-lock.json`. A workspace model is needed so the four apps can build and deploy independently while sharing tokens, UI primitives and API contracts.

This ADR evaluates **Turborepo + pnpm** against **npm workspaces**. The founder approved the four applications and domains in `ADR-001` (2026-11-20) and accepted **Option B — Turborepo + pnpm** in this ADR on **2026-11-25** (with **Option A — npm workspaces** retained as the documented fallback).

## Options considered

### Option A — npm workspaces

Use Node/npm built-in workspaces with the existing `package-lock.json`; scripts run from the root or per workspace.

### Option B — Turborepo + pnpm

Use pnpm workspaces for dependency management and Turborepo for task orchestration, caching and affected-project pipelines.

## Comparison

| Dimension | npm workspaces | Turborepo + pnpm |
| --- | --- | --- |
| Developer experience | Familiar, no new package manager, lowest setup cost. Single lockfile already exists. | Extra tooling and pnpm install required, but `turbo dev/build/lint` gives clear per-app commands and consistent scripts. |
| Dependency handling | npm hoists by default; duplicate versions and phantom dependencies are easier to introduce. | pnpm uses a content-addressable store with strict symlinks; fewer phantom dependencies and faster installs after warm cache. Lockfile migration required. |
| Independent deployment | Achievable by running scripts in a specific workspace; no built-in affected-project graph. | First-class pipeline per app/service; `turbo run build --filter=...` supports independent builds and releases. |
| Shared packages | Works with `workspace:*`-style references in npm 7+, but less strict resolution. | `workspace:*` is first-class; pnpm's strictness makes package boundaries visible and reduces accidental cross-app imports. |
| Build and caching | No task-level cache; repeated builds of unchanged apps cost time. | Local and remote task caching with hash-based inputs; unchanged apps skip rebuilds. Remote cache is optional and can be deferred. |
| CI/CD | More manual path filters and script wiring; risk of rebuilding all apps for every change. | Affected-project selection and cached task results reduce CI time; clearer per-unit gates for lint, typecheck, build and contract checks. |
| Solo-founder maintenance | Lowest tool count and documentation burden; easiest to reason about during early work. | More moving parts and an extra lockfile migration, but task definitions are explicit and reduce custom CI scripts later. |
| Migration risk | Minimal; current npm setup continues. | One-time lockfile/package-manager migration; team and CI must adopt pnpm commands. |
| Fit for four apps + one backend | Adequate but discipline must be enforced manually. | Strong fit: explicit app/package boundaries and task graph match the UDE topology. |

## Decision

Adopt **Option B — Turborepo + pnpm**, with **Option A — npm workspaces** retained as the documented fallback if a migration blocker arises. Nx is rejected as excessive overhead for a solo founder (`docs/47`).

The decision is based on the four-app topology, independent deployment requirement, shared contract packages and CI need for affected-project builds. Accepted by the founder on 2026-11-25.

Target workspace layout:

```txt
apps/
  corporate/
  commerce/
  admin/
  locations/
services/
  api/
packages/
  design-tokens/
  ui/
  contracts/
  validation/
  api-client/
  auth/
  database/
  config/
  utilities/
docs/
```

Rules:

- Applications may import `packages/*`; they may not import each other.
- `services/api` may import `contracts` and pure utilities; it must not import Next.js UI packages.
- Shared UI contains no pricing, authorisation, payment or order logic.
- Package versions are explicit; breaking contract changes require coordinated tests and a versioned release.
- Turborepo tasks: `dev`, `lint`, `typecheck`, `build`, `test` (when a runner exists) and `contract-check`.

## Consequences

### Positive

- Clear, enforceable workspace boundaries matching the four application topology.
- Faster local and CI builds once caching is enabled.
- Strict dependency resolution reduces phantom-dependency bugs.
- Per-app deployment commands are explicit and auditable.

### Negative / trade-offs

- One-time migration from npm to pnpm and a new lockfile.
- Extra tooling for a solo founder to maintain.
- Remote caching and advanced CI features can be deferred; local caching alone is sufficient initially.

### Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| pnpm adoption slows early work | Medium | Medium | Keep npm-workspaces fallback; document exact commands before migration. |
| Cache hides stale outputs | Low | Medium | Hash all source/config inputs; contract checks and clean builds in release gates. |
| Shared packages become a dumping ground | Medium | Medium | Named owner per package; no business logic in UI/contracts packages. |
| CI complexity grows | Medium | Medium | Start with local cache; add remote cache only when build time justifies it. |

## Verification checklist

- Confirm four apps and one backend build independently.
- Confirm no cross-app source imports exist.
- Confirm generated contract types are consumed by all four apps.
- Confirm `turbo run lint/typecheck/build --filter=<unit>` works per deployment unit.
- Confirm rollback does not require rebuilding unrelated apps.
- Founder approval is recorded in the approval table below (`2026-11-25`).

## Phase 03.1 evidence

Official Turborepo documentation confirms Turborepo is a task orchestrator over package-manager workspaces, supports pnpm 8+, and recommends `pnpm-workspace.yaml` plus a package-manager declaration. Dependencies should be installed where used; only repository tools belong at the root. Comparison in `docs/47` supports Turborepo + pnpm, with npm workspaces as fallback and Nx rejected as excessive for a solo founder.

Recommended option Turborepo + pnpm (Option B) was accepted by the founder on 2026-11-25.

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | Turborepo + pnpm recommended; npm workspaces remains fallback |
| 2026-11-25 | Founder | Accepted | Option B (Turborepo + pnpm) approved; Option A (npm workspaces) kept as fallback; Nx rejected (`docs/47`) |

## References

- [ADR-001 — Four-application UDE](001-four-application-ude.md)
- [24 — Unified digital ecosystem architecture](../24-unified-digital-ecosystem-architecture.md)
- [26 — Shared services and API architecture](../26-shared-services-and-api-architecture.md)
- [28 — Ecosystem implementation roadmap](../28-ecosystem-implementation-roadmap.md)
