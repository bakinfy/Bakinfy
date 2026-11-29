# 55 — CI, Testing and Quality Toolchain

> Status: Phase 03.1 recommendation. No CI workflow, test runner or dependency change has been created.

## 1. Recommended toolchain

| Layer | Tool | Status |
| --- | --- | --- |
| Unit/integration | Vitest | Proposed |
| Component | React Testing Library + user-event | Proposed |
| E2E | Playwright | Proposed |
| Accessibility | axe-core + manual keyboard/screen reader | Proposed |
| Contract | OpenAPI validator + generated type compile | Proposed |
| Security | npm/pnpm audit, secret scan, dependency review | Proposed |
| Lint/typecheck | Existing ESLint 9 + TypeScript strict | Existing |
| Formatting | Prettier (optional) | Proposed; not required for launch |
| CI | GitHub Actions | Proposed |

## 2. CI strategy

```mermaid
flowchart LR
  PR[Pull request] --> Changed[Detect affected projects]
  Changed --> Lint[lint + typecheck]
  Changed --> Unit[unit + integration]
  Changed --> Contract[contract validation]
  Changed --> Build[affected builds]
  Build --> Preview[preview deployments]
  Preview --> E2E[E2E + a11y on critical flows]
  E2E --> Approve[deployment approval]
```

Pull-request gates:

1. Install from lockfile.
2. `turbo run lint typecheck --filter=...affected...`.
3. Unit/integration tests for affected backend and packages.
4. OpenAPI lint + generated type compile.
5. Affected app builds.
6. Dependency/secret scans.
7. Preview deployment for affected apps.
8. Playwright smoke on critical flows.
9. Required review and founder/owner approval for production.

## 3. Solo-founder workflow

- One PR per vertical slice; affected-project checks keep runs short.
- Shared packages require contract tests before consumers build.
- Preview URLs used for visual and manual checks.
- E2E suite split into `smoke` (every PR) and `full` (nightly/pre-release).
- Production deploy is manual approval, not automatic on merge.
- Rollback is a redeploy of the previous artefact.

## 4. Cost signal

GitHub Actions docs (accessed 2026-11-20) show free private-repo allowances: GitHub Free 2,000 minutes/month, Pro 3,000, Team 3,000; standard Linux 2-core runners currently billed at $0.006/minute beyond allowance; cache storage included 10 GB/repository. For this repository, affected builds should stay within free allowance initially. Sources: https://docs.github.com/en/billing/concepts/product-billing/github-actions and https://docs.github.com/en/billing/reference/actions-runner-pricing.

## 5. Quality gates

- No critical/high security finding.
- No failing P0 AC/T/SC case.
- Contract compatibility passes.
- Four app builds and backend build pass independently.
- Locations publication and price-precedence tests pass.
- Accessibility smoke passes at 320px and keyboard-only.

## 6. Founder action

Category A technical recommendation; founder approval recorded through implementation gate. No CI or dependency change is permitted until approval.
