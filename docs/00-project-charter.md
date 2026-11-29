# 00 — Project Charter

## Executive summary

BAKINFY is a premium, 100% eggless bakery launching in Varanasi. Its digital ecosystem serves individual consumers (B2C), business buyers (B2B) and internal staff from launch. The approved target direction is **ONE BRAND. FOUR INDEPENDENT APPLICATIONS. ONE SHARED BUSINESS BACKBONE**: Corporate, Commerce, Admin and Locations.

This document is part of the single maintained documentation set in `docs/00–60`, including the Phase 03 technical blueprint and Phase 03.1 decision-closure research. The founder-supplied pack in `BAKINFY_Project_Documentation/` is the source baseline; it is not a second working documentation stream. The prior root drafts are archived at `docs/archive/root-drafts-2026-11-19/` for provenance only.

## Confirmed decisions

| Area | Decision |
| --- | --- |
| Brand | BAKINFY |
| Product policy | 100% eggless |
| Launch geography | Varanasi only |
| Kitchen model | One central kitchen |
| Positioning | Premium brand with multiple price segments |
| Channels | B2C and B2B together |
| Categories | Cakes; Pastries; Tiramisu & speciality desserts; Brownies & dessert bars; Custom & celebration cakes |
| B2B customers | Cafés, restaurants, hotels, retailers, wholesalers, event planners, corporate buyers |
| B2B pricing | Fixed wholesale, quantity tiers, negotiated prices for verified businesses |
| Admin | Catalogue, prices, category visibility and P0 content operations editable without frontend code changes |
| Coding agent | OpenCode |
| Project | New |

## Founder-approved scope decisions — 2026-11-19

| Decision | Approved position |
| --- | --- |
| Documentation baseline | Founder pack `docs/00–13` is canonical. Root drafts are reconciled into one maintained set; useful unique details are preserved. |
| Delivery | Configurable delivery date and time-slot selection is P0. Advanced capacity-aware allocation is P1. Areas, PIN codes, fees, hours, cutoffs and slot availability remain TBD. |
| Custom cakes | Enquiry and quotation workflow is P0. Direct add-to-cart purchase is deferred. Lead times, deposits, capacity and prices remain TBD. |
| Admin P0 | Homepage hero/banner management, featured homepage sections, featured categories, category visibility and ordering, B2C and B2B quote management, product/variant/pricing management, order management, and business applications/verification. |
| Offers | Coupons and promotions are P1. They are not mandatory initial-release functionality. |
| Payment provider | Razorpay is **CONFIRMED**. Use sandbox first; production payment methods and account configuration must be verified separately. |
| Payment, order and fulfilment state | Payment status, order status and fulfilment status are separate concepts. **CONFIRMED.** |
| B2B pricing | Fixed wholesale prices, quantity tiers and negotiated overrides are required. Precedence is **CONFIRMED**: active negotiated business override > applicable quantity tier > base wholesale. Sources do not stack. |
| Accounts and access | B2C guest checkout is **CONFIRMED**; customer accounts are optional. A verified contact channel is required for guest order access, and an order number alone never exposes order data. B2B wholesale ordering requires approved business membership. Admin uses a separate protected sign-in with no public admin registration. |
| Quotes | B2C custom-cake and B2B quotes share the confirmed states `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn` and `converted_to_order`. Acceptance is not payment confirmation; accepted terms are preserved when an order is created. |
| Added routes | Host-qualified canonical routes include `admin /login`, `admin /quotes/[quoteId]`, `shop /business/quotes/[quoteId]`, `shop /account/quotes/[quoteId]` and `shop /quotes/[secureToken]`. Guest quote links use secure, revocable tokens and recipient verification; private quote pages are `noindex`. |
| Admin responsiveness | Admin must remain usable from **320px** with collapsible navigation, single-column forms, mobile-friendly record cards and clearly labelled horizontal scrolling only for genuinely two-dimensional tables. |

## Unified Digital Ecosystem — decision closure 2026-11-20

The founder-approved direction is **ONE BRAND. FOUR INDEPENDENT APPLICATIONS. ONE SHARED BUSINESS BACKBONE.** The four exact domains, the independent application boundary, the shared Commerce engine, dedicated Admin, dedicated Locations and the root-level Admin route convention are **founder-approved**. Technical implementation choices remain recommendations or unresolved until explicitly approved.

| Area | Status and position |
| --- | --- |
| Applications | **Founder-approved:** Corporate (`www.bakinfy.com`), Commerce (`shop.bakinfy.com`), Admin (`admin.bakinfy.com`) and Locations (`locations.bakinfy.com`) are the only Day-One frontend applications, each with its own route tree and deployment boundary. |
| Corporate | **Founder-approved ownership:** brand, company, products overview, manufacturing, careers/blog namespaces, contact, policies and B2B links. It is not the commerce engine. |
| Commerce | **Founder-approved:** B2C and B2B are separate experiences inside one shared Commerce application and commerce engine. |
| Admin | **Founder-approved:** dedicated protected application with no public registration. Root-level routes are canonical; `/admin/*` is retired with no redirect or duplicate canonical route. |
| Locations | **Founder-approved:** dedicated public Day-One application supporting company-owned and franchise-operated physical outlets. Not a franchise-management portal and not a Corporate route group. |
| Future applications | **Founder-approved:** `franchise.bakinfy.com` and `partners.bakinfy.com` remain future applications. Do not create them. No additional subdomains are approved. |
| Backend | **Accepted (`ADR-003` & `ADR-009`, 2026-11-25):** one separately deployed modular-monolith backend/API (NestJS + `FastifyAdapter`, `NodeAdapter` v12+ alternative; pre-T3 spike pending) with REST + OpenAPI 3.1 `/v1` contracts (4 conditions). No microservices for the initial release. |
| Background jobs | **Accepted (`ADR-005`, 2026-11-25):** durable PostgreSQL outbox/jobs with bounded in-process runner on Cloud Run `min-instances >= 1` always-allocated CPU; no separate worker initially (subject to leases, idempotency, retries/DLQ, 10s `SIGTERM` drain and DB pool sizing validation). |
| Database | **Accepted (`ADR-004` & `ADR-008` w/ conditions, 2026-11-25):** one central Supabase Pro PostgreSQL database (`ap-south-1` Mumbai; daily 7d backups accepted with ~24h potential RPO, PITR not enabled at launch; Supabase Studio for operational inspection only, Prisma Migrate exclusive for DDL; no Neon) via Prisma ORM with module-owned tables. |
| Shared code | **Accepted (`ADR-002`, 2026-11-25):** Turborepo + pnpm with versioned shared packages; npm workspaces is the documented fallback. |
| Identity | **Proposed (`ADR-006` — Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations outstanding):** Supabase Auth (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`; no password login), paired with host-only `__Host-` BFF sessions and NestJS JWKS + PostgreSQL authorization authority. No blanket `.bakinfy.com` cookie or `localStorage`/URL tokens. |
| Storage & Hosting | **Accepted with conditions (`ADR-007` & `ADR-008`, 2026-11-25):** Cloudflare R2 (`bakinfy-public` via `cdn.bakinfy.com`; `bakinfy-private` reserved with private uploads deferred); Vercel (`bom1` pinned; Hobby free for dev/non-commercial testing only, Pro mandatory before commercial production) + Cloud Run Mumbai (`asia-south1`, `min-instances >= 1`, `>= 1 vCPU`, always-allocated CPU) behind **Cloudflare Worker / Edge Proxy (`api.bakinfy.com`)** + Supabase Pro (`ap-south-1`). |
| Route contract | **Founder-approved scope:** every route has one host-qualified owner. 62 routes and 59 page/state specifications after amendment. |
| Unresolved | Formal founder approval of `ADR-006`, plus all mandatory pre-implementation validation gates across `ADR-003` (pre-T3 spike), `ADR-005` (runtime/pool), `ADR-006` (7 proposed conditions & 7 pre-T4 auth validations), `ADR-007` (storage/CORS/lifecycle/residency/private-download), `ADR-008` (6 validations: Supavisor `:6543`, Prisma `:5432`, restore drill, Cloud Run `1 vCPU`/`SIGTERM`, Cloudflare Worker origin-auth/anti-bypass/TLS/CORS/Host/`rawBody` webhooks, Vercel `bom1`), and `ADR-009` (`contract-check`); DNS provider/records, role matrix, session lifetimes, MFA recovery SOP, notification/analytics/search providers, Category D validations and all Category C commercial/policy values. |
| Approval gate | Documentation and Phase 03.1.1 / 03.2 governance audit. `ADR-001` (`2026-11-20`) and `ADR-002`–`ADR-005`, `ADR-007`, `ADR-008`, `ADR-009` (`2026-11-25`, subject to recorded conditions/spikes/deferred private uploads) are **Accepted with conditions**; **`ADR-006` remains `Proposed`** pending formal founder approval. **All technical validation gates remain open and implementation authorization is NOT GRANTED**. |

## Brand direction

Palette: `#182D71` Royal Navy; `#C6A66B` Champagne Gold; `#F7F2E8` Vanilla Ivory; `#563B32` Cocoa Brown; `#D5B99A` Biscuit Beige; `#A66C4C` Caramel; `#FFFFFF` White.

Inspiration: Apple for editorial polish; Starbucks for ordering clarity; Airbnb for discovery; Stripe for B2B professionalism. These are references, not templates to copy.

“The Art of Fine Baking.” is a provisional tagline, not final approval.

## Vision and goals

Create a trustworthy, visually distinctive bakery commerce destination where consumers can discover and order eggless products; businesses can apply, access wholesale pricing and place bulk or repeat orders; and staff can manage catalogue, prices, content and orders without developer intervention.

## Primary users

- B2C residents, families, gift buyers and celebration planners in Varanasi.
- B2B cafés, restaurants, hotels, retailers, wholesalers, event planners and corporate buyers.
- Internal founder/admin/catalogue/order/support users. Exact roles and permissions remain TBD.

## Launch boundary

Varanasi only. Exact PIN codes, delivery radius, delivery fee, operating hours, order cut-off, slot duration, same-day policy, pickup availability and holiday rules are TBD. Do not promise fulfilment until configured.

Delivery date/time selection is P0, but only admin-configured valid dates and slots may be shown. Advanced capacity-aware allocation is P1. Do not invent availability.

## Product boundary

Initial categories are confirmed. Exact SKUs, names, variants, prices and descriptions are not. Do not convert competitor listings or suggestions into live BAKINFY products.

Custom and celebration cakes use an enquiry and quotation workflow in P0. Direct custom-cake add-to-cart purchase is deferred. Do not invent lead times, deposits, production capacity or prices.

## Non-goals unless approved

Multi-city fulfilment, multiple kitchens, native apps, marketplace, route optimisation, loyalty wallet, subscriptions, AI chatbot/recommendations, ERP integration, B2B credit terms and international shipping.

## Success metrics to instrument

Sessions, product views, search/no-result, add-to-cart, checkout completion, payment success, orders by channel/category, average order value, repeat purchase, B2B applications/approval, quote conversion, cancellations/refunds and fulfilment timeliness. Targets are TBD.

## Documentation baseline

- Canonical maintained documents: `docs/00-project-charter.md` through `docs/61-architecture-validation-master-checklist.md`, plus `docs/decisions/`.
- UDE architecture set: `docs/24`–`docs/28`, including founder-approved route ownership and application boundaries plus separately labelled technical recommendations.
- Phase 03 technical blueprint: `docs/29`–`docs/45`, including repository, application, backend, database, API, identity, commerce, payment, job, storage, hosting, environment, testing, observability, security, roadmap and traceability designs. All technical recommendations require founder approval.
- Phase 03.1 / 03.2 decision closure & validation audit: `docs/46`–`docs/61`, including evidence-backed decision records (`ADR-002`–`005`, `007`–`009` Accepted 2026-11-25 with conditions/spikes/open validation gates; **`ADR-006` Proposed**, Supabase Auth selected for review; implementation NOT authorized), compatibility validation, cost analysis, security review, implementation-readiness assessment, and the consolidated `docs/61` Architecture Validation Master Checklist (`46` requirements across Stages A/B/C).
- Founder source pack: `BAKINFY_Project_Documentation/`; retained for provenance and never used as a competing working copy.
- Archived prior drafts: `docs/archive/root-drafts-2026-11-19/`; historical only.
- When a decision changes, update the affected canonical document and the traceability matrix. Do not fork a second documentation set.
