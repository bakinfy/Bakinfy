# 29 — Repository and Package Architecture

> Status: Phase 03 technical design (aligned 2026-11-25 with `ADR-001`–`ADR-009` **[Accepted with conditions]**). Monorepo tooling (`ADR-002`) and API contracts (`ADR-009`) are approved; **all pre-implementation validation gates remain open and app feature, database, auth, storage, hosting, and payment implementation authorization is NOT GRANTED**.

## 1. Purpose

This document defines the target repository structure for four independently deployable Next.js applications, one backend service (`services/api`), and nine shared internal packages. It is the technical companion to `ADR-001` (accepted 2026-11-20) and `ADR-002` (accepted 2026-11-25).

## 2. Historical Phase 03 repository audit snapshot (pre-scaffold)

> Note: The table below preserves the initial pre-scaffold audit before `ADR-002` workspace shells were added. See `docs/46` §2 for the updated 2026-11-25 repository baseline (`apps/*`, `packages/*`, `services/api`).

| Area | Actual state |
| --- | --- |
| Root files | `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `README.md`, `AGENTS.md`, `.gitignore` |
| Application | Single root `app/` with `layout.tsx`, `page.tsx`, `globals.css`; no `src/` |
| Dependencies | `next@16.4.6`, `react@19.3.0`, `react-dom@19.3.0`, `tailwindcss@4.3.3`, `@tailwindcss/turbopack@4.3.3`, `eslint@^9`, `eslint-config-next@16.4.6`, `typescript@^5`, `@types/*` |
| Scripts | `dev`, `build`, `start`, `lint` only; no typecheck, test, format or CI script |
| Config | `cacheComponents: true`, `partialPrefetching: true`, Turbopack CSS rule, `experimental.agentFeedback: true` |
| TypeScript | Strict, `noEmit`, bundler resolution, `@/*` alias, generated `.next/types` included |
| Tests/CI | None configured |
| Env files | None present; `.gitignore` ignores `.env*` |
| Git | Uncommitted modifications in `AGENTS.md`, `README.md`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`; `docs/` and founder pack untracked |
| Reusable | Root app shell, design tokens in `app/globals.css`, Next/Tailwind config, ESLint flat config |
| Tech debt | Placeholder public assets from `create-next-app`; marketing tagline in placeholder page is provisional; no domain modules, server boundary, tests, CI, env examples |

No existing uncommitted work is to be reverted or overwritten during Phase 03 documentation.

## 3. Monorepo decision (`ADR-002`, Accepted 2026-11-25)

Adopted **Turborepo + pnpm** (`ADR-002`, **Accepted** 2026-11-25). Turborepo is a task orchestrator on top of package-manager workspaces; pnpm supplies dependency resolution and linking. Official Turborepo documentation confirms that Turborepo does not manage dependencies itself, that workspaces are declared with `pnpm-workspace.yaml`, and that pnpm 8+ is supported. **npm workspaces** remains the documented fallback.

### 3.1 Comparison

| Dimension | Turborepo + pnpm | npm workspaces |
| --- | --- | --- |
| Developer experience | One `turbo` task graph; per-app filters; consistent scripts | Familiar, fewer tools, but no task graph or cache |
| Package management | Strict symlinked store; fewer phantom dependencies; faster warm installs | Hoisted flat tree; phantom dependencies easier; slower installs |
| TypeScript | Shared `tsconfig` base; `workspace:*` type packages; project references optional | Works, but less strict resolution |
| Shared UI/design | First-class packages consumed via explicit exports | Works; boundary enforcement manual |
| Next.js 16 | Compatible with independent app builds; each app owns its Next config | Compatible; each app builds independently with manual scripts |
| Independent deployment | `--filter=corporate#build` etc.; deploy artifacts per app | Requires custom workspace commands |
| Build caching | Local/remote hash-based task cache | No built-in task cache |
| Local dev | `turbo dev` can run selected apps; port assignment explicit | Manual per-workspace scripts |
| CI/CD | Affected-project checks, cached builds, per-app gates | Manual path filters and scripts |
| Dependency upgrades | `pnpm -r up`, syncpack optional | `npm install --workspaces` |
| Solo-founder maintenance | More tooling to learn; strong guardrails once configured | Lowest setup cost; more manual discipline |
| Long-term scalability | Better fit for four apps + backend + many packages | Adequate but weaker boundaries |

### 3.2 Approved directory structure (`ADR-002`)

```mermaid
flowchart TB
  Root[Repo root] --> Apps[apps/]
  Root --> Packages[packages/]
  Root --> Services[services/]
  Root --> Docs[docs/]
  Apps --> Corporate[corporate - www]
  Apps --> Commerce[commerce - shop]
  Apps --> Admin[admin - admin]
  Apps --> Locations[locations - locations]
  Packages --> SharedUI[ui + design-tokens]
  Packages --> Contracts[contracts]
  Packages --> Core[validation + utilities + config]
  Packages --> ServerOnly[api-client + database + auth]
  Services --> Api[services/api modular monolith]
  Corporate --> SharedUI
  Commerce --> SharedUI
  Commerce --> Contracts
  Admin --> SharedUI
  Admin --> Contracts
  Locations --> SharedUI
  Locations --> Contracts
  Api --> Contracts
  Api --> ServerOnly
```

```text
bakinfy/
├── apps/
│   ├── corporate/
│   ├── commerce/
│   ├── admin/
│   └── locations/
├── packages/
│   ├── ui/
│   ├── design-tokens/
│   ├── database/
│   ├── auth/
│   ├── api-client/
│   ├── contracts/
│   ├── validation/
│   ├── config/
│   └── utilities/
├── services/
│   └── api/
├── docs/
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
└── README.md
```

The workspace scaffold (`apps/*`, `packages/*`, `services/api`) exists as empty shells alongside the preserved legacy root `app/` placeholder (`docs/46` §2); no domain implementation, DB schema, auth or deployment exists.

## 4. Package responsibilities and import rules

| Package | Purpose | May be imported by | Browser-safe? | Notes |
| --- | --- | --- | --- | --- |
| `@bakinfy/design-tokens` | Tokens, type scale, spacing, icons, motion tokens | All apps, `ui` | Yes | No business logic |
| `@bakinfy/ui` | Accessible UI primitives and approved shared components | All apps | Yes | Consumes `@bakinfy/design-tokens` only; no pricing/auth/order logic |
| `@bakinfy/contracts` | OpenAPI 3.1 document, generated request/response types, shared DTOs, error codes | All apps, `@bakinfy/api` | Yes (types only) | No runtime secrets; generated code reviewed (`ADR-009` Accepted 2026-11-25) |
| `@bakinfy/validation` | Zod schemas safe for boundary validation | Apps, `@bakinfy/api` | Yes | Shared field rules only; no business invariants |
| `@bakinfy/api-client` | Typed fetch client for backend endpoints | App server code only | No (server-only entry) | Must not be imported into Client Components |
| `@bakinfy/auth` | Audience constants, session helpers, permission shape | App server code, `@bakinfy/api` | No | No private keys or provider secrets |
| `@bakinfy/database` | Prisma client, repositories, transaction helpers | `@bakinfy/api` only | No | `server-only` guard; never bundled into apps (`ADR-004` Accepted) |
| `@bakinfy/config` | Shared TS/ESLint/Tailwind/test config | Build-time only | N/A | No runtime code |
| `@bakinfy/utilities` | Pure formatting/date/money helpers | All apps, `@bakinfy/api` | Yes | No I/O, no secrets, no domain rules |

### 4.1 Dependency direction

```text
apps/*            → ui, design-tokens, contracts, validation, api-client(server), auth(server), config, utilities
services/api      → contracts, validation, database, auth, config, utilities
packages/ui       → design-tokens, utilities(pure)
packages/database → config
```

Prohibited:

- `apps/*` importing another `apps/*` source.
- Any browser bundle importing `@bakinfy/database`, `@bakinfy/auth` server entry, `@bakinfy/api` modules, or provider credentials.
- `@bakinfy/ui` importing business modules or backend packages.
- `@bakinfy/api` importing Next.js UI packages.
- Circular package dependencies. CI must run a dependency-graph check.

### 4.2 Export control

Each package exposes a single `index.ts` barrel with explicit named exports. Internal files use package-relative imports only. `package.json` `exports` restricts public entry points:

- `.` — safe/public API.
- `./server` — server-only entry where needed, guarded by `import "server-only"`.
- Deep imports are blocked.

## 5. Backend as a standalone deployable

The backend is a **standalone service** under `services/api` (`@bakinfy/api`), not a Next.js route group and not a shared package (`ADR-003`, Accepted 2026-11-25 subject to pre-T3 spike). It owns business logic, persistence and integrations. It imports shared contract/validation packages but does not import UI packages. It exposes a versioned HTTP API (`/v1`) to application server layers.

Shared server-side business logic belongs in backend modules (`docs/31`), never in a frontend app or a UI package. The only permitted shared code is contracts, validation schemas, pure helpers and server-side client helpers that do not contain business decisions.

## 6. Repository migration principles

1. Keep the current root `app/` foundation intact until a target app owns its routes and rollback is proven.
2. Maintain workspace manifests and the nine approved shared packages (`ADR-002` Accepted).
3. Move design tokens into `@bakinfy/design-tokens`; preserve visual output.
4. Keep app shells at health/foundation level until pre-implementation validation gates pass and explicit founder implementation authorization is granted.
5. Do not begin backend/DB/infra provisioning (`services/api`, Supabase, Cloud Run, Cloudflare Workers, R2, Vercel projects) until `ADR-003`/`004`/`005`/`008`/`009` validation gates pass and implementation authorization is granted.
6. Add CI per affected project (`docs/55`).
7. Retire the root app only after the new app owns `/` and rollback is verified.

## 7. Verification gates

- `pnpm-workspace.yaml` (or approved fallback) lists `apps/*`, `packages/*` and `services/*` where applicable.
- Every package has a `package.json` with explicit name, version and exports.
- Dependency graph has no cycles.
- No app imports another app.
- No browser bundle contains database/client secrets.
- Each app builds independently with a filter command.
- Contract types build before consuming apps.

## 8. Related documents

- `ADR-001`, `ADR-002`
- `docs/30` — Application technical specifications
- `docs/31` — Backend modular architecture
- `docs/33` — API architecture and contracts
- `docs/44` — Technical implementation roadmap
