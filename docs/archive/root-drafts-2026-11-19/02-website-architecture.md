# 02 — Website Architecture

> Status: planned. Route names and admin hosting are proposals until approved.

## 1. Experience layers

BAKINFY has three connected surfaces:

1. **Storefront (B2C):** discovery, product detail, customisation, cart, checkout, order status.
2. **Wholesale (B2B):** business registration, verification, wholesale catalogue, quotes, bulk orders, repeat orders.
3. **Admin:** catalogue, pricing, stock, orders, offers, delivery settings and business verification.

The storefront and wholesale surfaces should share the root design system and technical primitives, while keeping navigation, pricing and access rules separate.

## 2. Route plan

### Public / B2C

| Route | Purpose | Rendering intent | Status |
| --- | --- | --- | --- |
| `/` | Homepage / brand entry | Static shell + cached content | Planned |
| `/menu` | Full product catalogue | Cached, filterable | Planned |
| `/menu/[categorySlug]` | Category listing | Cached, filterable | Planned |
| `/products/[slug]` | Product detail and customisation | Cached product data; client customiser | Planned |
| `/search` | Search results | Dynamic | TBD |
| `/cart` | Cart page | Client interaction + server data | Planned |
| `/checkout` | Checkout entry | Server shell + client form | Planned |
| `/checkout/delivery` | Delivery details and slot | Server shell + client form | Planned |
| `/checkout/payment` | Payment step | Server shell + client payment UI | Planned |
| `/order/[orderId]` | Order confirmation/status | Private, noindex | Planned |
| `/account` | Account overview | Private, noindex | TBD |
| `/account/orders` | Order history | Private, noindex | TBD |
| `/about` | Brand and craft story | Static | Planned |
| `/contact` | Contact and support | Static + form | Planned |
| `/faq` | Customer questions | Static | Planned |
| `/policies/[slug]` | Terms, privacy, delivery, refunds | Static | Planned |
| `/login` | Customer sign-in | Private, noindex | TBD |

### Wholesale / B2B

| Route | Purpose | Access | Status |
| --- | --- | --- | --- |
| `/wholesale` | B2B value proposition and entry | Public | Planned |
| `/wholesale/register` | Business registration | Public | Planned |
| `/wholesale/verify` | Verification status and document submission | Authenticated business | Planned |
| `/wholesale/catalogue` | Wholesale catalogue with MOQ/tier prices | Verified business | Planned |
| `/wholesale/products/[slug]` | Wholesale product detail | Verified business | Planned |
| `/wholesale/cart` | Bulk cart | Verified business | Planned |
| `/wholesale/checkout` | Bulk order checkout | Verified business | Planned |
| `/wholesale/quotes` | Quote requests and responses | Verified business | Planned |
| `/wholesale/orders` | Bulk order history and repeat orders | Verified business | Planned |
| `/wholesale/account` | Business profile and users | Verified business | TBD |

### Admin

Recommended route group: `/admin`. Exact hosting model is TBD.

| Route | Purpose | Status |
| --- | --- | --- |
| `/admin` | Operational overview | TBD |
| `/admin/products` | Product list, create/edit, publish state | Planned |
| `/admin/categories` | Category management | Planned |
| `/admin/orders` | Order queue and fulfilment | Planned |
| `/admin/businesses` | B2B applications and accounts | Planned |
| `/admin/offers` | Offer management | Planned |
| `/admin/delivery` | Zones, slots and settings | Planned |
| `/admin/settings` | Store and policy settings | TBD |

## 3. Route groups and layouts

Planned App Router structure (not created yet):

```txt
app/
  (storefront)/
    layout.tsx
    page.tsx
    menu/
    products/
    cart/
    checkout/
  (wholesale)/
    layout.tsx
    wholesale/
  (admin)/
    layout.tsx
    admin/
  layout.tsx
  globals.css
```

- The root layout owns global fonts, metadata defaults and the document shell.
- Storefront and wholesale layouts own their navigation and access context.
- Admin should not share the storefront header/footer. Whether it lives in this app, a separate app or a subdomain is TBD.
- Route groups are an organisational tool only; they do not change URLs.

## 4. Navigation model

### B2C header

- Brand home link.
- Menu / categories.
- Wholesale entry.
- About / contact.
- Search (when implemented).
- Cart with item count.
- Account entry (if accounts are approved).

### B2C footer

- Contact and location.
- Delivery and refund policies.
- Privacy and terms.
- Wholesale link.
- Licence/allergen information once confirmed.
- Social links only when official accounts exist.

### B2B header

- Business account context.
- Catalogue.
- Quotes.
- Orders.
- Account/profile.
- Support/contact.

### Admin navigation

- Overview.
- Catalogue.
- Orders.
- Businesses/verification.
- Offers.
- Delivery.
- Settings.

## 5. Page templates

- **Homepage:** editorial hero, category discovery, featured products, brand/craft story, B2C/B2B split. All content data-driven when the catalogue exists.
- **Category:** heading, short description, filters, sort, product grid, empty state.
- **Product detail:** image gallery, name, description, dietary/eggless badge, variant/customisation controls, price, availability, quantity, add-to-cart, delivery guidance.
- **Cart:** line items, quantity controls, price summary, delivery estimate, checkout CTA.
- **Checkout:** contact → delivery → slot → payment → review, with clear progress and error recovery.
- **Order confirmation:** order reference, items, delivery details, status, support path.
- **Wholesale landing:** B2B benefits, verification steps, catalogue preview, quote CTA.
- **Wholesale catalogue:** MOQ, tier pricing, pack sizes, bulk quantity controls, quote request.
- **Admin tables/forms:** filters, pagination, bulk actions (only when safe), validation, confirmation for destructive actions.

## 6. Rendering and caching intent

- Server Components are the default.
- Client Components are limited to interactive islands: filters, gallery, customiser, quantity controls, slot picker, checkout forms, admin tables/forms.
- Public catalogue and content use the Cache Components model. Cache public reads with `use cache`; invalidate with `cacheTag` after admin mutations.
- Cart, checkout, account, B2B and admin data must never be publicly cached.
- Request-time values (`cookies()`, `headers()`, `params`, `searchParams`) must be read behind `<Suspense>` where they would otherwise block the static shell.
- Private routes must set `noindex` and be excluded from the sitemap.

## 7. URL and content conventions

- Lowercase, kebab-case, human-readable slugs.
- Public product URLs use slugs, not database IDs.
- Filters and sort use query parameters, not separate paths.
- Avoid exposing internal statuses, prices or business IDs in URLs.
- Canonical URLs are generated per page once the production domain is confirmed.
- Admin and private URLs are never linked from public navigation.

## 8. Loading, empty and error states

Planned per route group:

- `loading.tsx` for route-level skeletons.
- `error.tsx` for recoverable client errors.
- `not-found.tsx` for unknown products/categories.
- Empty states for no products, no results, empty cart, no orders and no quotes.
- Payment and verification failures must explain what happened and the next safe action.

## 9. Component boundaries

- `components/ui/` — design-system primitives (button, input, card, badge, dialog).
- Domain components — product card, gallery, customiser, price display, order summary.
- `lib/` — formatting, validation schemas and shared utilities.
- `server/` — server-only data access and services.
- `types/` — shared domain types.
- Never import server-only modules into Client Components.
- Do not create empty abstraction layers before the phase that needs them.

## 10. Open architecture decisions

1. Admin hosting: same app, separate app, or subdomain.
2. B2C and B2B shells: shared layout with channel variants, or separate layouts.
3. Cart persistence: cookie, local storage, database, or hybrid.
4. Guest checkout and account requirements.
5. Search implementation and whether it launches with the catalogue.
6. Final route naming (`/menu` vs `/shop`, category path shape).
7. Hindi/i18n requirement.
8. Production domain and canonical URL strategy.

These require review before implementation.
