<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## BAKINFY context

- Premium 100% eggless bakery launching in Varanasi, India. Approved direction: **ONE BRAND. FOUR INDEPENDENT APPLICATIONS. ONE SHARED BUSINESS BACKBONE.** Corporate owns brand/company/policies/B2B links; Commerce owns B2C and B2B ordering on one engine; Admin owns protected operations; Locations owns public outlet discovery.
- Admin P0 manages products, categories, variants, B2C/B2B prices, images, channel visibility, orders, business applications/verification, quotes, homepage/content, delivery configuration and outlet publication without frontend code changes. Offers/coupons are P1.
- Business policies and catalogue values are not final. Never invent prices, MOQ values, tier boundaries, delivery charges, delivery areas, operating hours, cutoffs, slot availability, SKUs, tax rates, refund/cancellation rules, lead times, deposits, certifications or allergen claims. Mark unknowns as TBD in `docs/`.
- Working assumptions to confirm: INR, Asia/Kolkata, English (`en-IN`) at launch.
- Canonical source of truth: `docs/00`–`docs/60` in this repository, including the approved Phase 02 UI/UX baseline, the Phase 02.1 reconciliation, the UDE architecture set, the Phase 03 technical blueprint and the Phase 03.1 decision-closure research, with founder-approved decisions separated from technical recommendations. The founder-supplied pack in `BAKINFY_Project_Documentation/` is the product source baseline; the prior root drafts are archived at `docs/archive/root-drafts-2026-11-19/` and are historical only. Update the affected canonical doc and traceability matrix when a decision changes.

## Approved scope decisions — 2026-11-19

- Configurable delivery date and time-slot selection is P0; advanced capacity-aware allocation is P1. Only admin-configured valid dates/slots may be shown.
- Custom-cake enquiry and quotation is P0; direct add-to-cart custom-cake purchase is deferred.
- Admin P0 includes homepage hero/banner, featured sections, featured categories, category visibility/ordering, B2C/B2B quote management, product/variant/pricing, orders and business applications/verification.
- Coupons/promotions are P1, not mandatory initial-release functionality.
- Razorpay is the confirmed payment provider. Sandbox integration comes first and production configuration is verified separately. Maintain `payment_attempts`, provider event IDs and idempotent webhook handling; verify server-side; never infer paid from a redirect; a failed retry must not overwrite an earlier successful attempt.
- Order status, payment status and fulfilment status are separate and use the confirmed state machines in `docs/06` §5 and `docs/19` §10. Quote states and terminal states are confirmed in `docs/06` §8. Acceptance is not payment.
- Fixed wholesale prices, quantity tiers and negotiated overrides are required. **Price precedence is CONFIRMED**: active negotiated override > applicable quantity tier > base wholesale. Do not stack sources; validate business, variant, validity dates, quantity and channel server-side.
- B2C guest checkout is allowed and accounts are optional. Guest order access requires a secure token plus verified contact channel; an order number alone never exposes order data. Account holders see only their own orders.
- Public B2B registration/application is allowed, but wholesale pricing, ordering and quote details require approved business membership enforced server-side.
- Host-qualified canonical quote/admin routes: `shop /quotes/[secureToken]`, `shop /account/quotes/[quoteId]`, `shop /business/quotes/[quoteId]`, `admin /quotes/[quoteId]` and `admin /login`. Quote token links are private, revocable and `noindex`; token identifies the quote but does not authorise disclosure or acceptance. No personal information in URLs.
- Admin is usable from 320px with collapsible navigation, single-column forms, mobile record cards and clearly labelled horizontal scrolling only for genuinely two-dimensional tables.

## UDE architecture — founder-approved (`ADR-001` 2026-11-20, **amended 2026-11-27: Single-App `/x` System**); technical ADRs `002`–`009`

- **Single unified frontend application (`ADR-001` amended 2026-11-27):** **ONE BRAND. ONE UNIFIED APPLICATION (`www.bakinfy.com` -> `apps/corporate`).** All subdomain apps (`admin.bakinfy.com`, `locations.bakinfy.com`, `shop.bakinfy.com`, `partners.bakinfy.com`, `franchise.bakinfy.com`) are retired. Everything runs on `www.bakinfy.com` with `/x` path-based routing: Storefront & Brand (`/`, `/shop`, `/categories/[slug]`, `/products/[slug]`, `/checkout`, `/custom-cakes`, `/about`, `/our-kitchen`, `/contact`, `/faq`, `/login`), Protected Admin (`/admin`, `/admin/login`, `/admin/dashboard`, `/admin/products`, `/admin/categories`, `/admin/content`, `/admin/orders`, `/admin/quotes`, `/admin/delivery`), and Public Locations (`/locations`).
- Backend framework (`ADR-003`, accepted 2026-11-25; pre-T3 spike pending) & ORM (`ADR-004`, accepted 2026-11-25); hosting (`ADR-008`, proposed) — founder-selected for review: one modular-monolith backend (NestJS + `FastifyAdapter`, `NodeAdapter` v12+ alternative) on Cloud Run Mumbai (`asia-south1`) and one central Supabase PostgreSQL database (`ap-south-1` Mumbai, Supabase Studio for DB admin; do not introduce Neon) via Prisma ORM with module-owned tables. No four databases, no microservices and no duplicated catalogue/pricing/order logic.
- Admin (`/admin/*`) has no public registration, enforces `aal2` MFA, uses host-only `HttpOnly` session cookies, and sets `noindex, nofollow`. Locations (`/locations`) is public, anonymous and publishes only Admin-approved outlet records; it never promises delivery or pickup availability.
- Approved technical choice (`ADR-002`, 2026-11-25): Turborepo + pnpm monorepo with shared packages; npm workspaces is the documented fallback.
- Accepted background jobs (`ADR-005`, 2026-11-25): durable PG outbox/jobs + bounded in-process runner on Cloud Run `min-instances >= 1` always-allocated CPU; no separate worker deployment initially (subject to leases/recovery, idempotency, retries/DLQ, 10s `SIGTERM` drain and DB pool sizing validation).
- Approved identity (`ADR-006`, founder-approved 2026-11-27): Supabase Auth (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`) paired with host-only `__Host-` sessions and NestJS JWT verification + authorization authority. No blanket `.bakinfy.com` cookie; no cross-app token in a URL; no browser `localStorage` tokens. Guest checkout remains supported independently.

## Phase discipline

- Work phase by phase. `ADR-001` is founder-approved (2026-11-20); `ADR-002` through `ADR-009` remain **Proposed** (revised in Phase 03.1.1 on 2026-11-25) pending final founder review.
- The Phase 01 baseline (`docs/00–14`), Phase 02 UI/UX baseline (`docs/15–23`), UDE architecture (`ADR-001`) and technical stack ADRs (`ADR-002`–`009`) remain **Proposed** (see above). Do not start Phase 04 or feature/DB/auth/payment implementation until `ADR-002` through `ADR-009` are approved.
- Do not build the full storefront, auth, payments, admin, Locations or integrations in a documentation/foundation phase.
- Ask before irreversible decisions: monorepo/package manager adoption, four host/DNS model, backend deployment shape and API ingress, admin hosting model, cart/session implementation, B2B verification workflow details, inventory model, storage provider, deployment target, cancellation/refund windows, quote validity/deposits, admin role matrix, Locations hours/services/city coverage and provider configuration beyond Razorpay.
- Update the affected docs when a decision changes; docs are part of the deliverable.

## Non-negotiables

- Server Components by default. Add `"use client"` only when interaction requires it.
- Strict TypeScript; no `any`. Validate untrusted input with Zod when the relevant phase introduces it.
- No fake authentication, payments, order processing, catalogue data or admin data presented as production functionality. Integrations are later phases.
- Never expose secrets or Supabase service-role keys to client code. Server-side only.
- Do not hardcode catalogue prices, stock, SKUs or B2B tiers in presentation components. Data will come from the database.
- Do not copy competitor branding, copy, images or proprietary code. Use licensed or original assets.
- Preserve the managed Next.js block and any `nextjs-agent-feedback` block that `next dev` writes.
- No blanket `.bakinfy.com` session cookie; sessions are host-scoped and audience-bound. No cross-app token in a URL, no session in `localStorage`.
- No application imports another application's routes, server modules or client bundles. No frontend connects directly to PostgreSQL or a provider secret.
- Locations renders only Admin-published outlet facts; never infer hours, services, accessibility or delivery/pickup availability.

## Project shape

- One Next.js App Router app at the repo root (`app/`); no `src/`. The `@/*` alias maps to the repo root.
- npm/pnpm workspace setup: Turborepo + pnpm is the proposed target (`ADR-002`), npm workspaces the fallback. `next` requires Node >= 20.9.
- Verify existing workspace with `pnpm run lint`, `pnpm run typecheck`, `pnpm run build`, and `pnpm run contract-check` (or root `npm run lint`, `npx tsc --noEmit`, `npm run build` for the legacy root `app/`).
- Planned boundaries (partially scaffolded in workspace): `packages/*`, `apps/*`, `services/api`, `docs/`.
- Legacy root `app/` foundation remains preserved alongside the workspace scaffold (`apps/corporate`, `apps/commerce`, `apps/admin`, `apps/locations`, `services/api`, `packages/*`); hosting/deployment target (`ADR-008`) remains Proposed.

## Commands

- `npm run dev` — Turbopack dev server. If one is already running, Next points at `.next/dev/lock` instead of starting a second server.
- `npm run build` — production build, including type-checking and Cache Components prerender validation; it does not run ESLint.
- `npx next build --debug-prerender` — readable prerender stacks when a build fails (never deploy that build).
- `npm run lint` — ESLint 9 flat config. `next lint` no longer exists. Single file: `npx eslint app/page.tsx`.
- `npx tsc --noEmit` works only after `next dev`/`next build` generated `.next/types/` and `next-env.d.ts`; never edit either (both generated; `next-env.d.ts` is gitignored).

## Framework notes

- Stack: Next.js 16.4.6, React 19.3.0, Tailwind CSS 4.3.3, ESLint 9. Read the version-matched docs in `node_modules/next/dist/docs/` before framework work.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`: `use cache`/`cacheLife`/`cacheTag` and PPR are active; `dynamic`, `dynamicParams`, `revalidate`, `fetchCache` and `runtime` route segment configs are unavailable. Uncached data or `params`/`cookies()`/`headers()` outside `<Suspense>` fail `next build`.
- `<Link>` prefetching defaults to the per-route App Shell; `prefetch={true}` requests the full page.
- `LayoutProps<"/">`, `PageProps` and similar are generated route types; don't hand-write them.
- Dev server MCP endpoint `/_next/mcp` (on by default) exposes routes, logs and compilation issues without a full build.
- Tailwind v4 is wired through `turbopack.rules` with `@tailwindcss/turbopack`; there is no PostCSS step and no `tailwind.config.*`. Tokens live in `app/globals.css` via `@theme` / `@theme inline`.

## Design rules

- Palette tokens: `navy` #182D71, `gold` #C6A66B, `ivory` #F7F2E8, `cocoa` #563B32, `biscuit` #D5B99A, `caramel` #A66C4C. Semantic tokens: background, foreground, surface, primary, accent, muted, border.
- Champagne gold is an accent/decorative colour: use navy text on gold, never white text on gold; do not use gold or caramel for small body text on ivory/white. Prefer navy/cocoa on light surfaces.
- `font-display` is the editorial serif stack; `font-sans` is Geist Sans. Use display type for headings/quotes, sans for UI and body; keep fallbacks.
- Follow `docs/04-ui-ux-design-specification.md` for spacing, containers, breakpoints, radii, shadows, component states and accessibility. WCAG 2.2 AA is the target: keyboard access, visible focus, labels, 44px preferred targets, reduced motion.
- Framer Motion only when motion adds meaning; no gratuitous animation and no hover-only information.
- Custom cakes are enquiry/quote only in P0; do not build a custom-cake add-to-cart customiser.

## Managed blocks

- The `nextjs-agent-rules` block above is managed by `next dev` (see `node_modules/next/dist/server/lib/generate-agent-files.js`). Keep and commit it; deleting it just recreates the change.
- `experimental.agentFeedback` is enabled, so `next dev` may also add a managed feedback block. Follow its reporting pass and leave the block intact.
