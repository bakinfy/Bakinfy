# 45 — Technical Traceability and Gap Register

> Status: Phase 03 technical traceability. Baseline totals below are verified against the repository before design work; no ID is renumbered, removed or weakened.

## 1. Verified baseline totals

| Artifact | Expected | Verified source |
| --- | ---: | --- |
| P0 requirements | 53 | `docs/01`, `docs/14` |
| Primary acceptance criteria | 53 | `docs/11`, `docs/14`, `docs/23` |
| Primary test cases | 53 | `docs/11`, `docs/14` |
| Canonical routes | 62 | `docs/02`, `docs/17` |
| Page/state specs | 59 | `docs/17` |
| Component contracts | 139 | `docs/18` |
| Interaction specifications | 39 | `docs/19` |
| Supporting checks | 15 | `docs/11`, `docs/23` |

These totals are preserved by the Phase 03 documentation set.

## 2. Technical traceability matrix

Columns: P0, AC/T, App, Backend module, DB entities (abbreviated), API group, security boundary,implementation phase.

### 2.1 Public storefront

| P0 | AC / T | App | Module | Entities | API | Security | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0-SF-01 | AC/T-SF-01 | Corporate | Content | `content_pages`, `homepage_sections`, `featured_content` | `/v1/public/content/home` | Public read | T10 |
| P0-SF-02 | AC/T-SF-02 | Commerce | Catalogue | `products`, `categories` | `/v1/catalogue/products` | Public visibility | T6 |
| P0-SF-03 | AC/T-SF-03 | Commerce | Categories | `categories`, `products` | `/v1/catalogue/categories` | Public visibility | T6 |
| P0-SF-04 | AC/T-SF-04 | Commerce | Catalogue/Variants | `products`, `product_variants`, `product_media` | `/v1/catalogue/products/{slug}` | Public visibility | T6 |
| P0-SF-05 | AC/T-SF-05 | Commerce | Catalogue | `products`, search read model | `/v1/catalogue/search` | No draft/B2B leak | T6 |
| P0-SF-06 | AC/T-SF-06 | Corporate | Content | `content_pages` | `/v1/public/content/pages/{slug}` | Public read | T10 |
| P0-SF-07 | AC/T-SF-07 | Corporate | Notifications | `notifications` | `POST /api/contact` | Abuse protection | T10 |
| P0-SF-08 | AC/T-SF-08 | Corporate | Content | `content_pages` | `/v1/public/content/pages/faq` | Public read | T10 |
| P0-SF-09 | AC/T-SF-09 | Corporate | Content | `content_pages` | `/v1/public/content/pages/*` | Approved policy only | T10 |
| P0-SF-10 | AC/T-SF-10 | Corporate/Commerce | — | — | Cross-app links | Canonical host links | T6/T10 |
| P0-SF-11 | AC/T-SF-11 | Corporate/Admin | Content | `homepage_sections`, `featured_content` | Admin content endpoints | Publish permission | T8/T10 |
| P0-SF-12 | AC/T-SF-12 | All | — | SEO fields | — | Host-qualified canonical | T13 |

### 2.2 B2C

| P0 | AC / T | App | Module | Entities | API | Security | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0-B2C-01 | AC/T-B2C-01 | Commerce | Catalogue | `products`, `categories` | `/v1/catalogue/products` | Public | T6 |
| P0-B2C-02 | AC/T-B2C-02 | Commerce | Catalogue | search read model | `/v1/catalogue/search` | Public | T6 |
| P0-B2C-03 | AC/T-B2C-03 | Commerce | Cart/Variants | `carts`, `cart_items`, `product_variants` | `/v1/cart/*` | Session/guest scope | T6 |
| P0-B2C-04 | AC/T-B2C-04 | Commerce | Orders/Fulfilment | `orders`, `delivery_slots` | `/v1/checkout/validate` | Input validation | T6 |
| P0-B2C-05 | AC/T-B2C-05 | Commerce | Pricing/Orders | `variant_prices`, `price_decisions`, `applied_price_snapshots` | `/v1/pricing/resolve` | Server-authoritative | T5/T6 |
| P0-B2C-06 | AC/T-B2C-06 | Commerce | Payments | `payment_attempts`, `payment_provider_events` | `/v1/payments/*`, webhook | Signature/idempotency | T11 |
| P0-B2C-07 | AC/T-B2C-07 | Commerce | Orders | `orders`, `order_items` | `GET /v1/orders/{reference}` | Owner/capability | T6 |
| P0-B2C-08 | AC/T-B2C-08 | Commerce | Orders/Identity | `guest_order_capabilities`, `verification_records` | access request/verify | Capability + contact | T6 |
| P0-B2C-09 | AC/T-B2C-09 | Commerce | Customers/Identity | `customers`, `users`, `sessions` | `/v1/customers/*` | Owner-only | T4/T6 |
| P0-B2C-10 | AC/T-B2C-10 | Commerce | Fulfilment/Inventory | `delivery_slots`, `inventory_records` | `/v1/fulfilment/options` | Configured slots only | T6 |

### 2.3 B2B

| P0 | AC / T | App | Module | Entities | API | Security | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0-B2B-01 | AC/T-B2B-01 | Commerce | Content/Business | `content_pages` | `/v1/public/content/pages/wholesale` | Public | T7 |
| P0-B2B-02 | AC/T-B2B-02 | Commerce | Business | `business_applications`, `business_contacts` | `POST /v1/business-applications` | Abuse protection | T7 |
| P0-B2B-03 | AC/T-B2B-03 | Commerce/Admin | Business | `business_accounts`, applications | `/v1/business-applications/me` | Applicant scope | T7/T8 |
| P0-B2B-04 | AC/T-B2B-04 | Commerce | Business/Catalogue | `business_memberships`, `products` | `/v1/business/catalogue` | Membership | T7 |
| P0-B2B-05 | AC/T-B2B-05 | Commerce | Pricing | `variant_prices`, `price_lists` | `/v1/pricing/resolve` | B2B only | T5/T7 |
| P0-B2B-06 | AC/T-B2B-06 | Commerce | Pricing | `quantity_tiers` | `/v1/pricing/resolve` | Scope validation | T5/T7 |
| P0-B2B-07 | AC/T-B2B-07 | Commerce | Pricing | `business_price_overrides` | `/v1/pricing/resolve` | No stacking | T5/T7 |
| P0-B2B-08 | AC/T-B2B-08 | Commerce | Variants/Pricing | `product_order_rules`, tiers | Cart/checkout validate | Server quantity | T7 |
| P0-B2B-09 | AC/T-B2B-09 | Commerce | Cart/Orders | `carts`, `orders` | `/v1/business/orders` | Tenant scope | T7 |
| P0-B2B-10 | AC/T-B2B-10 | Commerce/Admin | Quotations | `quotes`, `quote_terms`, capabilities | `/v1/quotes/*`, `/v1/business/quotes/*` | Verification/membership | T7 |
| P0-B2B-11 | AC/T-B2B-11 | Commerce | Orders/Pricing | `orders`, price snapshots | `/v1/business/orders/{id}/reorder` | Revalidation | T7 |
| P0-B2B-12 | AC/T-B2B-12 | Commerce | Business/Orders/Quotes | `business_memberships`, orders, quotes | `/v1/business/*` | Tenant scope | T7 |

### 2.4 Admin

| P0 | AC / T | App | Module | Entities | API | Security | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0-ADM-01 | AC/T-ADM-01 | Admin | Identity | `sessions`, `role_assignments` | `/v1/identity/*` | Staff audience | T4/T8 |
| P0-ADM-02 | AC/T-ADM-02 | Admin | Identity/Audit | permissions, audit events | Admin facade | Permission server-side | T8 |
| P0-ADM-03 | AC/T-ADM-03 | Admin | Catalogue | `products`, `product_media` | `/v1/admin/products` | Publish permission | T8 |
| P0-ADM-04 | AC/T-ADM-04 | Admin | Categories | `categories` | `/v1/admin/categories` | Publish permission | T8 |
| P0-ADM-05 | AC/T-ADM-05 | Admin | Variants | `product_variants` | Admin variant endpoints | Manage permission | T8 |
| P0-ADM-06 | AC/T-ADM-06 | Admin | Pricing | price tables, overrides | `/v1/admin/prices/*` | Sensitive audit | T8 |
| P0-ADM-07 | AC/T-ADM-07 | Admin | Catalogue/Storage | `product_media`, `media_references` | Upload intent endpoints | Signed upload | T8 |
| P0-ADM-08 | AC/T-ADM-08 | Admin | Catalogue | `products` channel flags | `/v1/admin/products` | Channel isolation | T8 |
| P0-ADM-09 | AC/T-ADM-09 | Admin | Inventory | `inventory_records` | `/v1/admin/inventory/*` | No fake stock | T8 |
| P0-ADM-10 | AC/T-ADM-10 | Admin | Orders | `orders`, snapshots | `/v1/admin/orders` | Order read | T8 |
| P0-ADM-11 | AC/T-ADM-11 | Admin | Orders/Business | `orders`, `business_accounts` | `/v1/admin/orders` | Business scope | T8 |
| P0-ADM-12 | AC/T-ADM-12 | Admin | Orders/Payments/Fulfilment | status histories | `/v1/admin/orders/{id}/status` | State machine/audit | T8 |
| P0-ADM-13 | AC/T-ADM-13 | Admin | Business | applications, memberships | `/v1/admin/businesses/*` | Verify permission | T8 |
| P0-ADM-14 | AC/T-ADM-14 | Admin | Quotations | quotes, revisions, terms | `/v1/admin/quotes/*` | Quote permission | T8 |
| P0-ADM-15 | AC/T-ADM-15 | Admin | Content | content/homepage sections | `/v1/admin/content/*` | Publish permission | T8 |

### 2.5 Locations

| P0 | AC / T | App | Module | Entities | API | Security | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0-LOC-01 | AC/T-LOC-01 | Locations | Locations | `outlets`, `city_pages` | public location reads | Anonymous/public | T9 |
| P0-LOC-02 | AC/T-LOC-02 | Locations | Locations | `outlets`, `outlet_addresses` | `/v1/public/locations` | Published only | T9 |
| P0-LOC-03 | AC/T-LOC-03 | Locations | Locations | `outlet_hours`, `outlet_services`, `outlet_media` | `/v1/public/locations/{slug}` | Verified fields only | T9 |
| P0-LOC-04 | AC/T-LOC-04 | Locations/Admin | Locations | `city_pages`, `location_history` | `/v1/admin/locations/*` | Publish permission/audit | T9 |

## 3. Coverage totals

| Artifact | Count | Coverage |
| --- | ---: | --- |
| P0 with technical design | 53/53 | Sections 2.1–2.5 |
| AC referenced | 53/53 | Paired with P0 rows |
| T referenced | 53/53 | Paired with P0 rows |
| Routes with owning app | 62/62 | `docs/02`, `docs/30` |
| Page specs with technical layout | 59/59 | `docs/17`, `docs/30` |
| Components with engineering notes | 139/139 | `docs/18`, `docs/30` |
| Interactions with implementation behaviour | 39/39 | `docs/19`, `docs/30` |
| Supporting checks with test evidence | 15/15 | `docs/11`, `docs/41` |

## 4. Gap register

| Gap ID | Area | Status | Required decision | Blocks |
| --- | --- | --- | --- | --- |
| GAP-01 | Backend framework/runtime | ADR-003 accepted (2026-11-25); pre-T3 validation spike open | Pre-T3 `FastifyAdapter` spike and continuous runtime confirmation | T3 |
| GAP-02 | ORM/data access | ADR-004 accepted (2026-11-25) | Prisma schema & migration/restore drill | T3 |
| GAP-03 | Identity provider | **`ADR-006` Proposed** (Supabase Auth selected for review; **FORMAL APPROVAL & VALIDATIONS OPEN**) | Formal founder approval of `ADR-006`, plus pass JWKS rotation, `__Host-` isolation, refresh-locking/Admin revocation, Phone↔Email/Google linking/merge policy, Google OAuth, India SMS/TRAI DLT, Custom SMTP, `aal2` & Category C role/TTL/recovery closure | T4 |
| GAP-04 | Database hosting | **`ADR-008` accepted w/ conditions (`2026-11-25`); VALIDATION GATE OPEN** | Validate Supabase Pro Mumbai (`ap-south-1`, daily 7d backups; PITR not enabled at launch), Supavisor `:6543`, Prisma `:5432` IPv4/IPv6 migration connectivity & pre-launch restore drill (Studio inspection only; no Neon) | T3/T13 |
| GAP-05 | Frontend hosting | **`ADR-008` accepted w/ conditions (`2026-11-25`); VALIDATION GATE OPEN** | Validate Vercel `bom1` region pinning, per-app projects, `noindex` previews, and pre-commercial Pro upgrade gate | T1/T13 |
| GAP-06 | API ingress | `api.bakinfy.com` & Cloudflare Worker / Edge Proxy **`ADR-007`/`ADR-008` accepted w/ conditions (`2026-11-25`); VALIDATION GATE OPEN** | Validate TLS, Worker-to-Cloud-Run origin auth, direct `*.run.app` anti-bypass, CORS, Host allow-list & Razorpay `rawBody` webhooks | T3/T13 |
| GAP-07 | Object storage/media | `ADR-007` accepted (`2026-11-25`); conditions & deferred private uploads apply | R2 bucket privacy, CORS, signed-URL/magic-byte verification, lifecycle cleanup, India residency review & private-download gate | T3/T8 |
| GAP-08 | Notification provider | Unresolved | Email/SMS/WhatsApp provider, TRAI DLT and consent | T11 |
| GAP-09 | Queue/event transport | ADR-005 accepted (2026-11-25); runtime gate | Validate `min-instances >= 1` continuous CPU, 10s `SIGTERM` drain, leases & DB pool sizing | T3 |
| GAP-10 | CI/CD provider | Unresolved | Platform and protection rules | T1 |
| GAP-11 | Monitoring/error tracking | Unresolved | Vendor and retention | T13 |
| GAP-12 | Backup strategy | **`ADR-008` initial strategy accepted (`2026-11-25`); RESTORE DRILL OPEN** | Supabase Pro daily 7d backups (~24h potential RPO accepted; PITR not enabled at launch); pre-launch restore drill & owner required | T13/T14 |
| GAP-13 | Commercial values | TBD | Prices, MOQ, tiers, tax, fees, policies | T5–T14 |
| GAP-14 | Location facts | TBD | Outlets, hours, services, city coverage | T9 |
| GAP-15 | Admin role matrix | TBD | Final permissions by role | T4/T8 |
| GAP-16 | Session lifetimes/MFA | TBD | Admin/customer expiry and MFA policy | T4 |
| GAP-17 | Search implementation | TBD | Full-text/trigram/ranking approach | T6 |
| GAP-18 | Refund/cancel/deposit policy | TBD | Policy approval before refund/deposit flows | T11 |
| GAP-19 | Map/directions provider and consent | TBD | Location map behaviour | T9 |
| GAP-20 | Observability thresholds/SLO | TBD | Internal thresholds and any external commitment | T13/T14 |

No gap is treated as an approved implementation choice.

## 5. Related documents

- `docs/14`, `docs/29`–`docs/44`, `docs/60`, `docs/61` (`Architecture Validation Master Checklist`)
