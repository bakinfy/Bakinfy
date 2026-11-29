# 32 — Database Logical Architecture

> Status: Phase 03 technical design. One central PostgreSQL database is recommended; provider remains unresolved. No schema, migration, Prisma file or database object has been created.

## 1. Principles

- One PostgreSQL database initially; no per-application database.
- UUID primary keys; `created_at`/`updated_at` on mutable records.
- UTC timestamps; display in Asia/Kolkata; INR as integer paise with explicit currency.
- One owning module per table; cross-module writes prohibited (`docs/31`).
- Foreign keys and constraints enforced in PostgreSQL; RLS/row scoping as defence in depth.
- Immutable transaction snapshots are never rewritten by catalogue edits.
- Soft archive where history matters; hard delete only for transient data with retention rules.
- Tenant isolation: business accounts require controlled business-level access, not a full multi-tenant schema split. Same database and tables; every query scoped by active membership. Locations/outlets are public records, not tenants.

## 2. Global field conventions

| Field | Convention |
| --- | --- |
| `id` | UUID primary key, database-generated |
| `created_at`, `updated_at` | `timestamptz`, UTC |
| `status` | Controlled enum/check constraint, module-owned |
| `amount_paise`, `currency` | Integer + `CHAR(3)`; no floats |
| `valid_from`, `valid_to` | UTC timestamps; `valid_to` exclusive |
| `public_reference` | Opaque non-guessable external identifier |
| `token_hash` | SHA-256/HMAC hash of capability token; plaintext never stored |
| `metadata` | JSONB only for safe, non-sensitive fields; validated on write |

Nullability: required commercial/identity fields are `NOT NULL`; optional descriptive fields are nullable only when the UI has a defined “not published” state. Phone/email must be approved before public display.

## 3. Entity catalogue

### 3.1 Identity

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `users` | Internal user identity record | `id` | unique normalized email if used | email/phone format, verification timestamps | Identity | High | Active → suspended → deleted after retention |
| `auth_identities` | Provider subject mapping | `id`, `user_id` | unique `(provider, provider_subject)` | provider allow-list | Identity | High | Disabled on provider unlink |
| `sessions` | Server-side session state | `id`, `user_id` | unique token hash; index expiry | audience, host, expiry | Identity | High | Rotated/revoked |
| `roles` | Named permission sets | `id` | unique name | role names from approved matrix | Identity | Medium | Active/inactive |
| `permissions` | Granular action identifiers | `id` | unique key | stable keys | Identity | Medium | Rarely changed |
| `role_assignments` | User/business → role | `id`, `user_id`, `role_id`, nullable `business_id` | unique scope tuple | active flag | Identity | High | Revoked on offboarding |
| `verification_records` | Contact/identity verification | `id`, `user_id` | unique purpose+channel hash | expiry, attempts | Identity | High | Consumed/expired |
| `revocation_records` | Token/session revocation ledger | `id` | unique token hash | reason, revoked_at | Identity | High | Retention-limited |

### 3.2 Customers and business accounts

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `customers` | B2C profile, optional | `id`, `user_id` nullable | unique user_id | guest vs account state | Customers | High | Active/anonymized |
| `customer_addresses` | Saved addresses | `id`, `customer_id` | index customer_id | pincode/phone format | Customers | High | Soft-delete when replaced |
| `business_accounts` | Approved wholesale account | `id`, `owner_user_id` nullable | unique registration id | status enum | Business | High | Submitted→approved→suspended |
| `business_applications` | Application history | `id`, `business_account_id` | unique by account+version | required fields snapshot | Business | High | Retained |
| `business_contacts` | Contact persons | `id`, `business_account_id` | index business | email/phone | Business | High | Active/inactive |
| `business_memberships` | User access to business | `id`, `business_id`, `user_id` | unique pair | active flag, role | Business | High | Revoked |
| `business_pricing_assignments` | Override eligibility link | `id`, `business_id`, `override_id` | unique pair | approval metadata | Business | High | Expiry follows override |

### 3.3 Catalogue

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `categories` | Navigation/merchandising | `id` | unique slug; index visible+sort | name/slug | Categories | Low | Draft/published/archived |
| `products` | Product master | `id`, `category_id` | unique slug; index status+channel | verified claims only | Catalogue | Medium | Draft/published/archived |
| `product_media` | Ordered gallery | `id`, `product_id` | index product+sort | alt text required if informative | Catalogue | Low | Replaced/removed |
| `product_ingredients` | Verified ingredients | `id`, `product_id` | unique product+label | evidence flag | Catalogue | Medium | Versioned by product |
| `product_allergens` | Verified allergen claims | `id`, `product_id` | unique product+allergen | no inferred claims | Catalogue | High | Versioned |
| `dietary_labels` | Eggless/verified labels | `id`, `product_id` | unique product+label | evidence required | Catalogue | Medium | Versioned |
| `product_variants` | Purchasable variant | `id`, `product_id` | unique product+label; SKU unique when set | active flag | Variants | Medium | Active/inactive |
| `variant_attributes` | Size/flavour/etc. | `id`, `variant_id` | index variant | controlled keys | Variants | Low | With variant |

### 3.4 Pricing

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `price_lists` | Channel/currency set | `id` | unique channel+currency+active window | INR only at launch | Pricing | Medium | Active/expired |
| `variant_prices` | Fixed retail/wholesale price | `id`, `variant_id`, `price_list_id` | unique active tuple | amount ≥ 0 | Pricing | High for B2B | Versioned |
| `quantity_tiers` | B2B min/max tier | `id`, `variant_id`, `price_list_id` | no overlapping active ranges | min/max consistency | Pricing | High | Versioned |
| `business_price_overrides` | Negotiated price | `id`, `business_id`, `variant_id` | unique business+variant+window | approval+reason | Pricing | High | Effective/expired |
| `price_decisions` | Resolver audit | `id`, `quote/cart context` | index created_at | source label only | Pricing | Medium | Retained for audit |

### 3.5 Commerce, payments, quotations

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `carts` | Cart session | `id`, owner refs | unique active owner+channel | channel enum | Cart | Medium | Expires/converts |
| `cart_items` | Line intent | `id`, `cart_id`, `variant_id` | unique cart+variant | qty > 0 | Cart | Medium | With cart |
| `orders` | Order header | `id`, `public_reference` | unique reference; index owner/channel/status | state machines | Orders | High | Retained |
| `order_items` | Immutable snapshot | `id`, `order_id` | index order | snapshot fields required | Orders | High | Immutable |
| `order_address_snapshots` | Delivery address snapshot | `id`, `order_id` | unique order | masked PII display | Orders | High | Immutable |
| `applied_price_snapshots` | Price source snapshot | `id`, `order_item_id` | unique item | source label | Pricing/Orders | High | Immutable |
| `order_status_history` | Status transitions | `id`, `order_id` | index order+time | from/to valid | Orders | High | Append-only |
| `payment_attempts` | Provider attempt | `id`, `order_id` | unique idempotency key; provider refs | no card data | Payments | High | Immutable after terminal |
| `payment_provider_events` | Webhook ledger | `id`, `provider_event_id` | unique event id | raw hash, verified flag | Payments | High | Retained |
| `refunds` | Refund record | `id`, `payment_id` | provider refund id | amount ≤ payment | Payments | High | Policy-dependent |
| `reconciliation_records` | Provider/state comparison | `id` | index run_at | safe summary | Payments | High | Retained |
| `quote_requests` | Intake | `id`, channel refs | index type+status | type enum | Quotations | High | Retained |
| `quote_request_items` | Requested lines | `id`, `request_id` | index request | qty/size validation | Quotations | Medium | With request |
| `quotes` | Current quote document | `id`, `request_id` | index status+business | state machine | Quotations | High | Retained |
| `quote_revisions` | Versioned terms | `id`, `quote_id` | unique quote+version | immutable | Quotations | High | Append-only |
| `quote_terms` | Validity/terms | `id`, `quote_id`, `revision_id` | index quote | dates/total | Quotations | High | Immutable after acceptance |
| `quote_acceptance_records` | Acceptance proof | `id`, `quote_id` | unique quote | accepted_at/by | Quotations | High | Immutable |
| `quote_capabilities` | Guest quote token | `id`, `quote_id` | unique token hash | expiry/revocation | Quotations | High | Revocable |
| `quote_events` | Quote audit | `id`, `quote_id` | index quote+time | actor/event | Quotations | High | Append-only |

### 3.6 Inventory and fulfilment

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `inventory_records` | Availability by variant | `id`, `variant_id`, optional outlet | unique variant+location | availability mode | Inventory | Medium | Adjusted over time |
| `inventory_adjustments` | Manual/system adjustment | `id`, `inventory_id` | index time | reason required | Inventory | High | Append-only |
| `stock_movements` | Reservation/release history | `id`, `variant_id` | index order/ref | qty rules | Inventory | High | Append-only |
| `reservations` | Optional reserved qty | `id`, `variant_id`, `order_id` | unique order+variant | expiry | Inventory | High | Active/released |
| `delivery_zones` | Service areas | `id` | index active | PIN/area rules TBD | Fulfilment | Medium | Active/inactive |
| `delivery_slots` | Configured dates/windows | `id`, `zone_id` | index zone+date | no invented slots | Fulfilment | Medium | Active/expired |
| `delivery_settings` | Cutoff/notice/fees | singleton or keyed | key unique | values TBD | Fulfilment | Medium | Versioned |
| `pickup_settings` | Pickup configuration | singleton | key unique | values TBD | Fulfilment | Medium | Versioned |
| `fulfilment_records` | Order fulfilment state | `id`, `order_id` | unique order | state machine | Fulfilment | High | Until terminal |

### 3.7 Locations and content/operations

| Entity | Purpose | PK / FKs | Unique / indexes | Key validation | Owner | Sensitivity | Lifecycle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `outlets` | Physical outlet record | `id` | unique slug; index status+city+type | classification enum | Locations | Medium public / high internal | Draft/published/archived |
| `outlet_addresses` | Address history | `id`, `outlet_id` | index outlet | address rules | Locations | Medium | Versioned |
| `outlet_hours` | Published hours | `id`, `outlet_id` | index outlet+weekday | timezone Asia/Kolkata | Locations | Medium | Versioned |
| `outlet_services` | Approved service labels | `id`, `outlet_id` | unique outlet+service | no delivery promise | Locations | Medium | Published/hidden |
| `outlet_media` | Outlet images | `id`, `outlet_id` | index outlet+sort | alt text | Locations | Low | Replaced |
| `city_pages` | Approved city page | `id` | unique slug | requires published outlet | Locations | Low | Published/archived |
| `location_history` | Publication history | `id`, `outlet_id` | index time | actor/action | Locations | Medium | Append-only |
| `content_pages` | Policy/content page | `id` | unique slug | structured blocks only | Content | Medium | Draft/published |
| `homepage_sections` | Ordered homepage blocks | `id` | index sort+active | CTA validation | Content | Low | Active/inactive |
| `featured_content` | Featured refs | `id` | index placement | approved targets only | Content | Low | Active/inactive |
| `media_references` | Media metadata | `id` | unique storage key | alt/licence | Content | Low | Retained |
| `audit_events` | Sensitive actions | `id` | index actor/entity/time | no secrets | Audit | High | Append-only |
| `notifications` | Outbound notification | `id`, owner ref | index status/time | consent | Notifications | High | Retained |
| `notification_attempts` | Provider attempts | `id`, `notification_id` | index notification | provider result | Notifications | High | Append-only |
| `background_jobs` | Durable job record | `id` | index status+run_at+attempts | idempotency key | Jobs | Medium | Pending→done/dead |
| `application_settings` | Typed settings | key | unique key | allow-listed keys | Operations | Medium/High | Versioned |

## 4. Relationships and cardinality

- One user has zero/one customer profile and zero/many business memberships.
- One business has many applications, contacts, memberships and pricing assignments.
- One product has many variants, media and verified claim rows.
- One variant has many prices, tiers, overrides and inventory records.
- One cart has many items; one order has many immutable items and snapshots.
- One order has many payment attempts, status events and at most one fulfilment record.
- One quote request has many items; one quote has many revisions and at most one conversion order.
- One city page has many published outlets; one outlet has many hours/services/media rows.

## 5. Mermaid ER diagram

```mermaid
erDiagram
  USERS ||--o{ AUTH_IDENTITIES : has
  USERS ||--o{ SESSIONS : has
  USERS ||--o| CUSTOMERS : profile
  USERS ||--o{ BUSINESS_MEMBERSHIPS : joins
  BUSINESS_ACCOUNTS ||--o{ BUSINESS_MEMBERSHIPS : has
  BUSINESS_ACCOUNTS ||--o{ BUSINESS_PRICING_ASSIGNMENTS : assigned
  CATEGORIES ||--o{ PRODUCTS : contains
  PRODUCTS ||--o{ PRODUCT_MEDIA : has
  PRODUCTS ||--o{ PRODUCT_VARIANTS : has
  PRODUCT_VARIANTS ||--o{ VARIANT_PRICES : priced
  PRODUCT_VARIANTS ||--o{ QUANTITY_TIERS : tiered
  BUSINESS_ACCOUNTS ||--o{ BUSINESS_PRICE_OVERRIDES : negotiated
  CARTS ||--o{ CART_ITEMS : contains
  ORDERS ||--o{ ORDER_ITEMS : snapshots
  ORDERS ||--o{ PAYMENT_ATTEMPTS : attempted
  ORDERS ||--o{ ORDER_STATUS_HISTORY : transitioned
  ORDERS ||--o| FULFILMENT_RECORDS : fulfilled
  QUOTE_REQUESTS ||--o{ QUOTE_REQUEST_ITEMS : requests
  QUOTE_REQUESTS ||--o{ QUOTES : produces
  QUOTES ||--o{ QUOTE_REVISIONS : revised
  QUOTES ||--o| QUOTE_ACCEPTANCE_RECORDS : accepted
  QUOTES ||--o{ QUOTE_CAPABILITIES : accessed_by
  OUTLETS ||--o{ OUTLET_HOURS : has
  OUTLETS ||--o{ OUTLET_SERVICES : offers
  OUTLETS ||--o{ OUTLET_MEDIA : shows
  CITY_PAGES ||--o{ OUTLETS : lists
  CONTENT_PAGES ||--o{ HOMEPAGE_SECTIONS : includes
  BACKGROUND_JOBS ||--o{ NOTIFICATION_ATTEMPTS : may_emit

  USERS {
    uuid id PK
    text email
    text phone
    timestamptz created_at
  }
  BUSINESS_ACCOUNTS {
    uuid id PK
    text name
    text status
    timestamptz created_at
  }
  PRODUCTS {
    uuid id PK
    uuid category_id FK
    text slug
    text status
    boolean eggless
  }
  PRODUCT_VARIANTS {
    uuid id PK
    uuid product_id FK
    text label
    text sku
    boolean is_active
  }
  ORDERS {
    uuid id PK
    text public_reference
    text channel
    text order_status
    text payment_status
    text fulfilment_status
    integer total_paise
  }
  PAYMENT_ATTEMPTS {
    uuid id PK
    uuid order_id FK
    text provider_event_id
    text status
    text idempotency_key
  }
  QUOTES {
    uuid id PK
    uuid request_id FK
    text status
    timestamptz valid_to
  }
  OUTLETS {
    uuid id PK
    text slug
    text outlet_type
    text status
    text city
  }
  CITY_PAGES {
    uuid id PK
    text slug
    text status
  }
```

## 6. Operational vs snapshot vs audit vs derived data

| Class | Examples | Rule |
| --- | --- | --- |
| Operational | carts, products, prices, outlets, settings | Mutable by owning module |
| Immutable snapshots | order_items, address snapshots, price snapshots, accepted quote terms | Written once; never updated by later catalogue/price edits |
| Audit/history | status history, quote events, audit events, location history | Append-only; retention policy TBD |
| Derived/cache | search index rows, read models, cache tags | Rebuildable from source; never authoritative |

## 7. Index and constraint strategy

- Unique indexes on slugs, public references, idempotency keys, provider event IDs, active price tuples, capability hashes.
- Composite indexes for common filters: product status/channel, order owner/date, order payment/fulfilment status, slot zone/date, outlet status/city/type, quote status/business, audit entity/time.
- Partial indexes for active records where PostgreSQL supports them.
- No full-text/trigram indexes until search implementation is approved.
- Connection pooling: use pooled connection for application traffic; direct connection for migrations and admin tooling (Prisma official guidance confirms asymmetric failure modes when swapped).

## 8. Deletion and retention

- Orders, payments, quotes, audit and location history are never hard-deleted.
- Capability tokens can be revoked and purged after expiry plus retention window.
- Draft content/outlets can be deleted before publication; published records are archived.
- Customer/business personal data deletion follows approved retention/privacy policy (TBD).

## 9. Related documents

- `docs/06`, `docs/31`, `ADR-004`
- `docs/33` — API architecture and contracts
