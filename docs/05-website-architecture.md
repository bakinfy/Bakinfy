# 05 — Website Architecture

> Status: Phase 02.1 architecture extended by the UDE architecture (`docs/24`–`docs/28`) with founder-approved applications/domains and separately labelled technical recommendations. Integrations are planned, not implemented. Decisions marked TBD require approval before implementation. This document applies the installed Next.js foundation to the four-application target; it does not copy the founder pack's proposed `src/` structure.

## 1. Goals and topology

The target is **one brand, four independently deployed Next.js applications and one shared modular-monolith backend**:

| Application | Host | Frontend owns |
| --- | --- | --- |
| Corporate | `www.bakinfy.com` | Brand, company, products overview, manufacturing, contact, policies, B2B links |
| Commerce | `shop.bakinfy.com` | B2C and B2B catalogue, cart, checkout, payments UX, orders, quotes |
| Admin | `admin.bakinfy.com` | Protected staff operations, including locations |
| Locations | `locations.bakinfy.com` | Public outlet discovery and approved city pages |

The backend owns business rules and persistence. One central PostgreSQL database is shared by backend modules; there is no database per application. Admin is not a route group inside Commerce, and Locations is not a route group inside Corporate. The current root `app/` is a temporary foundation, not this target.

The route contract is `docs/02`. The system context is `docs/24`; application boundaries are `docs/25`; modules/API are `docs/26`; identity is `docs/27`.

## 2. Installed stack

| Layer | Current choice | Target note |
| --- | --- | --- |
| Framework | Next.js 16.4.6 App Router | One app per UDE application; Turbopack |
| UI runtime | React 19.3.0 | Server Components by default |
| Language | TypeScript 5, strict | No `any`; contracts generated |
| Styling | Tailwind CSS 4.3.3 via `@tailwindcss/turbopack` | Shared design tokens; no PostCSS/tailwind config unless replaced |
| Lint | ESLint 9 + `eslint-config-next` | Shared config; per-project checks |
| Package manager | npm with root `package-lock.json` | Working target: pnpm workspace + Turborepo; npm workspaces fallback; founder approval required |
| Runtime | Node.js ≥ 20.9 | Required by Next.js 16 |
| Backend | Not implemented | One separately deployed modular monolith |
| Database | Not implemented | One central PostgreSQL database |

Planned later: PostgreSQL, identity provider, Razorpay, object storage, Zod, Framer Motion when justified, notification and analytics providers. No integration exists today.

## 3. Next.js configuration consequences

`next.config.ts` currently enables:

- `cacheComponents: true` — `use cache`, `cacheLife`, `cacheTag`, PPR and static shells are active.
- `partialPrefetching: true` — `<Link>` prefetches the per-route App Shell by default.
- `experimental.agentFeedback: true` — `next dev` may manage a feedback block in `AGENTS.md`.
- `turbopack.rules` — CSS is processed by `@tailwindcss/turbopack`.

Consequences:

- `dynamic`, `dynamicParams`, `revalidate`, `fetchCache` and `runtime` route segment configs are unavailable.
- Uncached data and request-time values (`params`, `cookies()`, `headers()`) outside `<Suspense>` fail `next build`.
- Use `use cache` for public data that should be cached; use `cacheTag` and revalidation after Admin mutations.
- Do not add PostCSS or `tailwind.config.*` unless the CSS pipeline is intentionally replaced.
- `<Link prefetch={true}>` requests the full page; the default is the App Shell.
- Generated route types (`PageProps`, `LayoutProps`) must not be hand-written.
- Each application must independently satisfy these constraints; one app's cache configuration must not be imported into another.

## 4. Layers

1. **Experience:** Corporate pages, Commerce B2C shell, Commerce B2B shell, Admin, Locations.
2. **Application/BFF:** server components, server actions and route handlers local to each application.
3. **Domain contracts:** typed request/response schemas and invariant rules.
4. **Backend modules:** authoritative business rules and use cases.
5. **Data:** repositories, transactions, migrations and read models in the shared database.
6. **Integrations:** payment, notifications, media, identity and analytics.
7. **Operations:** logs, monitoring, audit, backup and deployment.

Dependency direction: experience → application/BFF → backend contract → domain module → data/integration. Domain code must not depend on React or provider SDKs. Applications never import another application's server internals.

## 5. Source structure

The current repository uses a root `app/` and no `src/`; `@/*` maps to the repository root. That is the foundation state only.

Target monorepo (not created; subject to UDE approval):

```txt
apps/
  corporate/       # www
  commerce/        # shop: B2C + B2B
  admin/           # admin
  locations/       # locations
services/
  api/             # modular-monolith backend
packages/
  design-tokens/
  ui/
  contracts/
  auth/
  analytics/
  config/
  testing/
docs/              # canonical docs 00–45
public/            # licensed assets only
```

Within each application:

```txt
app/                 route tree and layouts
components/          application-local domain components
lib/                 formatting, validation, local utilities
server/              server-only BFF/data access
types/               application-local types
```

Rules:

- No `app/`, `/admin`, `/business` or `/locations` single-app structure is the target.
- No `src/` migration unless a separate approved decision changes it.
- Applications may import `packages/*`; they may not import each other.
- A package does not contain business logic unless it is the backend's domain package.
- Server-only data access stays in `server/`; never import it into Client Components.
- Shared UI primitives live in `packages/ui/`; domain components remain local until proven reusable.
- Route groups in parentheses are organisational only and do not change URLs.

## 6. Rendering and caching

- **Server Components:** layouts, catalogue pages, product detail shell, content pages, Admin pages, Locations pages.
- **Client Components:** filters, gallery, quantity controls, delivery date/time picker, checkout forms, location finder/map, Admin tables/forms and other interactive islands.
- **Static/content:** marketing and policy pages where no request-time data is needed.
- **Cached public data:** categories, products, public prices, availability, published content and published locations.
- **Never publicly cached:** cart, checkout, account, B2B catalogue/prices, business data, orders, quotes, quote access tokens, Admin data and Admin sign-in.
- Use `<Suspense>` for request-time data and slower public reads.
- Revalidate public caches by tag after Admin publish/price/category/content/location changes. Each application owns its cache namespace.
- Private data uses server-side session checks and explicit no-store behaviour. Private quote and Admin routes are also `noindex`.
- Locations publication invalidates Locations caches; it does not flush Commerce catalogue caches.

Custom-cake pages are content/enquiry, not a product customiser. No custom-cake price or add-to-cart path exists in P0.

## 7. Data flow

```txt
Server Component / Route Handler / Server Action (application)
        ↓
server-side typed API client
        ↓
Modular-monolith backend module
        ↓
PostgreSQL + constraints/RLS where used
```

- Recalculate prices, MOQ, tiers, discounts and totals on the server. Never trust client-submitted prices.
- B2B precedence is active negotiated override > applicable quantity tier > base wholesale, with no stacking.
- Store immutable order line snapshots (name, variant, unit price, quantity, applied rules and source).
- Snapshot accepted quote prices and terms when the quote is accepted and preserve them through order conversion; quote acceptance is not payment.
- Use one validation schema per boundary; generate shared DTO types from the API contract.
- Prefer explicit service functions over scattered queries in components.
- Payment/provider calls occur only in server-side backend integration modules. Guest order and quote access are resolved through server-side token hashes plus recipient verification, not client-trusted references.
- No browser connects directly to PostgreSQL, storage admin APIs or Razorpay secrets.

## 8. Access model

| Actor | Access | Application boundary |
| --- | --- | --- |
| Visitor | Published public catalogue/content; public wholesale landing; search; enquiry/contact forms; guest checkout; published locations | Corporate, Commerce, Locations |
| Guest customer | Own order only after secure token access plus verification of the order contact channel; own custom-cake enquiry/quote only after secure token access plus recipient verification | Commerce |
| Account customer (optional) | Own profile, addresses, cart, orders and quotes | Commerce |
| Applicant | Own business application/status | Commerce |
| Approved business member | Permitted B2B catalogue, prices, quotes and business orders; quote detail requires active membership and tenant scope | Commerce |
| Suspended/rejected business | No protected catalogue/prices/orders/quotes | Commerce |
| Staff/admin | Role-limited Admin operations after separate staff sign-in; no public admin registration | Admin |

All access decisions are server-side. Browser role, approval or price claims are never trusted. An order number or quote reference alone never authorises data. Secure guest tokens are unguessable, revocable, stored as hashes and never contain personal information in the URL. RLS is defence in depth, not a substitute for server checks. The exact role/permission matrix is TBD; proposed roles are `super_admin`, `catalogue_manager`, `order_manager`, `support`.

Host-scoped sessions are mandatory. A Commerce session is not valid on Admin, and Admin is not served on a public host. See `docs/27`.

## 9. Domain modules

Backend modules, not application route groups:

- **Identity and access:** accounts, staff identities, audiences, sessions, roles, business memberships and capabilities.
- **Catalogue:** categories, products, variants, media, publication, channel visibility.
- **Pricing:** fixed retail, fixed wholesale, quantity tiers, business overrides, quote pricing; one server-side resolver.
- **Cart:** B2C and B2B line intents; revalidation; no price authority.
- **Checkout/Orders:** serviceability, delivery date/time slot, totals, order snapshots, fulfilment state.
- **Payments:** Razorpay order creation, verification, webhook processing, payment attempts, refunds (later policy).
- **Business accounts:** applications, verification, membership, suspension.
- **Quotes:** B2C custom-cake enquiries and B2B quote requests/responses/conversion.
- **Fulfilment:** configured areas/slots, status transitions and order delivery details.
- **Locations:** outlets, addresses, hours, services, city/area publication, public read model.
- **Content:** homepage hero/banner, featured sections/categories, content pages, SEO fields.
- **Admin/audit:** permission checks, operational read models and append-only audit.
- **Notifications/integrations:** provider adapters and retryable side effects.

Module table ownership is in `docs/26` §4 and `docs/06` §14. No module writes another module's tables.

## 10. Pricing and channel rules

The pricing service is the only authority. Inputs include channel, authenticated customer/business, variant IDs, quantities, approved quote context and fulfilment context. Outputs include item unit prices, line totals, subtotal, discounts, tax, delivery, total, currency and a safe explanation.

Supported P0 structures:

- fixed B2C price;
- fixed B2B wholesale price;
- B2B quantity tiers;
- customer-specific negotiated overrides.

**CONFIRMED price precedence:** active negotiated business override > applicable quantity tier > base wholesale. Only one source applies; sources do not stack. The resolver must validate the business, variant, validity dates, quantity and channel on the server before applying a source. A stale, out-of-window or inapplicable override is ignored, and the next eligible source is evaluated. No tier boundary, MOQ, discount or override value may be invented.

B2B prices and override existence must never appear in public API responses or public caches. Only approved businesses see protected prices. B2C and B2B use the same resolver and order foundation, not separate pricing implementations.

## 11. Payment and order state

Order status, payment status and fulfilment status are separate capabilities owned by different backend modules. Razorpay is the confirmed payment provider; integration starts in sandbox and production account/payment-method configuration is verified separately.

- **Order status:** `pending_payment`, `confirmed`, `cancelled`, `completed`. `pending_payment → confirmed` only on verified paid payment; `pending_payment`/`confirmed → cancelled` only under approved cancellation rules; `confirmed → completed` when fulfilment reaches `delivered` or `picked_up`. `cancelled` and `completed` are terminal.
- **Payment status:** `not_started`, `pending`, `authorized`, `paid`, `failed`, `cancelled`, `refund_pending`, `partially_refunded`, `refunded`. A retry may move `failed`/`cancelled` to `pending`, but a failed retry must never overwrite an earlier successful attempt or a `paid` order. `authorized` does not confirm an order; capture must be verified as `paid`. Refunds follow approved policy only.
- **Fulfilment status:** `not_started`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `picked_up`, `cancelled`. Delivery uses `ready → out_for_delivery → delivered`; pickup uses `ready → picked_up`. `delivered`, `picked_up` and `cancelled` are terminal. Cancellation from a non-terminal state follows approved cancellation rules.

Rules:

- Create a provider order server-side; never trust a client amount.
- Verify payment signature and webhook signature server-side.
- Treat webhook delivery as at-least-once; persist provider event IDs and process idempotently.
- Handle repeats and out-of-order events; preserve the first verified successful payment.
- Never mark an order paid from a client callback alone.
- Store one or more `payment_attempts` per order; each attempt can carry `authorized`; never store card/CVV/bank credentials.
- Admin views provider-verified truth; it cannot "mark as paid".
- Refund, partial payment, COD and invoicing policy remain TBD.

## 12. Delivery, locations and custom cakes

Configurable delivery date/time selection is P0. Only Admin-configured valid dates/slots may be shown; the slot is revalidated before payment/order confirmation. Advanced capacity-aware allocation, reservation and route optimisation are P1 or later. Areas, PINs, fees, hours, cutoffs and capacity are TBD.

Locations is a separate public application. Outlet publication does not by itself prove delivery or pickup availability. Commerce checkout reads Fulfilment configuration; a Locations page may show only configured, approved service labels. Delivery/pickup promises are never inferred from a published outlet.

Custom cakes use the P0 enquiry/quote workflow. Direct add-to-cart purchase is deferred. Lead time, deposit, capacity and pricing remain TBD. Quote access uses `/quotes/[secureToken]` for verified guests or `/account/quotes/[quoteId]` for authorised account customers; B2B quote detail uses `/business/quotes/[quoteId]` and requires a server-checked approved membership.

## 13. Transactions and idempotency

Use a transaction or equivalent atomic operation for:

- order + line snapshot creation;
- payment attempt creation and provider event application;
- quote acceptance, accepted-term snapshot and conversion;
- business approval + audit;
- location publish/archive + audit;
- inventory reservation if the approved model requires it.

Use idempotency keys/unique constraints for order creation, payment attempt creation, quote acceptance/conversion, location publication side effects and provider event IDs. A duplicate request must return the same safe result, not create a second order/payment/conversion.

## 14. Content and Admin operations

Homepage hero/banner, featured homepage sections, featured categories, category ordering, editable content pages and location records are P0 Admin capabilities. Content is structured data, not hardcoded JSX. Publishing invalidates only the relevant public cache tag and application. Sensitive content/price/approval/order/location actions are audited.

Corporate and Locations read published content/location data through the backend contract. Commerce links to canonical Corporate policies rather than maintaining a second legal copy.

## 15. Error handling and observability

- Typed expected domain errors; safe user messages; no stack traces/SQL/secrets.
- Request correlation ID propagated across application, backend, provider and audit.
- Retry only idempotent operations; provider retries handled explicitly.
- Log payment/application/order/location failures without full sensitive payloads.
- Error tracking, alerting and audit retention remain TBD.
- Cache invalidation failure is surfaced as a pending operational task, not hidden.

## 16. Performance, security and application isolation

- Keep Client Components small and leaf-level; never ship Admin code to public routes.
- Each application has its own build, bundle, environment, cookie audience and deployment.
- Use `next/image` with correct sizes; priority only for the LCP image.
- Use `next/font`; avoid layout shift and unnecessary families.
- Cache public catalogue/location reads; revalidate by tag after Admin changes.
- Measure Core Web Vitals; targets p75 LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 once measurable.
- Secrets in server environment variables only; never in `NEXT_PUBLIC_*`.
- No service-role client in the browser.
- Server authorization for every private read/write; RLS on exposed tables.
- CSRF protection for cookie-authenticated mutations; exact-origin CORS; validate redirects/callbacks.
- Rate-limit public forms, search, quote requests and auth endpoints.
- Sanitise/escape user content; never render untrusted HTML.
- Host-scoped sessions only; no blanket `.bakinfy.com` cookie.
- Admin host uses the strictest CSP and is never framed.

## 17. Decisions recorded and remaining

**Recorded:**

- Four independent applications: Corporate, Commerce, Admin, Locations.
- One shared business backbone: modular-monolith backend and one central PostgreSQL database.
- Commerce owns B2C and B2B on one engine with separate shells and access rules.
- Admin is a dedicated application with no public registration; founder-approved root-level routes replace the former `/admin/*` prefix.
- Locations is a separate public application, not a Corporate route group.
- Host-scoped sessions; no blanket parent-domain cookie.
- Server Components by default.
- Separate order/payment/fulfilment statuses.
- Razorpay with sandbox-first verification.
- Configurable slot selection P0; capacity allocation P1.
- Custom-cake enquiry P0; direct purchase deferred.
- Content and quote management P0.
- Guest checkout allowed with optional accounts.
- B2B approved-membership access and confirmed price precedence.
- Secure quote/order access routes.
- Admin usable at 320px.

**Remaining ADR/decision items:**

- Turborepo + pnpm vs npm workspaces.
- Backend framework, ORM, migration tool and API ingress.
- Identity provider and session/token lifetimes.
- Inventory/availability model.
- Cancellation/refund policy and payment/refund lifecycle details.
- Media/storage, notification provider, analytics/consent.
- Deployment target, DNS and hosting.
- Admin role/permission matrix.
- Search implementation.
- Locations commercial data, opening hours, services and city coverage.

See `docs/13-open-decisions-and-assumptions.md` and `docs/24`–`docs/28`.
