# 44 — Technical Implementation Roadmap

> Status: Phase 03 technical design (updated 2026-11-25 via ADR governance audit). `ADR-001` (**Accepted**, 2026-11-20) and `ADR-002`–`ADR-005`, `ADR-007`–`ADR-009` (**Accepted**, 2026-11-25; subject to recorded spikes, conditions, deferred private R2 uploads, and open technical validation gates) are approved with conditions; **`ADR-006` remains `Proposed`** (Supabase Auth selected for review; formal founder approval outstanding). **All open validation gates remain uncompleted and implementation permission is NOT granted.**

## 1. Sequencing principles

1. Contract and repository foundations precede feature work.
2. Backend modules and database are built before dependent frontend journeys.
3. Identity is ready before protected Admin/B2B flows.
4. Payments and orders are hardened before launch-facing checkout completion.
5. Admin and Locations can proceed in parallel after backend publication contracts exist.
6. Corporate is last among public apps because it is largely content-driven and can link to already-defined routes.
7. Every phase ends with tests, documentation updates and a founder approval gate.

## 2. Dependency-aware sequence

```mermaid
flowchart TD
  P1[Phase T0: Architecture approvals] --> P2[T1: Repository + tooling]
  P2 --> P3[T2: Design tokens + contracts]
  P3 --> P4[T3: DB + backend foundation]
  P4 --> P5[T4: Identity + access]
  P5 --> P6[T5: Catalogue + pricing]
  P6 --> P7[T6: Commerce B2C]
  P6 --> P8[T7: B2B + quotes]
  P4 --> P9[T8: Admin]
  P9 --> P10[T9: Locations]
  P7 --> P11[T10: Corporate]
  P7 --> P12[T11: Payments hardening]
  P8 --> P12
  P9 --> P12
  P10 --> P12
  P11 --> P12
  P12 --> P13[T12: Testing/security hardening]
  P13 --> P14[T13: Staging]
  P14 --> P15[T14: Production readiness]
```

Parallel opportunities: Admin (T8), Locations (T9) and Corporate (T10) can overlap once their backend contracts are stable; B2C (T6) and B2B (T7) share foundations but should be integrated carefully to avoid pricing/permission leakage.

## 3. Phase definitions

### T0 — Architecture approvals

| Field | Detail |
| --- | --- |
| Entry | Phase 03 report delivered |
| Deliverables | Formal founder decision on `ADR-006` (`ADR-002`–`005` & `007`–`009` accepted with conditions 2026-11-25); unresolved technical validation gates & Category C/D list |
| Dependencies | Founder review |
| Acceptance | Each ADR explicitly Accepted/Rejected/Proposed; no silent approval |
| Tests | Documentation validation |
| Exit | Implementation authorisation for T1 only |
| Gate | Founder approval required |

### T1 — Repository and tooling foundation

| Field | Detail |
| --- | --- |
| Entry | ADR-002 accepted |
| Deliverables | Workspace manifests, app/service/package shells, turbo tasks, tsconfig base, lint/test scripts |
| Dependencies | T0 |
| Acceptance | Four apps + backend build independently; no cross-app imports; no secrets |
| Tests | Build/lint/typecheck per unit; dependency graph check |
| Exit | CI skeleton green |
| Gate | Founder/engineering approval |

### T2 — Shared design-system and contracts

| Field | Detail |
| --- | --- |
| Entry | T1 |
| Deliverables | Design tokens, UI primitives, OpenAPI contract, generated types, validation schemas |
| Dependencies | T1 |
| Acceptance | All apps import shared packages; visual smoke matches current placeholder tokens |
| Tests | Contract build, component smoke, accessibility baseline |
| Exit | Visual + contract baseline approved |

### T3 — Database and backend foundation

| Field | Detail |
| --- | --- |
| Entry | `ADR-003`/`004`/`005`/`008` accepted with conditions; `ADR-003` pre-T3 spike, `ADR-005` conditions, Supavisor/Prisma & Cloud Run/Worker validation gates passed, and implementation authorization granted |
| Deliverables | Backend service skeleton, module boundaries, migrations for core identity/catalogue tables, job runner base |
| Dependencies | T0/T2 |
| Acceptance | One DB; module ownership enforced; expand-contract migration policy; health endpoint |
| Tests | Repository/constraint tests; module boundary tests |
| Exit | Backend foundation deployed to local/preview |

### T4 — Identity and access

| Field | Detail |
| --- | --- |
| Entry | Formal founder approval of **`ADR-006` (`Proposed`)** + 7 conditions & 7 pre-T4 validation tests passed (`docs/50`, `docs/60`, `docs/61`) |
| Deliverables | Supabase Auth integration (Email OTP / Magic Link, Google OAuth, Phone OTP, Admin TOTP MFA `aal2`; no password login — `ADR-006` Proposed), NestJS JWKS verification & PostgreSQL role/membership guards (`staff_roles`, `business_members`), host-scoped `__Host-` BFF sessions (with refresh mutex + Admin `shouldCreateUser: false` + revocation), capability tokens, permission model |
| Dependencies | T3 |
| Acceptance | Host-scoped Commerce and Admin `__Host-` session separation enforced (Corporate and Locations anonymous); Admin `aal2` MFA enforced; no blanket cookie, `localStorage` tokens, or URL tokens; guest/quote capabilities work |
| Tests | Session isolation, IDOR, role/host escalation, `aal2` enforcement, revocation |
| Exit | Auth foundation approved |

### T5 — Catalogue and pricing

| Field | Detail |
| --- | --- |
| Entry | T4 |
| Deliverables | Categories, products, variants, media metadata, price resolver, admin price mutations |
| Dependencies | T3/T4 |
| Acceptance | Published/channel visibility correct; price precedence confirmed; no invention |
| Tests | Pricing unit, visibility integration, cache invalidation |
| Exit | Catalogue ready for commerce |

### T6 — Commerce B2C

| Field | Detail |
| --- | --- |
| Entry | T5 |
| Deliverables | Shop/category/product/search, cart, checkout, slots, order creation, guest access |
| Dependencies | T5 |
| Acceptance | Browse→cart→checkout works with real data only; idempotent order creation |
| Tests | P0-SF/B2C journeys, slot validation, access denial |
| Exit | B2C foundation complete |

### T7 — B2B and quotations

| Field | Detail |
| --- | --- |
| Entry | T5/T6 foundations |
| Deliverables | Applications, verification, protected catalogue, MOQ/tiers/overrides, bulk cart, quotes, repeat orders |
| Dependencies | T5/T6 |
| Acceptance | Approved membership enforced; tenant isolation; no price leak; precedence correct |
| Tests | B2B E2E, quote lifecycle, tenant isolation |
| Exit | B2B foundation complete |

### T8 — Admin application

| Field | Detail |
| --- | --- |
| Entry | T3/T4; product/order contracts stable |
| Deliverables | Root-level routes, role-gated modules, audit, publishing flows, 320px support |
| Dependencies | T3/T4 |
| Acceptance | All P0 admin operations work; no public registration; payment state read-only |
| Tests | Admin E2E, permission matrix, accessibility/responsive |
| Exit | Operations usable in staging |

### T9 — Locations application

| Field | Detail |
| --- | --- |
| Entry | T3; location publication contract stable |
| Deliverables | Public directory/outlet/city pages, Admin location editor, publication propagation |
| Dependencies | T3/T8 |
| Acceptance | Published-only; classification; no invented facts; no delivery promise |
| Tests | P0-LOC journeys, publication/propagation, SEO |
| Exit | Locations ready |

### T10 — Corporate application

| Field | Detail |
| --- | --- |
| Entry | T2; content contract stable |
| Deliverables | Homepage/company/kitchen/contact/FAQ/policies; canonical cross-links |
| Dependencies | T2; links to T6/T7/T9 routes |
| Acceptance | No commerce state; approved content only; canonical links correct |
| Tests | Content E2E, SEO, accessibility |
| Exit | Corporate ready |

### T11 — Payments hardening

| Field | Detail |
| --- | --- |
| Entry | T6/T7/T8 and sandbox account access |
| Deliverables | Razorpay sandbox integration, webhook inbox, idempotency, reconciliation, refund scaffolding gated by policy |
| Dependencies | Payment account access; ADR decisions |
| Acceptance | Five payment scenarios tested; no redirect-only confirmation |
| Tests | Success/failure/duplicate/retry/refund, signature mismatch |
| Exit | Sandbox verification passed; production config separately approved |

### T12 — Testing and security hardening

| Field | Detail |
| --- | --- |
| Entry | All P0 app flows present |
| Deliverables | Full unit/integration/contract/E2E/security/performance suites |
| Dependencies | T6–T11 |
| Acceptance | No critical/high security finding; AC/T/SC pass |
| Tests | Full suite |
| Exit | Release candidate |

### T13 — Staging

| Field | Detail |
| --- | --- |
| Entry | T12 green |
| Deliverables | Four staging hosts, backend staging, synthetic data, cross-app smoke |
| Dependencies | Hosting approval |
| Acceptance | Independent deploys/rollbacks; preview security; contract compatibility |
| Tests | Staging E2E, rollback drill, backup restore |
| Exit | Staging sign-off |

### T14 — Production readiness

| Field | Detail |
| --- | --- |
| Entry | T13 + commercial/policy values approved |
| Deliverables | Production DNS/TLS, secrets, monitoring, runbooks, support process |
| Dependencies | Founder launch gate |
| Acceptance | All release gates in `docs/11` and `docs/12` pass |
| Tests | Production smoke, backup verification, incident drill |
| Exit | Founder authorises launch (separate from this roadmap) |

## 4. Workstream categories

- **Architecture prerequisites:** T0, T1.
- **Engineering foundations:** T2, T3, T4.
- **P0 feature implementation:** T5–T10.
- **Integration hardening:** T11–T13.
- **Release:** T14.
- **P1 enhancements:** coupons, advanced notifications, saved addresses, advanced capacity allocation, richer reporting.
- **Future expansion:** franchise/partner apps, advanced mapping/filtering/analytics, multi-outlet routing, separate worker, service extraction.

## 5. ADR register

| ADR | Title | Status |
| --- | --- | --- |
| 000 | ADR template | Template |
| 001 | Four-application UDE | Accepted |
| 002 | Monorepo and package manager | Accepted (2026-11-25) |
| 003 | Backend runtime and framework | Accepted (2026-11-25; pre-T3 spike required) |
| 004 | Data access and ORM | Accepted (2026-11-25) |
| 005 | Background job execution | Accepted (2026-11-25; conditions apply) |
| 006 | Identity provider and sessions | **Proposed** (Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations outstanding) |
| 007 | Storage and media provider | Accepted (2026-11-25; conditions & private uploads deferred) |
| 008 | Hosting and deployment | Accepted (2026-11-25; 6 conditions & 6 open validation gates; implementation NOT authorized) |
| 009 | API contract style | Accepted (2026-11-25; 4 conditions) |

No proposed ADR may be treated as approved without founder decision.

## 6. Related documents

- `docs/28`, `docs/29`–`docs/43`, `docs/45`, `docs/60`, `docs/61` (`Architecture Validation Master Checklist`)
