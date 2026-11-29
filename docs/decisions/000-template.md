# ADR-000 — Decision title

> Copy this file to the next available number, for example `001-data-access-and-orm.md`.
> Do not record a TBD rule, price, MOQ, policy or provider as an accepted decision.

| Field | Value |
| --- | --- |
| Status | Proposed / Accepted / Rejected / Superseded / Deprecated |
| Date | YYYY-MM-DD |
| Decision owner | Name or role |
| Approver | Founder / delegated owner |
| Related requirements | P0-…, P0-… |
| Related documents | `docs/…`, `EXT-…` |
| Supersedes | ADR-… or None |
| Superseded by | ADR-… or None |

## Context

Describe the problem, the forces at play and why a decision is needed now. Include the affected users, channels, data and security boundaries. Link to the relevant PRD, architecture, data/API, UX and test sections.

State explicitly whether the decision is:

- **Confirmed** by the founder or an authoritative document.
- **Proposed** and awaiting approval.
- **TBD** and not safe to implement yet.

## Decision

State the chosen option in one or two direct sentences. Include scope and non-goals. If the decision is conditional, name the condition and the fallback.

## Options considered

| Option | Summary | Pros | Cons / risks | Verdict |
| --- | --- | --- | --- | --- |
| A |  |  |  | Selected / Rejected |
| B |  |  |  | Selected / Rejected |
| C |  |  |  | Selected / Rejected |

## Consequences

### Positive

- …

### Negative / trade-offs

- …

### Risks and mitigations

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
|  | Low / Medium / High | Low / Medium / High |  |  |

## Verification

Describe how the decision will be proven correct:

- Required tests or checks.
- Data constraints or migrations.
- Security or access-control checks.
- Manual review, accessibility or responsive checks.
- Rollback or recovery condition.

Do not claim verification until the command or review has actually run.

## Follow-up actions

| Action | Owner | Due or phase | Status |
| --- | --- | --- | --- |
| Update affected docs |  |  | Open |
| Add or update tests |  |  | Open |
| Update implementation |  |  | Open |

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| YYYY-MM-DD |  | Approved / Rejected / Changes requested |  |

## References

- Founder pack: `BAKINFY_Project_Documentation/docs/…`
- Root documentation: `docs/…`
- Traceability: `docs/14-requirements-traceability.md`
- External references: official framework/provider documentation, if applicable.

## Decision log discipline

- One decision per ADR.
- Record the decision that was actually made, not the preferred option.
- Preserve rejected options and their reasons.
- When a decision changes, mark the old ADR `Superseded` and link the replacement.
- Update affected requirements, architecture, data/API, UX and test documents in the same change.
- Never use this template to turn an unresolved commercial, legal or operational rule into an assumption.
