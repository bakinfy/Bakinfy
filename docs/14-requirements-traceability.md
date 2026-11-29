# 14 — Requirements Traceability & Reconciliation Record

> Status: Phase 02.1 documentation reconciliation completed 2026-11-19; UDE decision closure recorded 2026-11-20. Four hosts, four applications, the shared Commerce engine, dedicated Admin/Locations and root-level Admin routes are founder-approved; remaining technical choices are recommendations or unresolved. No product UI, backend, database migration, auth, payment integration, DNS or deployment is implemented. A minor wording reconciliation pass was performed 2026-11-24: stale pre-UDE status labels, Supabase-era provider references and pre-Phase-03.1 ADR decision text were aligned with `docs/47`–`docs/54`; no ID, count or decision changed.
>
> This document records the resolution of audit conflicts/gaps and maps every P0 requirement across product, journey, UX/IA, architecture, data, API, acceptance criterion and test case. Coverage is **documentation coverage**, not implementation status.

## 1. Source hierarchy and canonical set

The founder-supplied pack at `BAKINFY_Project_Documentation/` is the product source baseline. The single maintained documentation set is `docs/00–60` plus the decision records in `docs/decisions/`:

| Canonical doc | Purpose |
| --- | --- |
| `00-project-charter.md` | Business context, confirmed decisions, UDE direction, documentation baseline |
| `01-product-requirements.md` | 49 stable original P0 IDs + 4 founder-approved Locations P0 IDs |
| `02-information-architecture.md` | Canonical host-qualified route registry, navigation, layouts and component boundaries |
| `03-user-journeys.md` | B2C, B2B, custom-cake, quote, admin and Locations journeys with failure states |
| `04-ui-ux-design-specification.md` | Foundation visual language and per-application design ownership |
| `05-website-architecture.md` | Four-app frontend topology, modular backend, rendering, state and security architecture |
| `06-database-and-data-model.md` | One PostgreSQL database, entities, constraints, state machines, module/schema ownership |
| `07-api-and-integration-contracts.md` | Logical endpoint contracts, validation, idempotency, caching, service boundary |
| `08-admin-and-commerce-operations.md` | Admin modules, roles, fulfilment, order/quote, locations and audit operations |
| `09-security-privacy-and-compliance.md` | Application security, privacy, payment, admin and host-isolation checklist |
| `10-seo-content-and-analytics.md` | Per-host indexation, metadata, structured data, local SEO and analytics |
| `11-quality-assurance-and-testing.md` | AC/T catalogue, cross-cutting suites and supporting checks |
| `12-deployment-and-environments.md` | Environments, topology, DNS/TLS, CI, migrations, smoke tests and rollback |
| `13-open-decisions-and-assumptions.md` | Confirmed, proposed and TBD decisions; safe provisional defaults |
| `14-requirements-traceability.md` | This matrix and reconciliation record |
| `15-ui-ux-strategy.md` | Experience principles, persona/context model and cross-app strategy |
| `16-design-system.md` | Tokens, type, spacing, components and accessibility foundations |
| `17-page-wireframes.md` | 59 page/state specifications and route coverage check |
| `18-component-specifications.md` | 139 component specifications and composition rules |
| `19-interaction-and-state-specification.md` | 39 interactions, confirmed transition tables and prohibited patterns |
| `20-responsive-design-specification.md` | Breakpoints, grids, app-specific responsive behaviour |
| `21-accessibility-specification.md` | WCAG 2.2 AA requirements and application-specific obligations |
| `22-visual-assets-and-content-guide.md` | Media, iconography, copy and content governance |
| `23-ui-ux-acceptance-criteria.md` | UI/UX P0 acceptance map and cross-cutting design checks |
| `24-unified-digital-ecosystem-architecture.md` | Four-app architecture decision, context, principles and rejected alternatives |
| `25-application-boundaries-and-deployment.md` | Host/DNS model, application profiles, ownership and extension points |
| `26-shared-services-and-api-architecture.md` | Modules, table ownership, API classes, shared packages and invariants |
| `27-cross-subdomain-identity-and-security.md` | Audiences, host-scoped sessions, cookie rules, trust boundaries and tests |
| `28-ecosystem-implementation-roadmap.md` | Approval gates, phases, migration, release gates and rollback |
| `29-repository-and-package-architecture.md` | Phase 03 repository audit, monorepo comparison and package boundaries |
| `30-application-technical-specifications.md` | Per-frontend technical design and cross-app rules |
| `31-backend-modular-architecture.md` | Backend modules, ownership, invariants, events and failure behaviour |
| `32-database-logical-architecture.md` | Logical entities, constraints, ERD and data classes |
| `33-api-architecture-and-contracts.md` | REST/OpenAPI standards and endpoint inventory |
| `34-identity-and-authorization-design.md` | Audiences, sessions, capabilities and permission matrix |
| `35-commerce-and-pricing-engineering.md` | B2C/B2B commerce, price precedence, MOQ and inventory |
| `36-payment-architecture.md` | Razorpay lifecycle, webhooks, retries and reconciliation |
| `37-background-jobs-and-events.md` | Job runtime evaluation, outbox, retries and recovery |
| `38-storage-and-media-architecture.md` | Public/private media, upload and deletion workflows |
| `39-infrastructure-and-deployment-design.md` | Hosting/DNS options, topology and environment hosts |
| `40-environment-and-secrets-management.md` | Env ownership, examples, rotation and validation |
| `41-testing-and-quality-engineering.md` | Unit/integration/contract/E2E/security/performance strategy |
| `42-observability-and-operations.md` | Logs, metrics, audit, backup and incident response |
| `43-performance-and-security-engineering.md` | Provisional targets, caching, headers and resilience |
| `44-technical-implementation-roadmap.md` | Dependency-aware T0–T14 sequence and ADR register |
| `45-technical-traceability-and-gap-register.md` | Technical matrix, coverage totals and open gaps |
| `46-technical-decision-closure-overview.md` | Phase 03.1 scope, baseline, ADR statuses, source evidence |
| `47-monorepo-and-tooling-decision.md` | Monorepo/package-manager recommendation |
| `48-backend-framework-and-runtime-decision.md` | Backend framework/runtime recommendation |
| `49-database-and-orm-decision.md` | Database/ORM recommendation |
| `50-identity-provider-and-session-decision.md` | Identity provider/session recommendation |
| `51-background-jobs-and-execution-validation.md` | Job runtime validation and recommendation |
| `52-storage-and-media-provider-decision.md` | Storage/media recommendation |
| `53-hosting-and-deployment-decision.md` | Hosting/DNS/deployment recommendation |
| `54-api-contract-and-type-generation-decision.md` | API contract/type-generation recommendation |
| `55-ci-testing-and-quality-toolchain.md` | CI/testing toolchain recommendation |
| `56-observability-backup-and-operations.md` | Observability/backup baseline |
| `57-end-to-end-reference-stack.md` | Coherent stack and reference diagrams |
| `58-architecture-security-and-risk-review.md` | Architecture risk register |
| `59-technology-cost-and-operational-analysis.md` | Cost scenarios and assumptions |
| `60-founder-decision-register-and-implementation-readiness.md` | Decision matrix and readiness gate |
| `61-architecture-validation-master-checklist.md` | Consolidated Phase 03.2 validation register (`ADR-001`–`009`, Stages A/B/C, blockers, cost & business gaps) |
| `docs/decisions/001-four-application-ude.md` | Accepted ADR for the four-application UDE (2026-11-20) |
| `docs/decisions/002`–`005`, `007`–`009` | Accepted technical ADRs (2026-11-25; `ADR-003` pre-T3 spike, `ADR-005` 6 conditions, `ADR-007` conditions & deferred private uploads, `ADR-008` 6 conditions & 6 open validations, and `ADR-009` 4 conditions apply; implementation NOT authorized) |
| `docs/decisions/006` | **Proposed** technical ADR (Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations outstanding) |

## 2. Reconciliation status and counts

### 2.1 Verified baseline before this amendment

| Item | Baseline count |
| --- | ---: |
| P0 requirements | 49 |
| Primary acceptance criteria (`AC-*`) | 49 |
| Primary test cases (`T-*`) | 49 |
| Canonical routes | 56 |
| Page/state specifications | 53 |
| Components | 134 |
| Interactions | 35 |
| Supporting checks | 8 (`SC-01`–`SC-08`) |

Baseline route split: 15 public storefront + 10 B2C + 13 B2B + 18 Admin = 56. Baseline app audit: Corporate 9, Commerce 29, Admin 18. Phase 02.1 verification passed ID preservation, route coverage, page-spec coverage, 15 fields per page spec, local links and route sets.

### 2.2 Proposed post-amendment targets

| Item | Target count | Change |
| --- | ---: | --- |
| P0 requirements | 53 | +4 (`P0-LOC-01`–`04`) |
| Primary acceptance criteria | 53 | +4 (`AC-LOC-01`–`04`) |
| Primary test cases | 53 | +4 (`T-LOC-01`–`04`) |
| Canonical routes | 62 | +6 (4 Locations + 2 Admin location) |
| Page/state specifications | 59 | +6 (`PG-LOC-01`–`04`, `PG-ADM-18`–`19`) |
| Components | 139 | +5 (`CMP-131`–`135`) |
| Interactions | 39 | +4 (`IX-36`–`39`) |
| Supporting checks | 15 | +7 (`SC-09`–`SC-15`) |
| Applications | 4 | New explicit boundary (Corporate, Commerce, Admin, Locations) |

Post-amendment route split: Corporate 9, Commerce 29 (6 public commerce + 10 B2C + 13 B2B), Admin 20, Locations 4 = 62. Page-spec split: Corporate 6, Commerce 30, Admin 19, Locations 4 = 59. `/offers` and `/account/addresses` are P1 routes without P0 page specs. Custom-cake submitted state shares `/custom-cakes`; one policy page spec covers four policy routes.

No existing P0, AC, T, PG, CMP, IX or SC ID is renumbered, removed or weakened. New IDs are additive.

## 3. Route ownership audit

Every canonical route in `docs/02` is assigned to exactly one application. A route is identified by host + path.

| Application | Host | Routes | Owned groups |
| --- | --- | ---: | --- |
| Corporate | `www.bakinfy.com` | 9 | `/`, `/about`, `/our-kitchen`, `/contact`, `/faq`, 4 policy routes |
| Commerce | `shop.bakinfy.com` | 29 | Public catalogue (6), B2C (10), B2B (13) |
| Admin | `admin.bakinfy.com` | 20 | Protected operations including login and 2 location routes |
| Locations | `locations.bakinfy.com` | 4 | `/`, `/locations`, `/locations/[slug]`, `/city/[citySlug]` |
| **Total** |  | **62** | |

### 3.1 Conflict resolutions

| Conflict / gap in source material | Resolution | Status |
| --- | --- | --- |
| `/menu` vs `/shop` | `/shop` is canonical; `/menu` is retired. | CONFIRMED in Phase 02.1 |
| Order reference as sole access | Non-guessable public reference plus secure owner token and verified contact channel; number alone never authorises. | CONFIRMED |
| Admin quote `[id]` vs `[quoteId]` | `admin /quotes/[quoteId]` canonical; account/business quote routes also use `[quoteId]` on the Commerce host. | CONFIRMED |
| B2B route families | `/wholesale/*` for public/catalogue/cart/checkout; `/business/*` for dashboard/orders/quotes/profile. | CONFIRMED |
| Split checkout routes | Single `/checkout`; delivery date/time is an in-page step. | CONFIRMED |
| One app with `/admin` vs dedicated Admin | Four independent applications; Admin on `admin.bakinfy.com` with founder-approved root-level routes. No `/admin/*` alias or duplicate canonical route. | CONFIRMED |
| `/admin/*` vs root-level Admin paths | Root-level paths on the dedicated Admin host; existing IDs preserved; routes are host-qualified because paths collide with Commerce. | CONFIRMED |
| Seven subdomains vs four applications | Seven-subdomain proposal superseded; exactly four founder-approved hosts. `franchise`/`partners` are future only. | CONFIRMED |
| Locations as Corporate group vs separate app | Locations is a founder-approved separate Day-One public application. | CONFIRMED |
| Four databases vs one | One central PostgreSQL with module-owned tables. | RECOMMENDED |
| Blanket `.bakinfy.com` cookie | Host-scoped, audience-bound sessions; no blanket cookie. | RECOMMENDED |
| Careers/blog as Day-One routes | Reserved Corporate P1 namespaces; no empty route ships. | CONFIRMED as future expansion |
| `src/` founder-pack folder tree | Root App Router structure preserved now; target monorepo follows four-app boundary, not the copied template. | RECOMMENDED |
| Turborepo + pnpm adoption | Accepted in `ADR-002` (2026-11-25); npm workspaces is the fallback. | CONFIRMED |

## 4. Traceability matrix

Status `Documented` means documentation coverage only. `Documented*` marks a page/group where some content values remain TBD. `Proposed` in older rows is retained as historical provenance; Locations is now founder-approved and its detailed minimum scope is recorded in `docs/01` §3.

### 4.1 Public storefront / Corporate

| Product | Journey | UX/IA | Arch | Data | API | AC / T | App | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0-SF-01 Homepage | 03 §2 | 02 §1.2/§4 | 05 §6/§14; 25 §3.1 | 06 §3 content_pages/homepage_sections | 07 §3/§10 | AC-SF-01 / T-SF-01 | Corporate | Documented* |
| P0-SF-02 Shop catalogue | 03 §2 | 02 §1.3/§4 | 05 §9; 25 §3.2 | 06 §3 products/categories | 07 §3 | AC-SF-02 / T-SF-02 | Commerce | Documented |
| P0-SF-03 Category pages | 03 §2 | 02 §1.3/§4 | 05 §9 | 06 §3 | 07 §3 | AC-SF-03 / T-SF-03 | Commerce | Documented |
| P0-SF-04 Product detail | 03 §2 | 02 §4 | 05 §9 | 06 §3 products/variants/media | 07 §3 | AC-SF-04 / T-SF-04 | Commerce | Documented |
| P0-SF-05 Search | 03 §3 | 02 §1.3/§4 | 05 §9 | 06 §12 | 07 §3 | AC-SF-05 / T-SF-05 | Commerce | Documented* |
| P0-SF-06 About | 03 §2 | 02 §1.2 | 05 §14; 25 §3.1 | 06 §3 content_pages | 07 §3 | AC-SF-06 / T-SF-06 | Corporate | Documented* |
| P0-SF-07 Contact | 03 §2 | 02 §1.2/§2 | 05 §14 | 06 §9 settings/notifications | 07 §3 | AC-SF-07 / T-SF-07 | Corporate | Documented* |
| P0-SF-08 FAQ | 03 §2 | 02 §1.2 | 05 §14 | 06 §3 content_pages | 07 §3 | AC-SF-08 / T-SF-08 | Corporate | Documented* |
| P0-SF-09 Policies | 03 §2 | 02 §1.2 | 05 §14; 25 §3.1 | 06 §3 content_pages | 07 §3 | AC-SF-09 / T-SF-09 | Corporate | Documented* |
| P0-SF-10 Clear B2C/B2B navigation | 03 §2/§6 | 02 §2 | 04 §1.1; 05 §4; 25 §4 | 06 §3 | 07 §3 | AC-SF-10 / T-SF-10 | Corporate + Commerce | Documented |
| P0-SF-11 Data-driven featured content | 03 §10 | 02 §1.2/§4 | 05 §14; 08 §4 | 06 §3 homepage_sections/featured_categories | 07 §10 | AC-SF-11 / T-SF-11 | Corporate + Admin | Documented |
| P0-SF-12 SEO and indexation | 03 §2 | 02 §5 | 05 §16; 10 §3 | 06 §3 SEO fields | 07 §13; 10 §9 | AC-SF-12 / T-SF-12 | All public apps | Documented* |

### 4.2 B2C

| Product | Journey | UX/IA | Arch | Data | API | AC / T | App | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0-B2C-01 Browse categories/products | 03 §2 | 02 §1.3/§4 | 05 §9; 25 §3.2 | 06 §3 | 07 §3 | AC-B2C-01 / T-B2C-01 | Commerce | Documented |
| P0-B2C-02 Search/filter | 03 §3 | 02 §1.3 | 05 §9 | 06 §12 | 07 §3 | AC-B2C-02 / T-B2C-02 | Commerce | Documented* |
| P0-B2C-03 Variant/cart | 03 §2 | 02 §4 | 05 §9/§10 | 06 §5 carts | 07 §4 | AC-B2C-03 / T-B2C-03 | Commerce | Documented |
| P0-B2C-04 Checkout details | 03 §4 | 02 §4 | 05 §7/§12 | 06 §5/§7 | 07 §4/§10 | AC-B2C-04 / T-B2C-04 | Commerce | Documented* |
| P0-B2C-05 Server totals | 03 §4 | 19 §10 | 05 §10; 26 §7 | 06 §4/§5 | 07 §9 | AC-B2C-05 / T-B2C-05 | Commerce | Documented |
| P0-B2C-06 Razorpay sandbox | 03 §4 | 19 §10.1 | 05 §11; 26 §7 | 06 §6 | 07 §5 | AC-B2C-06 / T-B2C-06 | Commerce | Documented |
| P0-B2C-07 Order confirmation | 03 §4 | 02 §1.4 | 05 §11 | 06 §5 | 07 §4 | AC-B2C-07 / T-B2C-07 | Commerce | Documented |
| P0-B2C-08 Secure order access | 03 §4 | 02 §1.4/§5 | 05 §8; 27 §6 | 06 §2 tokens | 07 §4; 09 §2 | AC-B2C-08 / T-B2C-08 | Commerce | Documented |
| P0-B2C-09 Guest/accounts | 03 §4 | 02 §1.4 | 05 §8; 27 §3 | 06 §2 | 07 §4 | AC-B2C-09 / T-B2C-09 | Commerce | Documented |
| P0-B2C-10 Slots/serviceability | 03 §4 | 19 §10 | 05 §12; 08 §7 | 06 §7 | 07 §10 | AC-B2C-10 / T-B2C-10 | Commerce | Documented* |

### 4.3 B2B

| Product | Journey | UX/IA | Arch | Data | API | AC / T | App | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0-B2B-01 Wholesale landing | 03 §6 | 02 §1.5 | 05 §14; 25 §3.2 | 06 §3 | 07 §3 | AC-B2B-01 / T-B2B-01 | Commerce | Documented* |
| P0-B2B-02 Business application | 03 §6 | 02 §1.5 | 05 §8/§14 | 06 §2 business_applications | 07 §6 | AC-B2B-02 / T-B2B-02 | Commerce | Documented* |
| P0-B2B-03 Verification states | 03 §6 | 08 §9 | 05 §8; 08 §9 | 06 §2 | 07 §6 | AC-B2B-03 / T-B2B-03 | Commerce + Admin | Documented |
| P0-B2B-04 Protected catalogue | 03 §7 | 02 §1.5 | 05 §8/§10 | 06 §3 | 07 §6; 09 §2 | AC-B2B-04 / T-B2B-04 | Commerce | Documented |
| P0-B2B-05 Fixed wholesale | 03 §7 | 08 §5 | 05 §10 | 06 §4 | 07 §9 | AC-B2B-05 / T-B2B-05 | Commerce | Documented* |
| P0-B2B-06 Quantity tiers | 03 §7 | 08 §5 | 05 §10 | 06 §4 | 07 §9 | AC-B2B-06 / T-B2B-06 | Commerce | Documented* |
| P0-B2B-07 Negotiated override | 03 §7 | 08 §5 | 05 §10; 26 §7 | 06 §4 | 07 §9 | AC-B2B-07 / T-B2B-07 | Commerce | Documented |
| P0-B2B-08 MOQ/step | 03 §7 | 08 §5 | 05 §10 | 06 §3/§4 | 07 §6/§9 | AC-B2B-08 / T-B2B-08 | Commerce | Documented* |
| P0-B2B-09 Bulk cart/order | 03 §7 | 02 §1.5 | 05 §10 | 06 §5 | 07 §6 | AC-B2B-09 / T-B2B-09 | Commerce | Documented |
| P0-B2B-10 Quotes/custom cakes | 03 §5/§8 | 02 §1.5 | 05 §12; 08 §10 | 06 §8 | 07 §7/§8 | AC-B2B-10 / T-B2B-10 | Commerce + Admin | Documented* |
| P0-B2B-11 Repeat order | 03 §9 | 07 §6 | 05 §10 | 06 §5 | 07 §6 | AC-B2B-11 / T-B2B-11 | Commerce | Documented |
| P0-B2B-12 Business dashboard | 03 §8/§9 | 02 §1.5 | 05 §9; 25 §3.2 | 06 §5/§8 | 07 §6 | AC-B2B-12 / T-B2B-12 | Commerce | Documented |

### 4.4 Admin

| Product | Journey | UX/IA | Arch | Data | API | AC / T | App | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0-ADM-01 Staff sign-in | 03 §10 | 02 §1.6 | 05 §8; 27 §5 | 06 §2 | 07 §8; 09 §2 | AC-ADM-01 / T-ADM-01 | Admin | Documented |
| P0-ADM-02 Role checks | 03 §10 | 08 §2 | 05 §8; 27 §7 | 06 §2 | 07 §8 | AC-ADM-02 / T-ADM-02 | Admin | Documented* |
| P0-ADM-03 Product CRUD | 03 §10 | 08 §3 | 05 §14; 26 §3 | 06 §3 | 07 §8 | AC-ADM-03 / T-ADM-03 | Admin | Documented |
| P0-ADM-04 Category CRUD | 03 §10 | 08 §4 | 05 §14 | 06 §3 | 07 §8 | AC-ADM-04 / T-ADM-04 | Admin | Documented |
| P0-ADM-05 Variants | 03 §10 | 08 §6 | 05 §14 | 06 §3 | 07 §8 | AC-ADM-05 / T-ADM-05 | Admin | Documented |
| P0-ADM-06 Pricing | 03 §10 | 08 §5 | 05 §10; 26 §7 | 06 §4 | 07 §9 | AC-ADM-06 / T-ADM-06 | Admin | Documented |
| P0-ADM-07 Media | 03 §10 | 08 §3 | 05 §14 | 06 §3 | 07 §11 | AC-ADM-07 / T-ADM-07 | Admin | Documented* |
| P0-ADM-08 Channel visibility | 03 §10 | 08 §6 | 05 §10 | 06 §3 | 07 §8 | AC-ADM-08 / T-ADM-08 | Admin | Documented |
| P0-ADM-09 Availability | 03 §10 | 08 §6 | 05 §12 | 06 §3 | 07 §8 | AC-ADM-09 / T-ADM-09 | Admin | Documented* |
| P0-ADM-10 B2C orders | 03 §11 | 08 §8 | 05 §11 | 06 §5 | 07 §8 | AC-ADM-10 / T-ADM-10 | Admin | Documented |
| P0-ADM-11 B2B orders | 03 §11 | 08 §8 | 05 §11 | 06 §5 | 07 §8 | AC-ADM-11 / T-ADM-11 | Admin | Documented |
| P0-ADM-12 Status transitions | 03 §11 | 19 §10 | 05 §11; 26 §7 | 06 §5/§6 | 07 §5/§8 | AC-ADM-12 / T-ADM-12 | Admin | Documented |
| P0-ADM-13 Business verification | 03 §12 | 08 §9 | 05 §8; 08 §9 | 06 §2 | 07 §8 | AC-ADM-13 / T-ADM-13 | Admin | Documented* |
| P0-ADM-14 Quotes | 03 §11 | 08 §10 | 05 §12 | 06 §8 | 07 §8 | AC-ADM-14 / T-ADM-14 | Admin | Documented* |
| P0-ADM-15 Content management | 03 §10 | 08 §4 | 05 §14 | 06 §3 | 07 §10 | AC-ADM-15 / T-ADM-15 | Admin | Documented* |

### 4.5 Locations (new, proposed)

| Product | Journey | UX/IA | Arch | Data | API | AC / T | App | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0-LOC-01 Public Locations app | 03 §13 | 02 §1.7/§4 | 05 §12/§14; 25 §3.4 | 06 §7A | 07 §3/§15 | AC-LOC-01 / T-LOC-01 | Locations | Proposed |
| P0-LOC-02 Outlet directory | 03 §13 | 02 §1.7/§4 | 05 §12; 25 §3.4 | 06 §7A | 07 §3/§10 | AC-LOC-02 / T-LOC-02 | Locations | Proposed |
| P0-LOC-03 Outlet detail | 03 §13 | 02 §1.7/§4 | 05 §12; 10 §4 | 06 §7A | 07 §3/§10 | AC-LOC-03 / T-LOC-03 | Locations | Proposed |
| P0-LOC-04 City pages + Admin records | 03 §13 | 02 §1.7/§1.6 | 08 §7A; 26 §7 | 06 §7A/§14 | 07 §10/§15 | AC-LOC-04 / T-LOC-04 | Locations + Admin | Proposed |

## 5. UDE decision traceability

| Decision ID | Proposal | Primary document | AC/supporting evidence | Status |
| --- | --- | --- | --- | --- |
| D-16 | Four applications on four exact founder-approved domains; 62 routes / 59 specs | 24 §1/§10, 25, 02, ADR-001 | SC-09, SC-10 | CONFIRMED |
| D-17 | One modular backend/API, one database | 24 §6/§8, 26, ADR-003, ADR-004, ADR-008 | SC-11, SC-14 | CONFIRMED w/ conditions — ADR-003 (pre-T3 spike), ADR-004, ADR-008 (6 validations open) & ADR-009 (2026-11-25) |
| D-18 | Turborepo + pnpm with npm fallback | ADR-002, 26 §6, 28 §4 | SC-10, SC-15 | CONFIRMED (2026-11-25) |
| D-19 | Root-level Admin routes on Admin host; no `/admin/*` alias | 24 §10, 25 §3.3, 02 §1.6, ADR-001 | SC-09, SC-13 | CONFIRMED |
| D-20 | Host-scoped identity, no blanket cookie | 27, 09 §2, 05 §8, ADR-006 | SC-12, T-X-03 | **PROPOSED** (`ADR-006` — Supabase Auth selected for review; formal founder approval & 7 pre-T4 validations outstanding) |
| D-21 | Locations dedicated app and minimum P0 scope | 01 §3, 02 §1.7, 17–23 | AC-LOC/T-LOC, T-LOC-04 | CONFIRMED |
| D-22 | Independent deploy/rollback, `api.bakinfy.com` (Cloudflare Worker proxy) & `cdn.bakinfy.com` (R2), Vercel (`bom1`), Cloud Run (`asia-south1`), Supabase Pro (`ap-south-1`, daily 7d backups) | 12, 25 §5, 28, ADR-007, ADR-008 | SC-15, T-X-06 | CONFIRMED w/ conditions (`ADR-007` & `ADR-008` 2026-11-25; 6 validation gates & DNS setup remain OPEN; no impl auth) |
| D-23 | Background job capability in backend initially; no separate worker deployment | 12, 26 §2, 28, ADR-005 | SC-15 | CONFIRMED (`ADR-005`, 2026-11-25 — 6 conditions apply) |

## 6. Coverage totals and verification method

| Artifact | Count | Verification source |
| --- | ---: | --- |
| P0 | 53 | `docs/01`, this matrix |
| AC | 53 | `docs/11`, `docs/23` |
| T | 53 | `docs/11` |
| Routes | 62 | `docs/02` §1, `docs/17` §10 |
| Page/state specs | 59 | `docs/17` §2 and §10 |
| Components | 139 | `docs/18` §10 |
| Interactions | 39 | `docs/19` §11 |
| Supporting checks | 15 | `docs/11` §5.1/§5.2, `docs/23` §5 |
| Cross-cutting suites | 10 | `docs/11` §5, `docs/23` §5.1 |

Verification is documentation-safe: ID uniqueness and sequence checks; route ownership and host count checks; page-spec coverage check; component/interaction reference checks; local Markdown link check; then `npm run lint`, `npx tsc --noEmit` and `npm run build` for the existing root foundation. No test runner, CI, database, auth or payment integration exists yet.

## 7. Change protocol

When a decision changes:

1. Update the owning canonical doc (usually `docs/00`, `docs/01`, `docs/02`, `docs/24`–`docs/28` or `docs/13`).
2. Update this matrix, affected AC/T cases and the verification script.
3. Record or update an ADR in `docs/decisions/` if the choice is architectural or hard to reverse.
4. Preserve existing IDs; use new IDs for new scope.
5. Re-run documentation checks and the three foundation commands.
6. Do not begin implementation until the relevant founder approval gate is recorded.
