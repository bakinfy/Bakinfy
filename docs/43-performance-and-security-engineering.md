# 43 — Performance and Security Engineering

> Status: Phase 03 technical design. Targets are provisional engineering budgets, not founder-approved commercial SLAs.

## 1. Performance targets (provisional)

| Metric | Target | Scope |
| --- | --- | --- |
| LCP | p75 ≤ 2.5s | Public/catalogue pages on representative mobile |
| INP | p75 ≤ 200ms | Interactive pages | 
| CLS | p75 ≤ 0.1 | All public pages |
| API read p95 | ≤ 300ms target | Catalogue/location reads excluding cold start |
| Checkout validate p95 | ≤ 800ms target | Server revalidation + pricing |
| Order create p95 | ≤ 1s target | Before provider handoff |
| Admin list p95 | ≤ 500ms target | 100-row tables |
| Image payload | budgets TBD | Per page class |
| JS payload | budgets TBD | Per app, Client Components leaf-level |

Targets must be measured in staging before being treated as achievable. No uptime percentage or refund commitment is implied.

## 2. Rendering and caching

- Server Components by default; Client Components only for state/effects/browser APIs (verified against installed Next.js docs).
- `cacheComponents: true` and `partialPrefetching: true` are active in the current config.
- `use cache` + `cacheLife` for public catalogue/content/location data; `cacheTag` for publish invalidation.
- Private data uses explicit no-store/private behaviour; no public cache key includes customer/business identity.
- Route Handlers with Cache Components follow prerender model; webhook handlers are dynamic and private.
- `<Link>` prefetch defaults to App Shell; avoid `prefetch={true}` unless full page is justified.

## 3. Database performance

- Index strategy from `docs/32`; add indexes with query evidence.
- Connection pooling: pooled URL for app traffic, direct URL for migrations/admin. Prisma official docs warn that swapping them causes asymmetric failures.
- Bound concurrency in job runner to protect DB connections.
- Avoid N+1 through repository-level eager loading or explicit joins.
- Use read-only views/read models for admin reporting if needed; never write to another module's tables.
- Query timeouts and statement limits configured per environment (values TBD).

## 4. Image and font delivery

- `next/image` with explicit dimensions and `sizes`; priority only for LCP.
- Responsive variants in approved storage/CDN pipeline.
- `next/font` with limited subsets; no unlicensed fonts.
- No layout shift from late font/image loading.
- Public media cached immutably by version/hash.

## 5. Security controls

### 5.1 Input validation

- Zod schemas at HTTP and Server Action boundaries.
- Allow-listed query params; strict body keys where practical.
- Server rejects client prices, discounts, tax, business IDs, roles and approval flags.
- Slugs and references validated before lookup.
- File uploads validated by actual content, size and purpose (`docs/38`).

### 5.2 Authorization

- Deny by default; permission check in owning module.
- Host-qualified sessions; no blanket cookie.
- Tenant scope on every B2B query.
- Capability tokens single-purpose and revocable.
- Admin facade only for staff audience.

### 5.3 Headers and browser controls

- Per-app CSP; Admin strictest with `frame-ancestors 'none'`.
- HSTS on HTTPS hosts after domain approval.
- `X-Content-Type-Options: nosniff`.
- Referrer policy that omits private paths.
- Minimal permissions policy.
- CSRF tokens + SameSite + Origin validation on mutations.
- Exact-origin CORS; no wildcard with credentials.

### 5.4 Dependency and secret security

- Pin framework versions; review upgrade notes before changes.
- Dependency audit and secret scan in CI when introduced.
- No secrets in `NEXT_PUBLIC_*`, source control, logs or prompts.
- Rotate secrets per `docs/40`.

## 6. Rate limiting and abuse

| Surface | Control |
| --- | --- |
| Login/session exchange | Per IP + account throttling, lockout policy TBD |
| Public forms/enquiry/contact | Per IP + abuse protection |
| Search | Per IP/session query limit |
| Capability verification | Strict attempt limit; non-enumerating |
| Webhook | Signature verification + provider IP allow-list where supported |
| Checkout/order | Idempotency + per-account limit |
| Admin mutations | Permission + audit + confirmation |

Provider choice TBD.

## 7. Resilience

- Timeouts on all provider calls; retry only idempotent operations.
- Circuit breaker for notification/payment provider calls where appropriate.
- Queue/backlog alerts from `docs/42`.
- Graceful degradation: product cache stale with refresh indicator; map failure keeps address; payment pending state explains known facts.
- Independent app rollback.
- Expand–contract migrations.

## 8. Expansion support

The design supports additional regions/outlets without fundamental redesign because:

- `outlets` records are independent of commerce orders.
- Inventory records can gain location scope later.
- Fulfilment configuration is module-owned and data-driven.
- Pricing remains channel/business scoped, not location-specific at launch.
- No multi-warehouse assumptions are embedded in P0 logic.

National-scale traffic and multi-region deployment are not designed for at launch.

## 9. Error budgets (provisional)

- Error budget definition requires founder/operations approval.
- Until approved, use internal release gates: no unresolved critical/high security finding; no unresolved P0 AC/T failure; contract compatibility passes.

## 10. Related documents

- `docs/09`, `docs/39`, `docs/41`, `docs/42`
