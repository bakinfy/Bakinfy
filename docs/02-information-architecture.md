# 02 — Information Architecture

> Status: Phase 02.1 route contract extended by the UDE architecture (`docs/24`–`docs/28`) and Phase 03 technical blueprint (`docs/29`–`docs/45`). Domains and application boundaries are founder-approved; technical implementation choices remain separately gated. Documentation only; no route is implemented.
>
> This is the single route contract for the project. A canonical route is **application host + path**, never a path alone. Every existing route has been assigned to exactly one of the four applications without renumbering or removal.

## 1. Canonical route registry

### 1.1 Host keys

| Key | Application | Canonical host |
| --- | --- | --- |
| `C` | Corporate | `https://www.bakinfy.com` |
| `S` | Commerce | `https://shop.bakinfy.com` |
| `A` | Admin | `https://admin.bakinfy.com` |
| `L` | Locations | `https://locations.bakinfy.com` |

The apex `bakinfy.com` permanently redirects to `www.bakinfy.com`. The four exact hosts above are **founder-approved**. Admin uses **root-level routes** on its dedicated host; the former `/admin/*` prefix is not canonical and no redirect or duplicate canonical route is created. A route is always identified by host + path because Admin and Commerce now share path names such as `/login`, `/quotes/[quoteId]`, `/products` and `/locations`.

### 1.2 Corporate routes — `www.bakinfy.com` (9)

| Host + path | Page spec | Purpose | Access | Priority |
| --- | --- | --- | --- | --- |
| `C /` | PG-PUB-01 | Brand homepage: approved story, product-range overview, featured editorial content and clear Shop, Wholesale and Locations links. No cart or checkout on Corporate. | Public | P0 |
| `C /about` | PG-PUB-09 | Verified brand and company story | Public | P0 |
| `C /our-kitchen` | PG-PUB-10 | Verified central-kitchen and production story; no invented claims | Public | P0 |
| `C /contact` | PG-PUB-11 | Approved contact channels and abuse-protected form | Public | P0 |
| `C /faq` | PG-PUB-12 | Approved FAQ content | Public | P0 |
| `C /policies/shipping-delivery` | PG-PUB-13 | Canonical delivery policy; content TBD | Public | P0 |
| `C /policies/cancellation-refund` | PG-PUB-13 | Canonical cancellation/refund policy; content TBD | Public | P0 |
| `C /policies/privacy` | PG-PUB-13 | Privacy notice; content TBD | Public | P0 |
| `C /policies/terms` | PG-PUB-13 | Terms; content TBD | Public | P0 |

Corporate owns brand, company, products overview, manufacturing, careers/blog namespaces, contact, policies and B2B links. `/careers`, `/blog` and `/blog/[slug]` are reserved P1 namespaces, not canonical Day-One routes; no empty page ships until approved. Product cards on Corporate are published editorial references that link to Commerce; Corporate does not price, add to cart or create orders.

### 1.3 Commerce public routes — `shop.bakinfy.com` (6)

| Host + path | Page spec | Purpose | Access | Priority |
| --- | --- | --- | --- | --- |
| `S /shop` | PG-PUB-02 | All published, B2C-eligible products | Public | P0 |
| `S /categories/[slug]` | PG-PUB-03 | Category listing with filters, sort, pagination and empty state | Public | P0 |
| `S /products/[slug]` | PG-PUB-05 | Product detail, variants, server price, availability and add-to-cart | Public | P0 |
| `S /search` | PG-PUB-04 | Search results using real catalogue attributes | Public | P0 |
| `S /custom-cakes` | PG-PUB-06/07 | Custom/celebration cake enquiry and submitted state; not an immediate purchase | Public | P0 |
| `S /quotes/[secureToken]` | PG-PUB-08 | Private guest quote document and accept/decline entry; recipient verification required before details | Secure token holder after verification | P0 |

`/menu` is not canonical. The catalogue route is `/shop`; no production redirect is needed because no public route has shipped.

`/quotes/[secureToken]` is private and `noindex`. The token is unguessable, revocable and contains no personal information. It identifies the quote only; details and actions remain gated on recipient verification. B2B quotes hand off to `/business/quotes/[quoteId]` after authentication; account holders may use `/account/quotes/[quoteId]`.

### 1.4 Commerce B2C routes — `shop.bakinfy.com` (10)

| Host + path | Page spec | Purpose | Access | Priority |
| --- | --- | --- | --- | --- |
| `S /cart` | PG-B2C-01 | B2C cart review and quantity changes | Public/session | P0 |
| `S /checkout` | PG-B2C-02/03 | Contact, fulfilment, delivery date/time selection, review and payment entry | Session or secure guest flow | P0 |
| `S /order/confirmation/[reference]` | PG-B2C-04 | Confirmation using the opaque public order reference, with separate order/payment/fulfilment states | Owner session or secure guest token | P0 |
| `S /account` | PG-B2C-05 | Account overview | Customer | Conditional on account model |
| `S /account/orders` | PG-B2C-06 | Order history | Customer | Conditional on account model |
| `S /account/orders/[id]` | PG-B2C-07 | Order detail | Customer who owns the order | Conditional on account model |
| `S /account/quotes/[quoteId]` | PG-B2C-10 | Authorised customer quote detail and accept/decline | Signed-in customer authorised for the quote | Conditional on account model |
| `S /account/addresses` | — | Saved addresses | Customer | P1 unless accounts are required |
| `S /account/profile` | PG-B2C-09 | Profile | Customer | Conditional on account model |
| `S /login` | PG-B2C-08 | Customer/business sign-in | Public | Conditional on account model |

Checkout is a single route. Delivery details, date/time selection, review and payment may be steps within it; separate `/checkout/delivery` and `/checkout/payment` routes are not canonical.

Guest checkout is **CONFIRMED**; customer accounts are optional. A guest order is not accessible from its number or reference alone: the customer must use a secure owner-issued token and verify the contact channel used on the order. Account holders are authorised only for their own orders and quotes.

### 1.5 Commerce B2B routes — `shop.bakinfy.com` (13)

| Host + path | Page spec | Purpose | Access | Priority |
| --- | --- | --- | --- | --- |
| `S /wholesale` | PG-B2B-01 | Public wholesale proposition, eligibility, verification steps and quote CTA | Public | P0 |
| `S /wholesale/register` | PG-B2B-02 | Business application | Public | P0 |
| `S /wholesale/application-status` | PG-B2B-03 | Application status and requested information | Applicant/member | P0 |
| `S /wholesale/catalogue` | PG-B2B-04 | Protected wholesale catalogue | Approved business | P0 |
| `S /wholesale/products/[slug]` | PG-B2B-05 | Protected wholesale product detail | Approved business | P0 |
| `S /wholesale/cart` | PG-B2B-06 | Bulk cart with MOQ/tier validation | Approved business | P0 |
| `S /wholesale/checkout` | PG-B2B-07 | Bulk order checkout, delivery selection and payment | Approved business | P0 |
| `S /business` | PG-B2B-08 | Business dashboard | Approved business | P0 |
| `S /business/orders` | PG-B2B-09 | Business order history | Approved business | P0 |
| `S /business/orders/[id]` | PG-B2B-10 | Business order detail | Approved business member | P0 |
| `S /business/quotes` | PG-B2B-11 | Quote requests, responses and acceptance | Approved business | P0 |
| `S /business/quotes/[quoteId]` | PG-B2B-12 | Authorised business quote document, membership check and accept/decline | Approved business member | P0 |
| `S /business/profile` | PG-B2B-13 | Business profile and members; member management TBD | Approved business | P0 |

The dashboard uses `/business/*`; the public/catalogue/cart/checkout flow uses `/wholesale/*`. `/wholesale/verify`, `/wholesale/orders`, `/wholesale/quotes` and `/wholesale/account` are not canonical.

Business registration/application is public, but wholesale pricing, ordering and quote details require an approved business account and active membership. Membership and tenant scope are enforced server-side on every request, including direct `[quoteId]` access.

### 1.6 Admin routes — `admin.bakinfy.com` (20)

| Host + path | Page spec | Purpose | Access | Priority |
| --- | --- | --- | --- | --- |
| `A /login` | PG-ADM-17 | Separate staff sign-in; no public admin registration | Staff sign-in only | P0 |
| `A /dashboard` | PG-ADM-01 | Operational overview | Authorised admin | P0 |
| `A /products` | PG-ADM-02 | Product list and publication controls | Authorised admin | P0 |
| `A /products/new` | PG-ADM-03 | Create product | Authorised admin | P0 |
| `A /products/[id]` | PG-ADM-04 | Edit product, variants, media and channel visibility | Authorised admin | P0 |
| `A /categories` | PG-ADM-05 | Category CRUD, visibility and ordering | Authorised admin | P0 |
| `A /orders` | PG-ADM-06 | B2C/B2B order queue with channel filters | Authorised admin | P0 |
| `A /orders/[id]` | PG-ADM-07 | Order detail, payment/fulfilment status and audit | Authorised admin | P0 |
| `A /businesses` | PG-ADM-08 | Business applications and accounts | Authorised admin | P0 |
| `A /businesses/[id]` | PG-ADM-09 | Application review, verification and suspension | Authorised admin | P0 |
| `A /quotes` | PG-ADM-10 | B2C custom-cake and B2B quote queue | Authorised admin | P0 |
| `A /quotes/[quoteId]` | PG-ADM-11 | Quote detail, response, validity and conversion | Authorised admin | P0 |
| `A /customers` | PG-ADM-12 | Customer/support lookup, minimised PII | Authorised admin | P0 |
| `A /content` | PG-ADM-13 | Homepage hero/banner, featured sections, featured categories and content pages | Authorised admin | P0 |
| `A /delivery` | PG-ADM-14 | Admin-configured delivery areas/dates/slots and settings; values TBD | Authorised admin | P0 |
| `A /settings` | PG-ADM-15 | Store, policy, SEO and operational settings | Authorised admin | P0 |
| `A /audit-log` | PG-ADM-16 | Sensitive action audit history | Authorised admin | P0 |
| `A /offers` | — | Coupons/promotions | Authorised admin | P1 |
| `A /locations` | PG-ADM-18 | Published/draft outlet list, filters, preview and ordering | Authorised admin | P0 |
| `A /locations/[id]` | PG-ADM-19 | Create/edit outlet, address, hours, services, media, SEO and publication | Authorised admin | P0 |

Admin access is server-enforced. `admin.bakinfy.com/login` is separate from all public customer/business registration, and there is no public admin registration. It is a different route from `shop.bakinfy.com/login`. The exact role/permission matrix remains TBD. Admin is never linked from a public application and is excluded from indexing. No `/admin/*` alias or redirect is canonical.

### 1.7 Locations routes — `locations.bakinfy.com` (4)

| Host + path | Page spec | Purpose | Access | Priority |
| --- | --- | --- | --- | --- |
| `L /` | PG-LOC-01 | Locations home: brand-consistent introduction, featured published outlet(s) and finder entry | Public | P0 |
| `L /locations` | PG-LOC-02 | Searchable/filterable directory of published outlets | Public | P0 |
| `L /locations/[slug]` | PG-LOC-03 | Outlet detail with verified address, hours, contact, services and directions | Public | P0 |
| `L /city/[citySlug]` | PG-LOC-04 | Approved city/area landing page for published outlets only | Public | P0 |

Only published outlets render. Hours, phone, services and accessibility are Admin-managed; no value is inferred from the central kitchen or from Commerce. Outlet pages do not promise delivery or pickup availability. Commerce checkout remains the authority for serviceability.

### 1.8 Route totals

| Application | Routes | Page/state specs |
| --- | ---: | ---: |
| Corporate | 9 | 6 |
| Commerce | 29 | 30 |
| Admin | 20 | 19 |
| Locations | 4 | 4 |
| **Total** | **62** | **59** |

`/offers` and `/account/addresses` are P1 routes without P0 page specs. The custom-cake submitted state shares `/custom-cakes`; one policy page spec covers four policy routes. These are the only reasons route and page-spec totals differ.

## 2. Navigation

### 2.1 Corporate header

Logo; About; Our Kitchen; Shop (Commerce); Wholesale (Commerce); Locations (Locations); Contact; FAQ; search for Corporate content only if later approved. No cart, account, Admin or price interaction is owned by Corporate. Policy links sit in the Corporate footer and are linked from Commerce.

### 2.2 Corporate footer

Contact; four canonical policies; Shop; Wholesale; Locations; verified licence/allergen information only when approved; official social links only when they exist.

### 2.3 Commerce B2C header

Logo (to Commerce home or Corporate home per approved link policy); Shop; category access; Custom Cakes; Wholesale; Locations; About (Corporate); Search; Account (if enabled); Cart with item count.

### 2.4 Commerce B2C footer

Contact and policies (canonical Corporate links); wholesale link; locations link; verified licence/allergen information only when approved; official social links only when they exist.

### 2.5 Commerce B2B header

Business account context; Wholesale catalogue; Quotes; Orders; Profile; Locations; Support/contact. No consumer promotional navigation.

### 2.6 Admin navigation

Overview; Products; Categories; Orders; Businesses; Quotes; Customers; Content; Delivery; Locations; Settings; Audit log. Offers appears only after the P1 phase is approved. Admin navigation is absent until authenticated.

### 2.7 Locations header

Locations home; Find a location; approved city links when present; Shop (Commerce); Wholesale (Commerce); About/Contact (Corporate); no account or cart state.

## 3. Route groups and layouts

Target monorepo structure (not created; subject to UDE approval):

```txt
apps/
  corporate/app/
    (brand)/
      layout.tsx
      page.tsx
      about/
      our-kitchen/
      contact/
      faq/
      policies/
  commerce/app/
    (storefront)/
      layout.tsx
      shop/
      categories/
      products/
      search/
      custom-cakes/
      quotes/
    (account)/
      layout.tsx
      cart/
      checkout/
      order/
      account/
      login/
    (wholesale)/
      layout.tsx
      wholesale/
      business/
  admin/app/
    (auth)/
      layout.tsx
      login/
    (protected)/
      layout.tsx
      dashboard/
      products/
      categories/
      orders/
      businesses/
      quotes/
      customers/
      content/
      delivery/
      locations/
      settings/
      audit-log/
  locations/app/
    layout.tsx
    page.tsx
    locations/
    city/
services/
  api/
packages/
  design-tokens/
  ui/
  contracts/
  auth/
  analytics/
  config/
  testing/
```

- Each application owns its root layout, fonts, metadata defaults, navigation, error boundaries and access context.
- Route groups are organisational; they do not change URLs.
- Commerce B2C, account and B2B layouts are separate shells inside one Commerce application.
- Admin does not share public headers, footers, session or client bundles. The Admin host root `/` is not a canonical page; unauthenticated visits resolve to `/login` and authenticated sessions to `/dashboard`. No `/admin/*` alias exists.
- Locations does not import Corporate layouts or Commerce catalogue components.
- The root `app/` is the temporary foundation, not the target structure.

## 4. Page requirements

### Corporate

- **Homepage:** approved brand hero; editorial product-range overview linked to Commerce; confirmed category discovery; featured content from Admin; custom-cake and wholesale entry links; verified kitchen/brand story; Locations link; approved service-area content only.
- **About/Our Kitchen:** approved copy, licensed media, no invented heritage, certifications or manufacturing claims.
- **Contact/FAQ/Policies:** approved channels/content only; policy content marked TBD until approved; no fake response times.

### Commerce

- **Shop/category:** breadcrumbs; title/intro; supported filters and sort; product grid; pagination; empty/error states; shareable query parameters.
- **Product:** gallery; title; eggless indicator; description; variant; server price; quantity; add-to-cart; verified ingredients/allergens; availability; related products. Custom cakes do not use add-to-cart.
- **Search:** query input; results; filters; result count; empty state with browsing alternatives; noindex/canonical handling for duplicate filter combinations.
- **Cart:** line items; variants; quantity controls; server price summary; availability changes; checkout CTA.
- **Checkout:** contact → fulfilment → delivery date/time slot → review → payment, with server recalculation and recoverable errors. Only admin-configured valid slots are selectable.
- **Order confirmation/detail:** reference; items; delivery details; separate payment and fulfilment status; support path; owner-only access.
- **Custom cakes:** enquiry form (event date, size, flavour, design notes, optional reference image), explicit "enquiry/quote, not immediate purchase" messaging and quote-response status. No lead-time or deposit promise.
- **Wholesale:** public proposition; who can apply; onboarding; fixed/tier/negotiated pricing explanation; bulk and quote CTAs; registration and FAQs.
- **Business dashboard:** orders, quotes, profile and repeat order; approved-business-only.
- **Admin tables/forms:** filters, pagination, validation, audit, confirmation for sensitive actions and no fake stock counts.

### Locations

- **Locations home:** approved local introduction; finder; featured published outlets; no invented local claims or delivery coverage.
- **Directory:** city/area search; filters for configured services; result count; cards; optional map; empty/error states; no unpublished outlet.
- **Outlet detail:** verified name, type, address, hours, phone/email, services, accessibility notes, directions and local structured data; no unverified facility or delivery promise.
- **City page:** approved city/area introduction and published outlets only; no doorway page, keyword stuffing or location that is not served.

## 5. URL and content conventions

- Lowercase, kebab-case, human-readable slugs.
- Public product/category/outlet URLs use slugs, not database IDs.
- Filters and sort use query parameters, not separate paths.
- Avoid exposing internal statuses, prices or business IDs in URLs.
- Canonical URLs always include the owning production host.
- Private/admin URLs are never linked from public navigation and are excluded from sitemaps.
- `/shop` is the canonical catalogue; `/menu` is retired.
- `/order/confirmation/[reference]` uses a non-guessable public reference, but the reference alone never authorises order data; guest access also requires the verified-contact capability.
- `/quotes/[secureToken]` uses an unguessable, revocable token with no personal information in the URL. Quote references may appear in the verified document but are not the sole access credential.
- Admin `/login` on `admin.bakinfy.com` is never linked publicly and is excluded from indexing and sitemaps; it is distinct from Commerce `/login` on `shop.bakinfy.com`.
- A path is not canonical merely because it exists on another host. Use `docs/02` §1, not a path-only lookup.
- Corporate and Locations must not duplicate Commerce product or checkout URLs to capture search traffic.

## 6. Rendering, caching and states

- Server Components by default in all four applications.
- Client Components only for interactive islands: filters, gallery, quantity controls, date/time picker, checkout forms, location finder/map and admin tables/forms.
- Public catalogue/content/location data may use `use cache` and `cacheTag`; private B2B, cart, checkout, account, order, quote and admin data must never be publicly cached.
- Read request-time values behind `<Suspense>` where required by the installed Cache Components model.
- `loading.tsx`, `error.tsx` and `not-found.tsx` per application/route group; empty states for no products/results/cart/orders/quotes/locations.
- Private routes are `noindex` and excluded from the sitemap. This includes Commerce `/quotes/*`, `/account/*`, `/business/*`, all order routes, and every Admin-host route (`/login` through `/audit-log`, including `/locations` and `/offers`).
- A Locations unpublished/archived outlet returns a safe not-found and does not leak draft data.
- Cache invalidation is application-specific; product/content publication does not flush Admin or Locations caches unless their data changed.

## 7. Component boundaries

Approved workspace packages (`ADR-002`, Accepted 2026-11-25; scaffolded as package shells, see `docs/29` and `docs/47`):

- `packages/ui/` (`@bakinfy/ui`) — accessible UI primitives and approved shared brand components (consuming `@bakinfy/design-tokens`).
- `packages/design-tokens/` (`@bakinfy/design-tokens`) — palette, type, spacing, radii and shadows.
- `packages/contracts/` (`@bakinfy/contracts`) — OpenAPI 3.1 contracts, generated API types, schemas and error codes (`ADR-009` Accepted 2026-11-25).
- `packages/validation/` (`@bakinfy/validation`) — browser-safe Zod boundary validation schemas.
- `packages/api-client/` (`@bakinfy/api-client`) — server-only typed backend HTTP client.
- `packages/auth/` (`@bakinfy/auth`) — server-only identity/session helpers and audience constants (`ADR-006` Proposed — Supabase Auth selected for review; formal founder approval & 7 pre-T4 conditions/validations outstanding).
- `packages/database/` (`@bakinfy/database`) — backend-only Prisma client and repositories (`ADR-004` Accepted).
- `packages/config/` (`@bakinfy/config`) — shared lint, TypeScript, Tailwind and test configuration.
- `packages/utilities/` (`@bakinfy/utilities`) — pure formatting/date/money helpers.

Future / optional package concepts (not part of the nine packages in `ADR-002` and not scaffolded):

- `packages/analytics/` *(conceptual / future optional)* — consent-aware event constants and helpers, contingent on resolving the Category C/D analytics and consent provider (`docs/13`).
- `packages/testing/` *(conceptual / future optional)* — synthetic fixtures and contract-test helpers, contingent on finalizing the CI/test toolchain (`docs/41`, `docs/55`).

Application-local modules:

- Domain components — product card, gallery, price display, order summary, quote summary, content blocks, location finder, outlet card and Admin location editor.
- `lib/` — formatting, validation schemas and shared utilities.
- `server/` — server-only data access and BFF/server actions.
- `types/` — application-local types only; cross-boundary DTOs come from contracts.

No application imports another application's components, server modules or route files. No UI package contains pricing, authorisation, payment or order-state logic.

## 8. Related decisions

Admin hosting/path aliases, cart/session implementation, search implementation, i18n, canonical domain verification, exact Admin permission matrix, backend hosting, deployment target and session/token implementation remain open. Guest checkout and the account model are **CONFIRMED**. B2C/B2B share one commerce engine; Locations is a separate public application; Admin has no public registration. These are tracked in `docs/13` and `docs/24`–`docs/28`.
