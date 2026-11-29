# 30 — Application Technical Specifications

> Status: Phase 03 technical design. Founder-approved application boundaries and domains; implementation details are proposed. No route, component or application has been created.

## 1. Overall application boundaries

```mermaid
flowchart TB
  subgraph Public[Public internet]
    C[Corporate<br/>www.bakinfy.com]
    S[Commerce<br/>shop.bakinfy.com]
    L[Locations<br/>locations.bakinfy.com]
  end
  subgraph Protected[Protected]
    A[Admin<br/>admin.bakinfy.com]
  end
  B[Backend API<br/>ingress TBD]
  DB[(One PostgreSQL)]
  C -->|public content reads| B
  S -->|commerce + account reads/writes| B
  L -->|published location reads| B
  A -->|admin facade, staff session| B
  B --> DB
  C -.->|ordinary links| S
  C -.->|ordinary links| L
  L -.->|ordinary links| S
  A -.->|preview only| L
```

Each application owns its route tree, layout, metadata, error boundaries and deployment pipeline. Cross-application movement is an ordinary canonical link; no token or private data is placed in a URL.

## 2. Corporate — `www.bakinfy.com`

| Area | Specification |
| --- | --- |
| Entry point | `apps/corporate/app/layout.tsx`; Server Components by default |
| Route tree | `/`, `/about`, `/our-kitchen`, `/contact`, `/faq`, four `/policies/*` routes; P1 namespaces `/careers`, `/blog`, `/blog/[slug]` not shipped |
| Layouts | Root layout with brand header/footer; editorial page shell; no commerce state shell |
| Navigation | Home, About, Our Kitchen, Shop→Commerce, Wholesale→Commerce, Locations→Locations, Contact, FAQ, policies in footer |
| Content delivery | Published `content_pages`, `homepage_sections`, `featured_categories` read through public content API; no hardcoded commercial values |
| API consumption | Server-side public content and approved catalogue overview reads only |
| Design system | `@bakinfy/design-tokens`, `@bakinfy/ui`; editorial variant |
| SEO | Indexable approved pages; canonical `www` host; Organization structured data only when verified; own sitemap/robots |
| States | `loading.tsx`, `error.tsx`, `not-found.tsx`; form pending/error/success for contact; no fake reviews, urgency or stock |
| Accessibility | One h1 per page, landmarks, visible focus, 44px targets, reduced motion; WCAG 2.2 AA target |
| Client islands | Contact form, mobile menu, optional content search (only if approved) |

Corporate does not own cart, checkout, prices, product detail, orders, payments, Admin state or outlet detail. Product references are editorial links to published Commerce data.

## 3. Commerce — `shop.bakinfy.com`

Commerce is one Next.js application with three shells: public/storefront, account/B2C and wholesale/B2B. They share design foundations and backend modules but not data visibility or navigation.

### 3.1 B2C shell

| Capability | Technical specification |
| --- | --- |
| Product discovery | `/shop`, `/categories/[slug]`, `/search`; published B2C-visible catalogue only; allow-listed filters/sort |
| Product detail | `/products/[slug]`; variants, server-resolved price, availability, verified dietary copy; no custom-cake add-to-cart |
| Cart | `/cart`; line intents only; server revalidates price, eligibility and availability |
| Checkout | `/checkout`; contact → fulfilment → configured date/slot → review → payment; single route with in-page steps |
| Customer info | Optional account; guest checkout confirmed; owner-only order access with secure capability + verified contact |
| Payment | Razorpay handoff from server-created order; redirect is never authoritative |
| Order history | `/account/orders`, `/account/orders/[id]` when accounts enabled |
| Enquiries | `/custom-cakes`; enquiry/quote only; secure quote response at `/quotes/[secureToken]` |
| SEO | Public catalogue indexable; all cart/checkout/account/quote routes `noindex` |

### 3.2 B2B shell

| Capability | Technical specification |
| --- | --- |
| Registration | `/wholesale/register`; public application; no sensitive documents by default |
| Verification status | `/wholesale/application-status`; applicant only |
| Protected catalogue | `/wholesale/catalogue`, `/wholesale/products/[slug]`; approved active membership required server-side |
| Pricing | Fixed wholesale, quantity tiers, negotiated override; confirmed precedence and no stacking; never public-cached |
| MOQ | Server-validated per product/variant; values TBD |
| Bulk cart/checkout | `/wholesale/cart`, `/wholesale/checkout`; revalidation on every step |
| Orders/repeat | `/business/orders`, `/business/orders/[id]`; repeat revalidates current price/MOQ/availability |
| Quotes | `/business/quotes`, `/business/quotes/[quoteId]`; membership and tenant scope checked on every request |
| Profile | `/business/profile`; member management details TBD |

### 3.3 Shared Commerce components without data leakage

- Shared primitives are presentation-only: price display, status chips, forms, tables, dialogs, galleries.
- A price component receives a resolved DTO; it never calls the pricing engine itself.
- B2B wrappers enforce membership context in the server data layer before rendering.
- Channel visibility is a server-side query constraint, not a CSS variant.
- Cart and order DTOs are scoped by owner/business; direct IDs never authorise.
- B2C and B2B caches are separate keys; private data is `no-store`.

```mermaid
flowchart TB
  B2C[B2C shell] --> DAL[Server DAL]
  B2B[B2B shell] --> DAL
  DAL --> Auth[Session + audience + membership]
  DAL --> Pricing[Pricing service]
  DAL --> Catalogue[Catalogue service]
  Pricing --> OrderSvc[Order service]
  OrderSvc --> DB[(PostgreSQL)]
  DAL --> DTO[Minimal scoped DTOs]
  DTO --> SharedUI[Shared presentational components]
```

### 3.4 States and accessibility

- Every interactive flow has loading, empty, validation error, server error, permission denied, not-found, success and stale-data states.
- Checkout preserves input on recoverable failure and never silently substitutes a slot.
- Quote accept/decline is disabled until verification, valid state and unexpired terms are confirmed.
- Keyboard-only completion of browse→cart→checkout and quote acceptance is a release gate.

## 4. Admin — `admin.bakinfy.com`

| Area | Specification |
| --- | --- |
| Entry point | `apps/admin/app/(auth)/login`; separate staff audience; no public registration |
| Route tree | Root-level `/login`, `/dashboard`, `/products`, `/categories`, `/orders`, `/businesses`, `/quotes`, `/customers`, `/content`, `/delivery`, `/locations`, `/settings`, `/audit-log`, `/offers` (P1) |
| Layouts | Auth shell; protected app shell with collapsible sidebar; no public footer/marketing chrome |
| Access | Server-enforced permissions on every route and mutation; proposed roles only; deny by default |
| Data | Admin facade over domain modules; no reimplementation of pricing/payment truth |
| Publishing | Product, content and location publish/archive is confirmation-gated, audited and cache-invalidating |
| Audit | Append-only sensitive-action history with actor, time, reason, request ID and safe diff |
| Responsive | Usable from 320px: drawer nav, single-column forms, record cards, labelled 2D scrolling only |
| SEO | `noindex`, no sitemap, no public links, strict CSP and no framing |
| States | Permission denial is safe; stale-data conflicts never overwrite silently; bulk actions not assumed in P0 |

Admin cannot mark an order paid. Payment state is provider-verified truth from the Payments module.

## 5. Locations — `locations.bakinfy.com`

| Area | Specification |
| --- | --- |
| Entry point | `apps/locations/app/layout.tsx`; anonymous public app |
| Route tree | `/`, `/locations`, `/locations/[slug]`, `/city/[citySlug]` |
| Layouts | Public header with Find a location; directory shell; outlet detail shell; slim footer |
| Content | Published-only outlets, approved city pages, verified classification/address/contact/hours/services |
| API consumption | Public location read endpoints only; no cart/order/B2B/Admin calls |
| Design system | Shared tokens and primitives; local directory/outlet domain components |
| SEO | Published outlets and approved cities indexable; LocalBusiness markup only when fully verified; draft/archived return not-found |
| States | Basic lookup, empty/error/loading; map failure keeps text address; no advanced filtering at P0 |
| Accessibility | Labelled lookup, live result count, structured address/hours, text map fallback |
| Out of scope | Checkout, payments, orders, delivery promises, franchise onboarding/franchisee management |

### 5.1 Publication workflow

```mermaid
flowchart LR
  Draft[Admin draft outlet] --> Check{Required fields + approvals}
  Check -->|fail| Blocked[Publish blocked with reasons]
  Check -->|pass| Publish[Publish action + audit]
  Publish --> Invalidate[Invalidate Locations cache]
  Invalidate --> Public[Directory / outlet / city pages reflect change]
  Public --> Archive[Archive action + audit]
  Archive --> NotFound[Public record returns safe not-found]
```

## 6. Cross-application rules

- One canonical host per route; no duplicate canonical pages.
- No shared client state, shared cookie or token handoff in URLs.
- Cross-app links are absolute and open on the owning host.
- A failure or deployment of one app must not take down another.
- Shared `@bakinfy/design-tokens` and `@bakinfy/ui` updates are versioned and visually reviewed across all four apps.

## 7. Related documents

- `docs/02`, `docs/15`–`docs/23`, `docs/25`
- `docs/29` — Repository and package architecture
- `docs/31` — Backend modular architecture
- `docs/39` — Infrastructure and deployment design
