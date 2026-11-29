# 31 — Backend Modular Architecture

> Status: Phase 03 technical design. The modular-monolith direction is recommended, not founder-approved. No service, module, endpoint or event has been implemented.

## 1. Recommended shape

Recommend one independently deployed **modular-monolith backend/API** written in TypeScript on a long-lived Node.js runtime. It exposes a versioned HTTP API to the four application server layers and owns all persistence through module repositories.

The exact HTTP framework (for example Fastify or NestJS) remains an unresolved technical spike (`ADR-003`). The runtime must be long-lived enough to run bounded in-process background jobs; if the selected hosting model cannot guarantee this, `ADR-005` requires a dedicated worker or managed queue before implementation.

```mermaid
flowchart TB
  Apps[Four frontend server layers] --> API[Versioned HTTP API /v1]
  API --> Facade[Admin facade / public facade]
  subgraph Backend[Modular monolith service]
    Identity[Identity & Access]
    Customers[Customers]
    Business[Business Accounts]
    Catalogue[Catalogue]
    Categories[Categories]
    Variants[Product Variants]
    Pricing[Pricing]
    Cart[Cart]
    Orders[Orders]
    Payments[Payments]
    Quotes[Quotations]
    Inventory[Inventory]
    Fulfilment[Fulfilment]
    Locations[Locations]
    Content[Content Management]
    Notifications[Notifications]
    Audit[Audit Logs]
    Jobs[In-process job runner]
  end
  Facade --> Identity
  Facade --> Orders
  Facade --> Business
  Facade --> Locations
  Orders --> Pricing
  Orders --> Cart
  Orders --> Fulfilment
  Orders --> Payments
  Quotes --> Pricing
  Cart --> Catalogue
  Cart --> Variants
  Locations --> Content
  Notifications --> Jobs
  Jobs --> Payments
  Jobs --> Quotes
  Backend --> DB[(One PostgreSQL)]
```

## 2. Module contract template

Every module exposes explicit application-service interfaces. Cross-module calls go through those interfaces. A module never writes another module's tables. A controlled transaction may span modules only through the initiating use case calling module services.

| Field | Meaning |
| --- | --- |
| Responsibility | Business capability owned by the module |
| Owns | Tables/entities whose only writer is this module |
| May read | Other module data via read interfaces |
| May modify | Only owned tables |
| APIs | Endpoint groups exposed |
| Invariants | Rules that must hold before commit |
| Dependencies | Modules called synchronously |
| Events | Domain events emitted/consumed |
| Failure | Required behaviour on dependency failure |

## 3. Module catalogue

### 3.1 Identity and access

| Field | Detail |
| --- | --- |
| Responsibility | Authentication identities, audiences, sessions, roles, permissions, capability tokens, revocation |
| Owns | `users`, `auth_identities`, `sessions`, `roles`, `permissions`, `role_assignments`, `verification_records`, `revocation_records`, `guest_order_capabilities`, `quote_capabilities` |
| May read | Business membership status, staff role assignments |
| APIs | `/v1/identity/*`, session exchange, logout, capability verification |
| Invariants | Audience-bound sessions; host-scoped cookies; no blanket parent-domain cookie; no public Admin registration; capability tokens hashed at rest |
| Dependencies | Business accounts for membership claims |
| Events | `identity.session.revoked`, `identity.role.changed` |
| Failure | Deny by default; safe non-enumerating denial; revoke sessions on suspicious activity |

### 3.2 Customers

| Field | Detail |
| --- | --- |
| Responsibility | B2C customer profiles, addresses and guest order ownership linkage |
| Owns | `customers`, `customer_addresses`, contact verification records |
| May read | Identity user IDs, order references via Order read interface |
| APIs | `/v1/customers/*` |
| Invariants | Accounts optional; guest access requires token + verified contact; customer sees only own data |
| Dependencies | Identity, Orders |
| Events | `customer.created`, `customer.address.changed` |
| Failure | Deny cross-customer access; no PII in logs |

### 3.3 Business accounts

| Field | Detail |
| --- | --- |
| Responsibility | Applications, verification workflow, businesses, memberships, suspension/reactivation |
| Owns | `business_accounts`, `business_applications`, `business_contacts`, `business_memberships`, `business_pricing_assignments` |
| May read | Identity users, Pricing assignments |
| APIs | `/v1/business/*`, `/v1/business-applications/*`, Admin facade |
| Invariants | Approved status + active membership required for wholesale; tenant scope on every request; GSTIN/documents not required by default |
| Dependencies | Identity, Pricing |
| Events | `business.application.submitted`, `business.approved`, `business.suspended` |
| Failure | Protected catalogue/prices/quotes return safe denial |

### 3.4 Catalogue

| Field | Detail |
| --- | --- |
| Responsibility | Products, descriptions, media metadata, publication and channel visibility |
| Owns | `products`, `product_media`, `product_ingredients`, `product_allergens`, `dietary_labels` |
| May read | Categories, Variants for completeness checks |
| APIs | `/v1/catalogue/*`, Admin facade |
| Invariants | Only published, channel-eligible products public; no invented ingredients/allergens/SKUs; custom cakes not purchasable at P0 |
| Dependencies | Categories, Variants, Pricing (read-only validation) |
| Events | `product.published`, `product.archived`, `product.visibility.changed` |
| Failure | Drafts/archives never leak; public cache invalidated after publish |

### 3.5 Categories

| Field | Detail |
| --- | --- |
| Responsibility | Category tree, visibility, ordering, featured state, SEO copy |
| Owns | `categories`, `category_products` if explicit relation needed |
| APIs | `/v1/catalogue/categories`, Admin facade |
| Invariants | Slug unique; hidden categories do not expose products; featured state admin-managed |
| Dependencies | None |
| Events | `category.reordered`, `category.visibility.changed` |
| Failure | Hide child products from public navigation when parent hidden |

### 3.6 Product variants

| Field | Detail |
| --- | --- |
| Responsibility | Purchasable variants, SKUs when assigned, variant attributes, active state |
| Owns | `product_variants`, `variant_attributes` |
| APIs | Admin variant endpoints; public product detail read |
| Invariants | At least one active variant for purchasable products; SKU optional until assigned; inactive variants cannot be ordered |
| Dependencies | Catalogue |
| Events | `variant.deactivated` |
| Failure | Cart lines referencing inactive variants are flagged for revalidation |

### 3.7 Pricing

| Field | Detail |
| --- | --- |
| Responsibility | Retail price, base wholesale, quantity tiers, negotiated overrides, effective dates, price resolution |
| Owns | `price_lists`, `variant_prices`, `quantity_tiers`, `business_price_overrides`, `price_decisions` |
| May read | Business membership, Variants, Cart line intents |
| APIs | `/v1/pricing/resolve`, Admin price endpoints |
| Invariants | B2B precedence: active override > applicable tier > base wholesale; no stacking; business/variant/date/quantity/channel validated server-side; B2C price separate |
| Dependencies | Business accounts, Variants |
| Events | `price.changed`, `override.expired` |
| Failure | Return explicit price-unavailable error; never fall back to client value or B2C price for B2B |

### 3.8 Cart

| Field | Detail |
| --- | --- |
| Responsibility | B2C/B2B cart sessions, line intents, quantity rules |
| Owns | `carts`, `cart_items` |
| APIs | `/v1/cart/*`, `/v1/business/cart/*` |
| Invariants | Cart is not a price authority; revalidate publication, eligibility, MOQ and quantity step before checkout |
| Dependencies | Catalogue, Variants, Pricing, Inventory |
| Events | `cart.updated`, `cart.revalidated` |
| Failure | Preserve cart; show affected line and reason; no silent removal |

### 3.9 Orders

| Field | Detail |
| --- | --- |
| Responsibility | Checkout orchestration, order snapshots, order status and history |
| Owns | `orders`, `order_items`, `order_address_snapshots`, `order_status_history`, `applied_price_snapshots` |
| APIs | `/v1/checkout/*`, `/v1/orders/*`, `/v1/business/orders/*` |
| Invariants | Server-authoritative totals; immutable line snapshots; idempotent order creation; status machine from `docs/06` |
| Dependencies | Cart, Pricing, Fulfilment, Payments, Customers, Business |
| Events | `order.created`, `order.confirmed`, `order.cancelled`, `order.completed` |
| Failure | Idempotency key returns same result; no duplicate order on retry |

### 3.10 Payments

| Field | Detail |
| --- | --- |
| Responsibility | Razorpay order creation, attempts, signature/webhook verification, event ledger, reconciliation, refunds |
| Owns | `payment_attempts`, `payment_provider_events`, `refunds`, `reconciliation_records`, `webhook_inbox` |
| APIs | `/v1/payments/*`, `/v1/webhooks/razorpay` |
| Invariants | Verify raw-body webhook signature and checkout signature server-side; unique provider event IDs; amount/currency/order match; failed retry cannot overwrite success; authorized ≠ paid |
| Dependencies | Orders |
| Events | `payment.pending`, `payment.authorized`, `payment.paid`, `payment.failed`, `refund.completed` |
| Failure | Non-2xx on unverifiable webhook; idempotent replay; alert on mismatch |

### 3.11 Quotations

| Field | Detail |
| --- | --- |
| Responsibility | Custom-cake enquiries and B2B quote requests, revisions, terms, acceptance, conversion |
| Owns | `quote_requests`, `quote_request_items`, `quotes`, `quote_revisions`, `quote_terms`, `quote_acceptance_records`, `quote_capabilities`, `quote_events` |
| APIs | `/v1/quotes/*`, `/v1/business/quotes/*`, Admin facade |
| Invariants | Confirmed quote states; acceptance is not payment; accepted terms snapshotted; conversion idempotent; recipient verification or membership required |
| Dependencies | Customers, Business, Pricing, Orders |
| Events | `quote.submitted`, `quote.quoted`, `quote.accepted`, `quote.converted`, `quote.expired` |
| Failure | Safe not-found on invalid capability; expired/declined cannot be accepted |

### 3.12 Inventory

| Field | Detail |
| --- | --- |
| Responsibility | Availability model, stock/made-to-order state, adjustments, movements, reservations if approved |
| Owns | `inventory_records`, `inventory_adjustments`, `stock_movements`, `reservations` (if approved) |
| APIs | `/v1/inventory/*`, Admin availability endpoints |
| Invariants | Simplest model supporting central kitchen; no fake stock counts; no multi-warehouse assumptions at launch |
| Dependencies | Variants, Orders, Fulfilment |
| Events | `inventory.adjusted`, `inventory.reserved`, `inventory.released` |
| Failure | Unavailable products blocked; no invented availability |

### 3.13 Fulfilment

| Field | Detail |
| --- | --- |
| Responsibility | Delivery configuration, dates/slots, pickup, fulfilment status and order delivery snapshots |
| Owns | `delivery_zones`, `delivery_slots`, `delivery_settings`, `pickup_settings`, `fulfilment_records` |
| APIs | `/v1/fulfilment/*`, Admin delivery endpoints |
| Invariants | Only admin-configured dates/slots shown; revalidate at checkout; confirmed delivery/pickup paths; no capacity promise without approved model |
| Dependencies | Orders, Inventory |
| Events | `fulfilment.ready`, `fulfilment.out_for_delivery`, `fulfilment.delivered`, `fulfilment.picked_up` |
| Failure | No valid slot → explicit message; never silently substitute |

### 3.14 Locations

| Field | Detail |
| --- | --- |
| Responsibility | Outlet records, classification, addresses, hours, services, media, publication, city pages |
| Owns | `outlets`, `outlet_addresses`, `outlet_hours`, `outlet_services`, `outlet_media`, `city_pages`, `location_history` |
| APIs | `/v1/public/locations/*`, `/v1/admin/locations/*` |
| Invariants | Published-only public reads; company-owned/franchise-operated classification; no invented values; no delivery/pickup promise |
| Dependencies | Content for approved media/copy |
| Events | `location.published`, `location.archived`, `city_page.published` |
| Failure | Draft/archived returns safe not-found; invalidate Locations cache only |

### 3.15 Content management

| Field | Detail |
| --- | --- |
| Responsibility | Homepage sections, featured content, content pages, media references, SEO fields |
| Owns | `content_pages`, `homepage_sections`, `featured_content`, `media_references` |
| APIs | `/v1/public/content/*`, Admin content endpoints |
| Invariants | Structured blocks only; no raw untrusted HTML; publish invalidates relevant app cache |
| Dependencies | Catalogue for approved featured references |
| Events | `content.published`, `content.unpublished` |
| Failure | Draft content never public; invalid CTA blocks publish |

### 3.16 Notifications

| Field | Detail |
| --- | --- |
| Responsibility | Outbound email/SMS/WhatsApp jobs, provider adapters, delivery records |
| Owns | `notifications`, `notification_attempts`, `provider_delivery_records` |
| APIs | Internal only; Admin read of delivery status |
| Invariants | Business state authoritative; never report sent without provider confirmation; consent respected |
| Dependencies | Orders, Business, Quotes, Jobs |
| Events | `notification.queued`, `notification.sent`, `notification.failed` |
| Failure | Retry with backoff; dead-letter after attempt limit |

### 3.17 Audit logs

| Field | Detail |
| --- | --- |
| Responsibility | Append-only sensitive-action history and request context |
| Owns | `audit_events`, `audit_metadata` |
| APIs | `/v1/admin/audit-log` read-only |
| Invariants | Append-only; actor/action/entity/request ID/reason/time; no secrets or full payment payloads |
| Dependencies | All modules emit events |
| Events | Consumes all sensitive domain events |
| Failure | Audit write failure blocks the sensitive action where required |

## 4. Cross-module transaction policy

- Use a unit of work per use case.
- Synchronous consistency for price resolution, order creation, payment state application, quote conversion and location publication.
- Asynchronous events for notifications, cache invalidation, analytics and non-critical read models.
- Outbox pattern: domain event and state change commit in one transaction; job runner publishes from outbox.
- Consumers are idempotent and keyed by event ID.

## 5. Future service extraction

Extraction is allowed only when measured need exists: sustained module-level load, team ownership boundaries, deployment isolation or distinct scaling. Extraction order should follow low-coupling modules first (Notifications, Locations, Content) after their contracts are stable. No microservices at launch.

## 6. Related documents

- `docs/26`, `docs/32`, `docs/33`, `docs/37`
- `ADR-003`, `ADR-005`
