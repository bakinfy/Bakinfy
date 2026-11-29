# 02 — Information Architecture

## Public routes
- `/` Home
- `/shop` All products
- `/categories/[slug]`
- `/products/[slug]`
- `/search`
- `/about`
- `/our-kitchen` (verified content only)
- `/contact`
- `/faq`
- `/policies/shipping-delivery`
- `/policies/cancellation-refund`
- `/policies/privacy`
- `/policies/terms`

## B2C routes
- `/cart`, `/checkout`
- `/order/confirmation/[reference]`
- `/account`, `/account/orders`, `/account/orders/[id]`
- `/account/addresses`, `/account/profile`
Guest checkout is TBD; if enabled, order access must use secure expiring verification.

## B2B routes
- `/wholesale`
- `/wholesale/register`
- `/wholesale/application-status`
- `/wholesale/catalogue`
- `/wholesale/products/[slug]`
- `/wholesale/cart`
- `/wholesale/checkout`
- `/business`
- `/business/orders`, `/business/orders/[id]`
- `/business/quotes`, `/business/profile`

## Admin routes
- `/admin`
- `/admin/products`, `/admin/products/new`, `/admin/products/[id]`
- `/admin/categories`
- `/admin/orders`, `/admin/orders/[id]`
- `/admin/businesses`, `/admin/businesses/[id]`
- `/admin/quotes`
- `/admin/customers`
- `/admin/content`
- `/admin/settings`
- `/admin/audit-log`

Admin access must be enforced server-side.

## Navigation
Desktop: Logo, Shop, category access, Custom Cakes, Wholesale, About, Search, Account, Cart.
Mobile: compact header, search/cart access and accessible menu drawer with Shop, categories, Custom Cakes, Wholesale, About and Contact.

## Homepage hierarchy
Announcement strip (optional/configurable); header; hero with Shop and Wholesale CTAs; category discovery; featured products; 100% eggless proposition; custom cake feature; B2B section; brand/kitchen story; FAQ/service-area content; footer.

## Page requirements
Category: breadcrumbs, title, intro, supported filters, product grid, pagination, empty/error states.
Product: gallery, title, eggless indicator, description, variant, price, quantity, add-to-cart, verified ingredients/allergens, availability, related products.
Wholesale: proposition, who can apply, onboarding process, wholesale access explanation, bulk/quote CTA, registration and FAQs.

## URL rules
Lowercase human-readable slugs; stable internal IDs; redirect old slugs; no sequential public IDs; canonical URLs; validated shareable query parameters.
