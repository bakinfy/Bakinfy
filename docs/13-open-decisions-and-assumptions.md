# 13 — Open Decisions & Assumptions Register

> Single register of confirmed decisions, unresolved founder decisions and safe provisional defaults. Never record an assumption as a confirmed policy.

## 1. Confirmed

- Brand: BAKINFY; premium 100% eggless bakery.
- Launch geography: Varanasi only; one central kitchen.
- Multiple price segments; B2C and B2B from launch.
- Initial categories: Cakes; Pastries; Tiramisu & speciality desserts; Brownies & dessert bars; Custom & celebration cakes.
- B2B customer types: cafés, restaurants, hotels, retailers, wholesalers, event planners and corporate buyers.
- B2B pricing structures: fixed wholesale, quantity tiers and negotiated prices for verified businesses.
- Admin-managed catalogue, prices, category visibility and P0 content operations; no code changes required for routine catalogue/content updates.
- Coding agent: OpenCode; new project.
- Order status, payment status and fulfilment status are separate.
- Razorpay is the payment provider; sandbox integration precedes separate production configuration verification.
- B2C guest checkout is allowed and accounts are optional; verified contact plus a secure token is required for guest order access.
- B2B wholesale pricing and ordering require an approved business account and active membership.
- B2B price precedence is active negotiated override > applicable quantity tier > base wholesale, with no stacking.
- Quote states are confirmed as `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`.
- Host-qualified canonical routes include `admin /login`, `admin /quotes/[quoteId]`, `shop /business/quotes/[quoteId]`, `shop /account/quotes/[quoteId]` and `shop /quotes/[secureToken]`.
- Admin is usable from 320px.
- Founder-approved UDE direction: ONE BRAND. FOUR INDEPENDENT APPLICATIONS. ONE SHARED BUSINESS BACKBONE. Corporate, Commerce, Admin and Locations are distinct Day-One applications.
- One maintained documentation set in `docs/00–60`; founder pack is the source baseline; prior root drafts are archived for provenance.

## 2. Founder decisions approved 2026-11-19

| ID | Decision | Status |
| --- | --- | --- |
| D-01 | Founder pack `docs/00–13` is the authoritative product baseline. Root drafts are reconciled into one maintained set, preserving useful unique detail. | CONFIRMED |
| D-02 | Configurable delivery date and time-slot selection is P0; advanced capacity-aware allocation is P1. | CONFIRMED |
| D-03 | Custom-cake enquiry and quotation workflow is P0; direct add-to-cart purchase is deferred. | CONFIRMED |
| D-04 | Admin P0 includes homepage hero/banner, featured sections, featured categories, category visibility/ordering, B2C/B2B quote management, product/variant/pricing, orders and business applications/verification. | CONFIRMED |
| D-05 | Coupons and promotions are P1, not mandatory initial-release functionality. | CONFIRMED |
| D-06 | No delivery areas, PIN codes, fees, hours, cutoffs, slot availability, lead times, deposits, capacity or prices may be invented. | CONFIRMED |
| D-07 | Price precedence was recorded as unresolved pending a founder decision. | Superseded by D-11 |
| D-08 | Add/confirm host-qualified routes `admin /login`, `admin /quotes/[quoteId]`, `shop /business/quotes/[quoteId]`, `shop /account/quotes/[quoteId]` and `shop /quotes/[secureToken]`; the Admin quote parameter is renamed from `[id]` to `[quoteId]`. Admin paths are root-level, not `/admin/*`. | CONFIRMED |
| D-09 | B2C guest checkout is allowed; customer accounts are optional; an order number alone never exposes order data; guest access requires a secure token plus verified contact channel; account holders see only their own orders. | CONFIRMED |
| D-10 | Public B2B registration/application is allowed, but wholesale pricing, ordering and quote details require approved business membership enforced server-side. | CONFIRMED |
| D-11 | B2B price precedence is active negotiated override > applicable quantity tier > base wholesale. Sources do not stack; business, variant, validity dates, quantity and channel are validated server-side. | CONFIRMED |
| D-12 | Razorpay is approved; sandbox comes first and production configuration is verified separately. Maintain payment attempts, provider event IDs and idempotent webhooks; verify server-side; never infer paid from a redirect; failed retries must not overwrite earlier successes. | CONFIRMED |
| D-13 | Order status, payment status and fulfilment status remain separate and use the confirmed state machines; quote acceptance is not payment and accepted terms are snapshotted. | CONFIRMED |
| D-14 | Admin must be usable from 320px with collapsible navigation, single-column forms, mobile record cards and labelled horizontal scrolling only for genuinely two-dimensional tables. | CONFIRMED |
| D-15 | Phase 02 documentation baseline (`docs/15–23`) is approved; this Phase 02.1 amendment set remains subject to founder approval before frontend implementation. | CONFIRMED for Phase 02 baseline |

## 2A. UDE decision closure — 2026-11-20

The founder confirmed the four exact domains, the four independent applications, the shared Commerce engine, dedicated Admin, dedicated Locations and the root-level Admin route convention. Technical choices remain separately classified. A recommendation is **not** a founder decision.

### Founder-approved decisions

| ID | Decision | Status |
| --- | --- | --- |
| D-16 | Four independent Day-One applications on the exact hosts `www.bakinfy.com` (Corporate), `shop.bakinfy.com` (Commerce), `admin.bakinfy.com` (Admin) and `locations.bakinfy.com` (Locations). Each has its own route tree and deployment boundary. | CONFIRMED |
| D-17a | B2C and B2B remain separate experiences inside one shared Commerce application and commerce engine. Admin remains a separate protected application. | CONFIRMED |
| D-18a | Locations is a dedicated Day-One application supporting company-owned and franchise-operated physical outlets. It is not a franchise-management portal. | CONFIRMED |
| D-19 | Admin uses founder-directed root-level routes on its dedicated host (`/login`, `/dashboard`, `/products`, `/categories`, `/orders`, `/businesses`, `/quotes`, `/locations`, `/settings` and supporting routes). `/admin/*` is not canonical; no redirect or duplicate canonical route is created. IDs are preserved. | CONFIRMED |
| D-20a | P0-LOC-01–04 are in scope, limited to outlet discovery, individual outlet information, outlet classification and authorised Admin management. Advanced mapping, search, filtering and analytics are not P0. | CONFIRMED |
| D-21a | `franchise.bakinfy.com` and `partners.bakinfy.com` are future applications only. Do not create them. No additional subdomains are approved. | CONFIRMED |

### Recommended & newly accepted technical decisions

| ID | Decision | Status |
| --- | --- | --- |
| D-17 | One modular-monolith backend/API (`ADR-003`, `ADR-009`) and one central PostgreSQL database (`ADR-004`, `ADR-008`) with module-owned tables; no microservices or per-app databases at launch. | PARTIAL / CONDITIONAL — `ADR-003` (pre-T3 spike), `ADR-004`, `ADR-009` & `ADR-008` (6 conditions & open validations) ACCEPTED (2026-11-25) |
| D-18 | Turborepo + pnpm monorepo with shared packages; npm workspaces is the fallback. Full comparison is in `ADR-002`. | CONFIRMED (`ADR-002`, 2026-11-25) |
| D-20 | Supabase Auth (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`; no passwords) + host-only `__Host-` BFF sessions and NestJS JWKS/PostgreSQL authorization; no blanket `.bakinfy.com` cookie. | **PROPOSED** (`ADR-006` — Supabase Auth selected for review; formal founder approval & 7 pre-T4 validations outstanding) |
| D-22 | Independent Vercel deployments (`bom1` pinned; Hobby dev/non-commercial only, Pro mandatory before commercial launch), Cloud Run Mumbai (`asia-south1`, `>= 1 vCPU`, `min-instances >= 1`) behind Cloudflare Worker / Edge Proxy (`api.bakinfy.com`) + Supabase Pro (`ap-south-1`, daily 7d backups only, Studio inspection only, Prisma Migrate exclusive; no Neon), R2 (`ADR-007`), REST + OpenAPI 3.1 `/v1` (`ADR-009`). | PARTIAL / CONDITIONAL — `ADR-007`, `ADR-008` & `ADR-009` ACCEPTED (2026-11-25); pre-implementation validation gates & DNS setup OPEN |
| D-23 | Background job capability begins inside the backend process using durable job records in PostgreSQL on always-allocated `min-instances >= 1` (or Cloud Tasks if scale-to-zero); **no separate worker deployment initially**. | CONFIRMED (`ADR-005`, 2026-11-25 — 6 conditions & pool/SIGTERM validation apply) |

### Unresolved decisions

Formal founder approval of `ADR-006` (identity & sessions), plus mandatory open validation gates across `ADR-003` (pre-T3 spike), `ADR-005` (runtime/pool conditions), `ADR-006` (7 proposed conditions & 7 pre-T4 auth validations), `ADR-007` (storage/CORS/lifecycle/residency/private-download validations with private uploads deferred), `ADR-008` (6 open validations: Supavisor `:6543`, Prisma `:5432` CI connectivity, pre-launch backup restoration drill, Cloud Run `1 vCPU`/`SIGTERM` drain, Cloudflare Worker origin-auth/anti-bypass/TLS/CORS/Host/`rawBody` webhook check, Vercel `bom1`), and `ADR-009` (CI `contract-check`/optional code-first spike), DNS provider/records, session lifetimes, Admin MFA recovery SOP & role matrix, Phone↔Email/Google account-merge UX, legal India data-residency confirmation, notification/analytics/consent providers, search implementation, rate-limiting provider, CI/test stack approval (`docs/55`), audit/retention policy, Category D account validations and all Category C commercial/policy values. **Implementation authorization is NOT GRANTED.**

### Future expansion only

`franchise.bakinfy.com`, `partners.bakinfy.com`, Corporate careers/blog namespaces, franchise-management tooling, partner portals, advanced mapping/geospatial search, faceted filtering, outlet analytics and multi-outlet order routing. No subdomain, empty app or placeholder route is created for these.

## 2B. Phase 03 technical ADR status

`ADR-001` (**Accepted**, 2026-11-20) and `ADR-002`–`ADR-005`, `ADR-007`–`ADR-009` (**Accepted**, 2026-11-25; subject to recorded conditions/spikes/deferred private uploads) are founder-approved; **`ADR-006` remains `Proposed`** (Supabase Auth selected for review; formal founder approval outstanding). **All technical validation gates remain open and implementation authorization is NOT GRANTED**.

| ID | Technical recommendation | Status |
| --- | --- | --- |
| ADR-002 | Turborepo + pnpm monorepo; npm workspaces fallback | ACCEPTED (2026-11-25) |
| ADR-003 | Long-lived Node.js/TypeScript backend; NestJS + `FastifyAdapter` (`NodeAdapter` v12+ alternative, `docs/48`); validation spike pending | ACCEPTED (2026-11-25) |
| ADR-004 | Prisma ORM with pooled/direct PostgreSQL connections (`docs/49`) | ACCEPTED (2026-11-25) |
| ADR-005 | Durable PG outbox/jobs + bounded in-process runner on always-allocated `min-instances >= 1`; no separate worker initially (`docs/51`) | ACCEPTED (2026-11-25) |
| ADR-006 | Supabase Auth (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`; no password login) + host-only `__Host-` BFF sessions (`docs/50`) | **PROPOSED** *(Selected for review; formal founder approval & 7 validations outstanding)* |
| ADR-007 | Cloudflare R2 (`bakinfy-public` via `cdn.bakinfy.com`; `bakinfy-private` reserved & private uploads deferred; `api.bakinfy.com` infra hostname approved; `docs/52`) | ACCEPTED (2026-11-25; conditions & deferred private scope) |
| ADR-008 | Vercel (`bom1`; Hobby dev / Pro commercial launch) + Cloud Run Mumbai (`asia-south1`, `>= 1 vCPU`, `min-instances >= 1`) via Cloudflare Worker / Edge Proxy (`api.bakinfy.com`) + Supabase Pro Mumbai (`ap-south-1`, daily 7d backups, no PITR at launch, Studio inspection only, Prisma Migrate exclusive; no Neon) (`docs/53`) | ACCEPTED (2026-11-25; 6 conditions & 6 open validations; no impl auth) |
| ADR-009 | REST `/v1` + OpenAPI 3.1.0 contract-first + `openapi-typescript` + Zod (`docs/54`) | ACCEPTED (2026-11-25; 4 conditions) |

Detailed comparison, consequences and approval records are in each ADR, `docs/44` §5, `docs/60`, and `docs/61`. `ADR-001`–`ADR-005` & `ADR-007`–`ADR-009` are Accepted with conditions; **`ADR-006` remains `Proposed`** awaiting formal founder approval; **all open technical validation gates remain uncompleted and implementation is NOT authorized**.

## 3. Decisions still required

### Commercial and catalogue

- Actual launch SKUs, names, descriptions and variants/units.
- B2C and B2B prices.
- MOQ and quantity-step values.
- Quantity-tier boundaries and prices.
- Negotiated override eligibility/approval workflow and values (precedence is confirmed).
- Ingredients/allergen statements; shelf life/storage.
- Made-to-order vs ready-stock and inventory/availability model.
- Quote-only product scope.
- Tax/GST treatment, inclusive/exclusive display, rounding and invoice fields.

### Fulfilment

- Serviceable PIN codes/areas.
- Delivery vs pickup and fees.
- Operating hours, slot length and capacity.
- Same-day cutoff, advance notice and holiday rules.
- Order minimum/maximum.
- Product and custom-cake lead times; production capacity.
- Delivery date/time slot configuration and advanced allocation rules.

### Custom cakes and quotes

- Enquiry fields and whether reference-image uploads are enabled.
- Feasibility/response service level.
- Quote validity, deposit, payment timing and cancellation rules.
- Production capacity and scheduling constraints.
- Direct purchase phase, if ever approved.

### B2C

- Account/session implementation; guest order-token lifetime and recipient-verification challenge.
- Razorpay production payment methods/instruments and account configuration.
- Coupon/promotion rules (P1).
- Cancellation/refund policy and windows.
- Notification channels and consent.
- Privacy notice, retention/deletion and support process.

### B2B

- Verification fields and whether GSTIN/documents are required.
- Approval service level and rejection/needs-information reasons.
- Member roles and multiple-business membership.
- Payment terms, invoicing and tax handling.
- Quote validity/acceptance/negotiation policy and accepted-term conversion timing.
- Public vs login-only wholesale catalogue details (public landing is confirmed indexable; protected catalogue remains protected).
- Exact B2B quote membership permissions (role matrix TBD).

### Brand and content

- Final tagline, logo/wordmark and assets.
- Display typeface and licensing.
- Product photography source/style and image ratios.
- Approved brand/kitchen story and all product claims.
- Social URLs, contact details, business address/phone/hours.
- Final policy content.
- Hindi/bilingual requirement.

### Locations

- Approved city/area coverage and which city pages may exist.
- Outlet display names, types, addresses and public contact channels.
- Opening hours, closure exceptions and timezone display rules.
- Which services may be published and how they differ from Commerce serviceability.
- Accessibility notes and whether they are verified/published.
- Directions/map provider, embeds and consent behaviour.
- Outlet media, alt text and SEO copy.
- Publication checklist and which roles may publish/archive outlets.
- Varanasi-only launch assumption; no expansion city without approval.

### Technology and operations

- Database hosting provider: Supabase Pro PostgreSQL Mumbai (`ap-south-1`, daily 7d backups accepted with ~24h RPO; PITR not enabled at launch) + Supabase Studio operational inspection + Prisma Migrate exclusive (`ADR-008` accepted with conditions 2026-11-25; no Neon); Supavisor `:6543`, Prisma `:5432`, and pre-launch backup restoration drill validations open.
- Data access/ORM: Prisma ORM (`ADR-004`, accepted 2026-11-25 — `docs/49`).
- Identity provider: Supabase Auth (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`; no password login; **`ADR-006` Proposed — selected for review `docs/50`; formal founder approval outstanding**); 7 pre-T4 validations (JWKS, `__Host-` isolation, refresh-locking/revocation, Phone↔Email/Google linking, Google OAuth, India SMS/TRAI DLT, Custom SMTP & `aal2`) plus session lifetimes/MFA recovery SOP open.
- Storage/media provider: Cloudflare R2 (`ADR-007` accepted 2026-11-25 — `docs/52`; `bakinfy-public` via `cdn.bakinfy.com` approved scope; `bakinfy-private` reserved with private uploads deferred/disabled at launch); upload/CORS/lifecycle/residency/private-download validations open.
- Notification provider (custom email SMTP + India SMS/WhatsApp + TRAI DLT).
- Analytics/consent provider.
- Domain/hosting/deployment target (`ADR-008` accepted with conditions 2026-11-25): Vercel (`bom1` pinned; Hobby dev/non-commercial testing only, Pro mandatory before commercial launch) + Cloud Run Mumbai (`asia-south1`, `>= 1 vCPU`, `min-instances >= 1`) behind Cloudflare Worker / Edge Proxy (`api.bakinfy.com`, origin auth + block direct `*.run.app` bypass) + Supabase Pro (`ap-south-1`) + R2 (`ADR-007`); all 6 `ADR-008` validation gates and DNS provider/records remain open (**implementation NOT authorized**).
- Backend framework: NestJS + `FastifyAdapter` (`NodeAdapter` v12+ alternative, `ADR-003` accepted 2026-11-25 — `docs/48`); pre-T3 validation spike open.
- Background jobs: PostgreSQL durable outbox/jobs + bounded in-process runner on always-allocated `min-instances >= 1` (`ADR-005` accepted 2026-11-25 — `docs/51`); 6 conditions, `SIGTERM` 10s drain, and DB pool-sizing validation open.
- Monorepo tooling: Turborepo + pnpm, npm workspaces fallback (`ADR-002` accepted 2026-11-25 — `docs/47`).
- Admin permission matrix.
- Backup retention, incident contact and audit retention.
- Search implementation/ranking.
- Rate-limiting/bot-protection provider.
- CI/test stack approval (`docs/55`).

## 4. Confirmed B2B price precedence

Supported B2B structures: fixed wholesale, quantity tiers and customer-specific negotiated overrides.

**CONFIRMED precedence:** `active business override > applicable quantity tier > base wholesale`.

Rules:

- Only one source applies; sources do not stack.
- The resolver validates business, variant, validity dates, quantity and channel server-side before applying a source.
- An expired or inapplicable override is ignored; the next eligible source is evaluated.
- Accepted quote prices/terms are snapshotted separately and preserved through order conversion.
- Admin surfaces must show the applied source and reject overlapping/ambiguous active configurations that would silently stack.
- No tier, MOQ, override value or validity period may be seeded as if real until founder-supplied values are available.

B2C uses the B2C price list. No client-side price calculation is authoritative.

## 5. Safe provisional defaults (not live policies)

- Varanasi only; one central kitchen.
- Do not enable delivery/checkout until a valid fulfilment method is configured.
- Only admin-configured valid dates/slots may be shown.
- B2B protected pricing unavailable until business approval; precedence is confirmed but values remain TBD.
- Manual B2B review is the proposed workflow; service levels remain TBD.
- Razorpay sandbox only until live account approval and production configuration verification.
- Guest checkout is allowed; guest order/quote access requires a secure token plus recipient verification. An order number or quote reference alone is never sufficient.
- Custom-cake enquiry/quote, not instant purchase; quote acceptance is not payment.
- Unknown product fields remain blank/unpublished.
- No fake reviews, stock urgency, delivery promises, outlet facts or discount claims.
- Admin content/catalogue/location edits must not require code deployment; admin must remain usable at 320px.
- Order, payment and fulfilment statuses remain separate.
- Locations shows published records only; unconfigured hours/services/contact are omitted or labelled not published.
- A Locations page never promises delivery or pickup; Commerce checkout is the serviceability authority.
- No franchise application, separate franchise app or new subdomain at launch.

## 6. Decision record protocol

Record: ID, date, decision, status, options, rationale, impacted docs/modules, approver. Use `docs/decisions/000-template.md`. When a decision changes, update this register, all affected canonical docs, traceability and tests.

## 7. Documentation status

The Phase 01 baseline and the Phase 02 UI/UX baseline (`docs/15–23`) are approved. Phase 02.1 reconciles the founder-confirmed routes, account/access model, B2B price precedence, Razorpay/payment states, order/fulfilment/quote state machines and the admin 320px correction across `docs/00–23`. The UDE architecture decisions (`ADR-001`, 2026-11-20) and technical ADRs `ADR-002`–`ADR-005`, `ADR-007`–`ADR-009` (2026-11-25, subject to recorded conditions/spikes/deferred private uploads/open validation gates) are founder-approved (**Accepted with conditions**); **`ADR-006` remains `Proposed`** (Supabase Auth selected for review; formal founder approval outstanding). The Phase 03 technical blueprint (`docs/29–45`) and Phase 03.1/03.2 evidence closure & master validation register (`docs/46–61`) capture those decisions and open gates; **unresolved technical validation gates remain open and production/cloud implementation is NOT authorised**.
