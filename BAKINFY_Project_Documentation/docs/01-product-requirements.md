# 01 — Product Requirements Document (PRD)

## 1. Product
Responsive BAKINFY website with public storefront, B2C commerce, B2B wholesale experience and protected admin.

## 2. Principles
Premium brand + usable commerce; separate B2C/B2B journeys on shared foundations; server-authoritative pricing; admin-managed catalogue; truthful food/availability claims; incremental delivery.

## 3. Scope and priority
**P0** = first usable release; **P1** = important follow-up; **P2** = later.

### Public storefront — P0
- Responsive homepage, Shop, category pages, product details, search, About, Contact, FAQ and policy pages.
- Clear Shop and Wholesale navigation.
- Featured content and products data-driven.
- SEO metadata, sitemap, robots and canonical URLs.

### B2C — P0
- Browse categories/products, search and supported filters.
- Variant selection, product detail and cart.
- Checkout collecting approved contact/fulfilment details.
- Server-side price and order-total calculation.
- Razorpay integration when account/configuration is ready.
- Order confirmation, secure order detail and order history if accounts are enabled.
- Availability and serviceability validation.

### B2B — P0
- Wholesale landing page.
- Business registration/application.
- Manual verification workflow proposed.
- Protected wholesale catalogue/prices for approved businesses.
- Fixed wholesale prices, quantity tiers, negotiated prices.
- MOQ and bulk cart/order.
- Quote request.
- Repeat order.
- Business dashboard can be staged after core application/order flow.

### Admin — P0
- Secure login and role checks.
- Product/category CRUD, variants, prices, media and channel visibility.
- Availability/inventory controls according to approved model.
- B2C/B2B order lists and detail.
- Order status changes with audit history.
- Business applications and verification.
- Quote management.
- Homepage/content management.

### P1
Reviews with moderation, coupons, email/WhatsApp/SMS notifications, advanced reporting, saved addresses, wishlist, invoice PDFs, CSV import/export, capacity-aware delivery slots.

### P2
Loyalty, subscriptions, multi-location fulfilment, recipe costing, ERP/accounting integration, native apps.

## 4. Functional requirements

### Homepage
Communicate brand, 100% eggless proposition and Varanasi launch. Prominent Shop and Wholesale CTAs. Category discovery. Featured products only from published data. Custom cake section. Brand story using verified facts. No fake reviews, discounts or urgency.

### Catalogue
Show only published, channel-eligible products. Search and filters must use real attributes. Handle loading, empty, error and pagination. Hidden products must not leak through public APIs.

### Product detail
Show name, images, description, category, variants, price and eggless indication. Ingredients/allergens only when verified. SKU only when assigned. Optional custom message only if enabled. Require valid variant and quantity before adding to cart. Server resolves final price.

### Cart
Add/update/remove lines. Revalidate price, availability and eligibility on checkout. Client totals are display hints only. Explain stale prices or unavailable items.

### Checkout/order
Collect approved details. Validate serviceability and slot only when configured. Recalculate subtotal, discounts, tax, delivery and total server-side. Create order/payment attempt safely. Verify payment signature/webhook server-side and idempotently. Payment redirect alone is not proof of payment.

### B2B onboarding
Capture business name/type, contact person, email, phone, address/city/PIN and intended purchasing context. GSTIN/documents are TBD; do not require by default. Application statuses: submitted, under_review, approved, rejected, needs_information. Only approved accounts access protected prices/orders.

### B2B pricing
Support fixed wholesale, quantity tiers and customer-specific negotiated prices. MOQ per product/variant. Proposed precedence (customer override > quantity tier > base wholesale) requires founder approval. No invented MOQ/tier values.

### Custom cakes
Support configurable enquiry fields such as event date, size, flavour, design notes and optional reference image. Lead time, deposit, quote and cancellation rules are TBD. Use enquiry rather than guaranteed immediate purchase until capacity rules exist.

### Admin
Modules: dashboard, products, categories, variants/pricing, media, availability, orders, businesses, quotes, customers, content, settings and audit log. Roles/permissions TBD; proposed roles: super_admin, catalogue_manager, order_manager, support.

## 5. Non-functional
- Performance: optimised images/fonts, low unnecessary JS, deliberate caching.
- Accessibility: target WCAG 2.2 AA; keyboard, focus, labels, contrast, reduced motion.
- Security: server-side authorisation, validation, rate limits, secure cookies, secrets management, payment verification.
- Reliability: transactions, idempotency, backups, monitoring and recoverable errors.
- Maintainability: feature modules, typed contracts, migrations and automated tests.

## 6. Acceptance gates
Critical B2C browse-to-order, B2B application/approved ordering, admin catalogue/order workflows, payment sandbox verification, access-control tests, mobile/desktop review, accessibility, SEO and backup/rollback readiness.
