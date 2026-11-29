# 05 — Technical Architecture

> Status: foundation. Integrations are planned, not implemented. Decisions marked TBD require approval before implementation.

## 1. Current stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16.4.6 App Router | Turbopack is the default bundler for dev and build |
| UI runtime | React 19.3.0 | Server Components by default |
| Language | TypeScript 5, strict | `noEmit`, bundler resolution |
| Styling | Tailwind CSS 4.3.3 | Loaded through `@tailwindcss/turbopack` |
| Lint | ESLint 9 + `eslint-config-next` | Flat config in `eslint.config.mjs` |
| Package manager | npm | `package-lock.json` is authoritative |
| Runtime | Node.js >= 20.9 | Required by Next.js 16 |

Planned later: Supabase PostgreSQL/Auth, Razorpay, Cloudinary or Supabase Storage, Zod, Framer Motion when justified.

## 2. Next.js configuration

`next.config.ts` currently enables:

- `cacheComponents: true` — `use cache`, `cacheLife`, `cacheTag`, PPR and static shells are active.
- `partialPrefetching: true` — `<Link>` prefetches the per-route App Shell by default.
- `experimental.agentFeedback: true` — `next dev` may manage an agent feedback block in `AGENTS.md`.
- `turbopack.rules` — CSS is processed by `@tailwindcss/turbopack`.

Consequences:

- `dynamic`, `dynamicParams`, `revalidate`, `fetchCache` and `runtime` route segment configs are unavailable.
- Uncached data and request-time values (`params`, `cookies()`, `headers()`) outside `<Suspense>` fail `next build`.
- Use `use cache` for public data that should be cached; use `cacheTag` and revalidation after admin mutations.
- Do not add PostCSS or `tailwind.config.*` unless the CSS pipeline is intentionally replaced.

## 3. Rendering strategy

- **Server Components:** layouts, catalogue pages, product detail shell, content pages, admin pages.
- **Client Components:** filters, gallery, cake customiser, quantity controls, slot picker, checkout forms, interactive admin tables.
- **Static/content:** marketing and policy pages.
- **Cached public data:** categories, products, public prices, availability and content.
- **Never cached publicly:** cart, checkout, account, B2B pricing, admin data.
- **Streaming:** use Suspense boundaries for slower public data; avoid blocking the static shell with request-time APIs.

Client Components must not import server-only data modules. Pass serialisable props from the server.

## 4. Planned project structure

```txt
app/                  routes, layouts, route groups
components/
  ui/                 design-system primitives
  <domain>/           product, cart, checkout, wholesale, admin components
lib/                  formatting, validation schemas, shared utilities
server/               server-only data access and services
types/                shared domain types
docs/                 product, design and engineering decisions
public/               licensed static assets
```

Do not create empty folders or abstractions before the phase that needs them. Keep server data access out of `components/`.

## 5. Data flow

```txt
Server Component / Route Handler / Server Action
        ↓
server/ service or repository
        ↓
Supabase client (server-side)
        ↓
PostgreSQL + RLS
```

- Recalculate prices, MOQ, tiers and totals on the server. Never trust client-submitted prices.
- Store order line snapshots (name, variant, unit price, quantity) so later catalogue edits do not rewrite history.
- Use one validation schema per boundary; share types between client and server where safe.
- Prefer explicit service functions over scattered Supabase queries in components.

## 6. Authentication and authorization (planned)

- Supabase Auth for B2C and B2B identities.
- Session handling on the server; do not expose service-role keys.
- Roles: customer, B2B member, B2B owner/admin, BAKINFY staff, BAKINFY admin. Final role model TBD.
- B2B access requires an approved business; verification status must be checked server-side on every protected request.
- Admin access requires an explicit role check, not just a hidden route.
- RLS is defence in depth; server checks remain mandatory.
- Password reset, email/phone verification and session expiry are TBD.
- Guest checkout is TBD.

## 7. Payments (planned)

- Razorpay integration only when the business flow is approved.
- Create orders server-side; never trust a client amount.
- Verify payment signatures and webhook signatures server-side.
- Use idempotency keys and unique constraints to prevent duplicate orders/payments.
- Treat webhook delivery as at-least-once; make handlers idempotent.
- Never mark an order paid from a client callback alone.
- Refunds, partial payments, COD and invoicing are TBD.
- No fake payment success in development that could be mistaken for production behavior. Use provider test mode only.

## 8. Storage and images (planned)

- Cloudinary vs Supabase Storage is TBD.
- Store only asset metadata and URLs in PostgreSQL; binaries live in the chosen storage provider.
- Use `next/image`; configure remote patterns only for approved domains.
- Validate file type/size server-side; strip metadata where required.
- Use licensed/original images; no competitor assets.
- Image transformations and CDN strategy are TBD.

## 9. Validation and error handling

- Zod is planned; introduce it when the first form/API boundary is built.
- Validate on the client for UX and on the server for trust.
- Use a consistent error shape for APIs: stable code, human message, optional field errors.
- Do not leak stack traces, SQL, secrets or internal IDs to users.
- Map provider errors (payment, storage, email) to safe user-facing messages.
- Log server errors with correlation IDs; provider/TBD.

## 10. Security baseline

- Secrets only in server environment variables; never in `NEXT_PUBLIC_*`.
- No Supabase service-role client in the browser.
- Server-side authorization for every private read/write.
- RLS on all exposed Supabase tables.
- CSRF protection for cookie-authenticated mutations; use framework-supported patterns.
- Rate limiting and abuse protection TBD.
- Validate redirects and callback URLs.
- Sanitise/escape user content; never render untrusted HTML.
- Dependency and secret scanning TBD.
- PII minimisation and retention policy TBD.

## 11. Performance

- Keep Client Components small and leaf-level.
- Use `next/image` with correct sizes and priority only for the LCP image.
- Use `next/font`; avoid layout shift and unnecessary font families.
- Cache public catalogue reads; revalidate by tag after admin changes.
- Avoid shipping admin code to the storefront; route-level splitting.
- Measure Core Web Vitals before launch; targets LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75.
- Bundle analysis and performance budgets are TBD.

## 12. Environments and operations

- Local development: `npm run dev`.
- Preview/production hosting: TBD (Vercel is implied by the starter but not confirmed).
- Environment variables: define per environment once Supabase/Razorpay/storage are selected.
- Database migrations: Supabase CLI, once approved. No migrations in the foundation phase.
- Backups, restore drills, monitoring, alerting and incident process: TBD.
- CI: none configured. Add lint/typecheck/build/test gates when the test stack is chosen.

## 13. Major decisions requiring approval

1. Admin hosting: same app vs separate app/subdomain.
2. Cart persistence and guest checkout.
3. B2B verification workflow and role model.
4. Order/payment lifecycle and refund handling.
5. Storage provider.
6. Deployment target and environments.
7. Test stack and CI provider.
8. Analytics/consent and notification providers.

Record the decision and consequences in the relevant doc before implementation.
