# 25 — Application Boundaries and Deployment

> Status: **Founder-approved four hosts and application boundaries; technical deployment choices remain proposed or unresolved.** Documentation only. No domain, DNS, hosting, certificate, environment or deployment has been created.
>
> The route contract is `docs/02`. This document defines what each application owns, how the applications link to each other and how they deploy independently without duplicating business logic.

## 0. Decision classification

### Founder-approved

The four exact Day-One hosts (`www`, `shop`, `admin`, `locations`), four independent frontend applications, shared Commerce engine, dedicated Admin with root-level routes, dedicated Locations for company-owned and franchise-operated outlets, and the exclusion of `franchise.bakinfy.com` and `partners.bakinfy.com` from Day One.

### Recommended technical

One modular-monolith backend/API, one central PostgreSQL database, host-scoped sessions, contract-first APIs and independent build/rollback. Background jobs start inside the backend; **no separate worker deployment initially**.

### Unresolved

`ADR-006` formal founder approval (Supabase Auth selected for review; 7 proposed conditions & 7 pre-T4 validations outstanding), DNS provider setup, open technical validation gates (`ADR-003`/`005`/`007`/`008`/`009`), Admin role matrix, session lifetimes, MFA recovery SOP, and provider configurations beyond Razorpay, Cloudflare R2 (`ADR-007` Accepted), and hosting/DB targets (`ADR-008` Accepted with conditions 2026-11-25 — implementation authorization NOT GRANTED). *(Infrastructure-only hostnames `api.bakinfy.com` and `cdn.bakinfy.com` were founder-approved on 2026-11-25 via `ADR-007`, with Cloudflare Worker / Edge Proxy ingress for `api.bakinfy.com` conditionally approved via `ADR-008`.)*

### Future expansion

`franchise.bakinfy.com`, `partners.bakinfy.com`, Corporate careers/blog, franchise-management tooling, partner portals, advanced mapping/search/filtering/analytics and multi-outlet order routing. None is created or routed.

## 1. Host and DNS model

| Host | Application | Canonical behaviour | Public indexing |
| --- | --- | --- | --- |
| `www.bakinfy.com` | Corporate | Canonical Corporate host; full brand and company navigation | Indexable where content is approved |
| `bakinfy.com` | Apex redirect | Permanent redirect to `https://www.bakinfy.com` preserving path and query | Redirect only |
| `shop.bakinfy.com` | Commerce | Canonical B2C and B2B host; no public Admin routes | Indexable for public commerce content; private routes `noindex` |
| `admin.bakinfy.com` | Admin | Protected staff host; founder-approved root-level routes, no `/admin/*` prefix | Never indexable; excluded from every sitemap |
| `locations.bakinfy.com` | Locations | Canonical public outlet and city/area host | Indexable for published outlets and approved cities |
| API ingress | Backend service | Infrastructure-only hostname **`api.bakinfy.com`** (`ADR-007` exception to `ADR-001`; routed via **Cloudflare Worker / Edge Proxy** to Cloud Run `asia-south1` per `ADR-008` Accepted w/ conditions 2026-11-25 — origin auth + block direct `*.run.app` bypass; implementation NOT authorized) | Never a browsing surface; no sitemap |

The four application hosts above are **founder-approved** (`ADR-001`, 2026-11-20), and **`cdn.bakinfy.com`** (public media) and **`api.bakinfy.com`** (backend API ingress) are **founder-approved (2026-11-25 via `ADR-007`)** as **infrastructure-only hostname exceptions to `ADR-001`**. They do not create additional applications. `franchise.bakinfy.com` and `partners.bakinfy.com` are future applications only and are **not created**. No additional application subdomains are approved.

### Host rules

- Exactly one canonical host per public route. Mirrors, preview hosts and alternate domains are `noindex` and must not be linked as canonical.
- Apex `bakinfy.com` is a redirect, not a duplicate storefront.
- Host headers are validated at the edge and in the application. Unknown hosts fail closed.
- Admin must not be served on `shop.bakinfy.com`, `www.bakinfy.com` or `locations.bakinfy.com`, including as an alias, rewrite or shared route group.
- `www` and `locations` must not load Commerce or Admin client bundles.
- Preview deployments use a separate `noindex` host and never the production canonical host.
- HSTS, TLS and secure redirects are applied per host after the deployment target is approved.

## 2. Route ownership summary

The full host-qualified registry is `docs/02` §1. This summary is a control total, not a second route contract.

| Application | Routes | Page/state specs | Route groups |
| --- | ---: | ---: | --- |
| Corporate | 9 | 6 | Homepage; About; Our Kitchen; Contact; FAQ; four policy pages |
| Commerce | 29 | 30 | Public catalogue/enquiry/quote (6); B2C (10); B2B (13) |
| Admin | 20 | 19 | Protected operations including locations |
| Locations | 4 | 4 | Home; location directory; outlet detail; approved city/area page |
| **Total** | **62** | **59** | |

Page specs can exceed or fall below route counts because a state page may share a route (custom-cake submitted state) and a page spec may cover four policy routes. `/offers` remains a P1 route without a P0 page spec.

### Ownership rules

- Every route in `docs/02` belongs to exactly one application.
- No route is implemented in two applications as a fallback.
- Cross-application links use absolute canonical URLs or an approved link helper; they do not use internal rewrites.
- A path that exists on two hosts is legal only when both rows are explicitly registered with different purposes.
- Redirects across applications are explicit, permanent where canonical and tested for open-redirect safety.
- No application proxies another application's HTML.

## 3. Application profiles

### 3.1 Corporate — `www.bakinfy.com`

**Purpose:** establish the brand and company, explain the product range and manufacturing approach, publish approved policies and route visitors to Commerce, Locations and B2B.

**Owned route groups:**

- `/` — editorial homepage with brand story, category/product overview and clear Shop, Wholesale and Locations links. The overview is editorial; it is not a second catalogue and does not add to cart.
- `/about` — company and brand story.
- `/our-kitchen` — verified manufacturing/central-kitchen story.
- `/contact` — approved contact channels and form.
- `/faq` — approved questions and answers.
- `/policies/shipping-delivery`, `/policies/cancellation-refund`, `/policies/privacy`, `/policies/terms` — canonical legal/policy pages.

**Owns:** brand narrative, company story, manufacturing story, canonical policy publication, Corporate SEO and Corporate navigation.

**Does not own:** products, prices, variants, cart, checkout, orders, payments, B2B application processing, admin operations or outlet publication. Product cards on Corporate are read-only editorial references to published Commerce data.

**Navigation:** Home; About; Our Kitchen; Shop; Wholesale; Locations; Contact; FAQ; Search (Corporate content only if later approved); policy links. No Admin link. Account/Cart appear only as links to Commerce and are not Corporate-owned state.

**Reserved extension points:** `/careers`, `/blog` and `/blog/[slug]` are Corporate-owned P1 namespaces. They are **not canonical routes** and no empty page ships until content, ownership and publication workflow are approved. They do not create a new application or subdomain.

### 3.2 Commerce — `shop.bakinfy.com`

**Purpose:** operate the single commerce engine for B2C and B2B, with separate public, customer and business experiences.

**Owned route groups:**

- Public commerce: `/shop`, `/categories/[slug]`, `/products/[slug]`, `/search`, `/custom-cakes`, `/quotes/[secureToken]`.
- B2C: `/cart`, `/checkout`, `/order/confirmation/[reference]`, optional account routes, `/login`.
- B2B: `/wholesale`, `/wholesale/register`, `/wholesale/application-status`, protected `/wholesale/catalogue`, `/wholesale/products/[slug]`, `/wholesale/cart`, `/wholesale/checkout`, `/business`, `/business/orders`, `/business/orders/[id]`, `/business/quotes`, `/business/quotes/[quoteId]`, `/business/profile`.

**Owns:** catalogue presentation, commerce search, B2C/B2B cart and checkout, order confirmation, customer account experience, B2B application UX, business dashboard, quote response UX, payment handoff and return UX.

**Does not own:** approved business verification decisions, price configuration, catalogue publication, payment reconciliation, order status mutation or quote authoring. Those are Admin/backend responsibilities.

**B2C shell:** editorial, category-led, cart/account orientated. **B2B shell:** business context, catalogue/quote/order orientated, no consumer promotional treatment.

**Access:** guest checkout allowed; customer accounts optional; B2B prices, ordering and quote detail require approved business membership; quote links require recipient verification; no Admin route exists on this host.

### 3.3 Admin — `admin.bakinfy.com`

**Purpose:** protected operations for the business, with no public registration and no public brand navigation.

**Owned route groups:** founder-approved root-level routes on the Admin host: `/login`, `/dashboard`, `/products`, `/categories`, `/orders`, `/businesses`, `/quotes`, `/customers`, `/content`, `/delivery`, `/locations`, `/settings`, `/audit-log` and `/offers` (P1). No `/admin/*` prefix exists.

**Owns:** staff sign-in and session, operational reads/writes, publishing, verification, quote authoring, order/payment/fulfilment operations, content publishing, location publishing, audit visibility.

**Does not own:** public routing, customer checkout, payment provider truth, or a second copy of commerce logic. Admin uses the same backend modules and enforces permissions server-side.

**Path note:** root-level paths are founder-approved. Existing IDs are preserved even though paths changed. No redirect or duplicate canonical route is created for `/admin/*`. Because `/login`, `/quotes/[quoteId]`, `/products` and `/locations` also exist on other hosts, every canonical route is host-qualified.

**Access:** staff only; no customer or business login; no public registration; role matrix TBD; server-side checks on every operation; usable from 320px; `noindex`, no sitemap and no public links.

### 3.4 Locations — `locations.bakinfy.com`

**Purpose:** publish approved outlet information and help visitors find the right BAKINFY location or approved city/area page.

**Owned route groups:**

- `/` — Locations home: brand-consistent introduction, featured published outlet(s) and finder entry.
- `/locations` — directory of published outlets with basic city/area text lookup; advanced filters, geospatial search and map browsing are not P0.
- `/locations/[slug]` — outlet detail with verified classification, address, approved contact, published hours, configured services and directions fallback.
- `/city/[citySlug]` — approved city/area landing page for published outlets only.

**Owns:** public location discovery, local SEO for approved cities, outlet-detail presentation and location structured data.

**Does not own:** products, prices, delivery serviceability guarantees, pickup availability promises, orders or B2B access. Service labels appear only when an approved Admin configuration exists. Delivery/pickup availability is confirmed in Commerce checkout, not inferred from a Locations page.

**Outlet types:** company-owned and franchise-operated physical outlets are represented by the same public model and classified with `outlet_type`. There is no franchise-management portal, franchise application, partner portal or additional subdomain at launch.

**Access:** anonymous public. No account needed. Published records only; drafts and archives return a safe not-found.

## 4. Cross-application navigation and handoff

| From | To | Pattern | Rule |
| --- | --- | --- | --- |
| Corporate | Commerce | Absolute link to `shop.bakinfy.com/shop` or the relevant product overview | No cart state is created on Corporate; no price is invented in Corporate copy |
| Corporate | Commerce B2B | Absolute link to `shop.bakinfy.com/wholesale` | Public proposition only |
| Corporate | Locations | Absolute link to `locations.bakinfy.com/locations` | No location data duplicated in Corporate |
| Locations | Commerce | Absolute link to `shop.bakinfy.com/shop` or a documented location-context link | No delivery/pickup promise unless Commerce validates it |
| Commerce | Corporate policies/contact | Absolute link to the canonical Corporate policy/contact page | Commerce does not fork legal copy |
| Commerce | Locations | Absolute link to a published outlet page when context is useful | No private data in the URL |
| Any public app | Admin | Not linked | Admin is direct/bookmarked only; `noindex` |
| Admin | Public app | "View public page" preview link | Preview must not expose draft data or bypass publication |

Cross-application links are ordinary navigations. They must not pass session tokens, customer data or private identifiers in query strings. If a future signed-in handoff is approved, it uses the identity flow in `docs/27` and a server-side exchange, not a URL token.

## 5. Deployment independence

Each frontend application and the backend deploy as separate units:

| Unit | Build output | Secrets | Rollback | Cache |
| --- | --- | --- | --- | --- |
| Corporate | Independent Next.js build | Content/read API credentials only | Independent | Public content/catalogue read cache |
| Commerce | Independent Next.js build | Commerce API, identity client, Razorpay server credentials | Independent | Public catalogue cache; private routes uncached |
| Admin | Independent Next.js build | Admin API, staff identity, stricter secrets | Independent | No public cache; private operational reads uncached |
| Locations | Independent Next.js build | Public location read API credentials only | Independent | Public location cache with explicit invalidation |
| Backend | Independent service build | Database, Razorpay, storage, notification, identity signing keys | Independent, migration-aware | Module/read-model cache only |

### Required properties

- A release of one application does not require rebuilding the others.
- A failed Admin deployment cannot take Commerce offline.
- A Corporate content release cannot alter catalogue or order state.
- A Commerce release cannot publish Admin routes.
- Shared package changes are versioned; consumers build against a compatible contract.
- Database migrations are backward-compatible for the deployment window (expand–contract), with a tested rollback or forward-fix path.
- Each unit has a health endpoint, request IDs and structured logs with PII redaction.
- Preview environments use synthetic data and cannot reach production payment, storage or customer records.

Deployment provider, regions, CDN, WAF, secret manager, database host and CI vendor remain TBD in `docs/13`. This document does not select them.

## 6. SEO and content boundaries

| Concern | Owner | Rule |
| --- | --- | --- |
| Brand/company metadata | Corporate | One canonical Corporate page per topic |
| Product/category metadata | Commerce | Commerce owns product/category canonicals; Corporate links, never duplicates copy |
| Outlet/city metadata | Locations | Locations owns outlet and approved-city canonicals |
| Policy content | Corporate | One canonical policy page; Commerce links to it |
| B2B public proposition | Commerce | `/wholesale` is indexable; protected B2B is `noindex` |
| Admin | Admin | Never indexable; no sitemap; no metadata previews |
| Quote/order private routes | Commerce | `noindex`; no PII in URLs; excluded from sitemaps |

Each application emits its own sitemap and robots policy. No cross-host sitemap includes private routes. Canonical URLs always name the owning host. Product or policy copy must not be duplicated across hosts merely to capture keywords.

## 7. Extension points

The following are **owned namespaces**, not Day-One routes or applications:

| Extension | Owner | Status |
| --- | --- | --- |
| Careers | Corporate | P1 namespace; no route until approved |
| Blog/insights | Corporate | P1 namespace; no route until approved |
| Franchise/partner information | Corporate or a later approved surface | P2 concept only; no public franchise app or subdomain |
| Franchisee operations | Admin | Future Admin module; no separate app |
| Additional locations | Locations + Admin | Supported by published outlet records, not a new application |
| Partner ordering | Commerce/B2B | Future business-account extension; no new app |

No empty application, placeholder subdomain or unapproved route is created for any extension point.

## 8. Application-specific non-negotiables

### Corporate

- No add-to-cart, prices treated as final, payment UI or admin links.
- No invented manufacturing, heritage, certification or ingredient claims.
- Policy pages remain TBD until approved.

### Commerce

- Server-authoritative prices, MOQ, eligibility, delivery slots and order state.
- Razorpay verification and idempotent webhook handling are mandatory.
- Guest checkout and optional accounts remain compatible.
- B2B price precedence is active negotiated override > applicable tier > base wholesale, with no stacking.
- Private routes are never cached publicly or indexed.

### Admin

- No public registration; no customer session reuse; no client-only permission.
- Every sensitive action is audited.
- Payment state is provider-verified and read-only; Admin cannot "mark as paid".
- All P0 tasks work from 320px.
- Location publishing requires verified fields and an explicit publish action.

### Locations

- Only published outlets render publicly.
- Hours, phone, address, services and accessibility are Admin-managed and never inferred.
- City pages exist only for approved cities with published outlets.
- Directions/map integrations follow consent, privacy and provider configuration.

## 9. Related documents

- [02 — Information architecture](02-information-architecture.md)
- [10 — SEO, content and analytics](10-seo-content-and-analytics.md)
- [12 — Deployment and environments](12-deployment-and-environments.md)
- [14 — Requirements traceability](14-requirements-traceability.md)
- [24 — Unified digital ecosystem architecture](24-unified-digital-ecosystem-architecture.md)
- [26 — Shared services and API architecture](26-shared-services-and-api-architecture.md)
- [27 — Cross-subdomain identity and security](27-cross-subdomain-identity-and-security.md)
- [28 — Ecosystem implementation roadmap](28-ecosystem-implementation-roadmap.md)
