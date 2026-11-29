# 47 — Monorepo and Tooling Decision

> Status: Phase 03.1 decision record for ADR-002. **ADR-002 (Option B — Turborepo + pnpm) is Accepted (2026-11-25)**, with **npm workspaces** retained as the documented fallback and **Nx rejected**.

## 1. Recommendation

Recommend **Turborepo + pnpm** for the BAKINFY monorepo. Use **npm workspaces** as the fallback if the founder rejects pnpm. **Nx is not recommended** for launch.

## 2. Options and evidence

| Criterion | Turborepo + pnpm | npm workspaces | Nx |
| --- | --- | --- | --- |
| Next.js 16 compatibility | Independent app builds; per-app config | Works but manual scripts | Works, heavier plugin system |
| Package manager | pnpm strict symlinks, faster warm installs, fewer phantom deps | Hoisted flat tree; phantom deps easier | Depends on package manager |
| Task orchestration | Hash-based task graph, local/remote cache | None built in | Strong graph, more configuration |
| Independent deploys | `--filter=corporate#build` etc. | Manual workspace commands | Targets available but more abstraction |
| TypeScript | Shared base config, workspace packages | Works, less strict resolution | Project graph plus plugins |
| Shared packages | First-class `workspace:*` | Supported but less strict | Supported |
| Build caching | Local cache by default; remote optional | None | Local/remote cache |
| Solo-founder DX | More tools initially, strong guardrails later | Lowest setup cost | Highest learning/config cost |
| Lockfile stability | Single `pnpm-lock.yaml`; strict | Existing `package-lock.json` | Depends on package manager |
| Supply chain | Strict dependency boundaries reduce accidental imports | Hoisting can hide undeclared deps | Similar to chosen package manager |

Turborepo's official docs confirm it is built on package-manager workspaces, does not manage dependencies itself, supports pnpm 8+, and recommends `pnpm-workspace.yaml` plus a package-manager declaration. Official docs also confirm dependencies should be installed where used, with only repository tools at the root.

## 3. Workspace structure (`ADR-002`, Accepted 2026-11-25)

```text
bakinfy/
├── apps/
│   ├── corporate/
│   ├── commerce/
│   ├── admin/
│   └── locations/
├── services/
│   └── api/
├── packages/
│   ├── ui/                 shared accessible primitives
│   ├── design-tokens/      tokens and icon primitives
│   ├── contracts/          OpenAPI 3.1 + generated types
│   ├── validation/         Zod schemas safe for boundary validation
│   ├── api-client/         server-only typed backend client
│   ├── auth/               server-only audience/session helpers
│   ├── database/           server-only Prisma client + repositories
│   ├── config/             tsconfig/eslint/tailwind/test config
│   └── utilities/          pure formatting/date/money helpers
├── docs/
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
└── README.md
```

## 4. Package necessity audit

| Package | Necessary? | Reason |
| --- | --- | --- |
| `ui` | Yes | Prevents four copies of accessible primitives |
| `design-tokens` | Yes | Single source of tokens across four apps |
| `contracts` | Yes | Shared OpenAPI 3.1 spec, generated types, and error codes |
| `validation` | Yes | Shared boundary schemas |
| `api-client` | Yes | Server-only typed calls to backend |
| `auth` | Yes | Audience and session helpers; server-only |
| `database` | Yes | Prisma client and repositories; backend-only |
| `config` | Yes | Avoid duplicated tsconfig/eslint/test config |
| `utilities` | Yes, small | Pure helpers; keep tiny to avoid becoming a dumping ground |

The workspace adopts these nine packages directly (without a separate `packages/types` package, keeping shared contract types in `packages/contracts`).

## 5. Dependency boundaries

```mermaid
flowchart TB
  Corporate[corporate app] --> Safe[browser-safe packages: ui, design-tokens, contracts, validation, utilities]
  Commerce[commerce app] --> Safe
  Admin[admin app] --> Safe
  Locations[locations app] --> Safe
  Corporate --> ServerHelpers[server-only: api-client, auth]
  Commerce --> ServerHelpers
  Admin --> ServerHelpers
  Locations --> ServerHelpers
  Backend[services/api] --> Contracts[contracts, validation, utilities]
  Backend --> DB[database, auth]
  Safe --> NoServer[Never imports database/auth server entries]
```

Rules:

- Apps never import other apps.
- Browser bundles never import `database`, `auth`, backend modules or provider secrets.
- `ui` never imports business logic.
- Backend never imports UI packages.
- Circular dependencies are blocked in CI.

## 6. CI/task impact

Proposed Turbo tasks: `build`, `lint`, `typecheck`, `test`, `contract-check`, `dev`. Pull requests run affected tasks only. Independent deployments use per-app filter commands. Remote caching can be deferred until build times justify it.

## 7. Trade-offs and founder action

- **Gains:** enforceable boundaries, faster affected builds, strict deps.
- **Costs:** pnpm migration, new lockfile, extra tooling.
- **Risk:** solo-founder learning curve; mitigated by documented commands and npm fallback.
- **Founder decision:** **Accepted on 2026-11-25** (`ADR-002`, Option B — Turborepo + pnpm; npm workspaces fallback retained; Nx rejected).
