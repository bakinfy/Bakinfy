# 04 — UI/UX Design Specification

## Art direction
Contemporary premium bakery: warm, tactile, appetising and confident; not a generic ecommerce template. Apple-like editorial hierarchy/whitespace, Starbucks-like ordering clarity, Airbnb-like discovery and Stripe-like B2B information design. Do not clone assets, copy, code or trade dress.

## Palette
Navy `#182D71`; Champagne `#C6A66B`; Vanilla `#F7F2E8`; Cocoa `#563B32`; Biscuit `#D5B99A`; Caramel `#A66C4C`; White `#FFFFFF`.
Suggested mapping: navy primary action; vanilla/white surfaces; cocoa text; champagne accent sparingly; biscuit secondary surface. Validate contrast; semantic error/success colours must remain clear.

## Typography
Proposed editorial serif for display/headings and legible sans-serif for body/UI. Font family and licence TBD. Use a compact type scale, fluid sizing and reliable font loading. Avoid script fonts for essential information.

## Layout
Mobile-first; consistent 4px-based spacing scale; readable max-width; balanced product grids; generous homepage rhythm; denser admin layouts. Follow installed Tailwind breakpoint conventions and test actual viewport widths.

## Photography
Use founder-owned/licensed product photos. Until supplied, use clearly labelled placeholders, not false product representation. Consistent lighting, crop and background; responsive optimised formats; meaningful alt text.

## Components
- Header: logo, Shop, Wholesale, search/account/cart; accessible mobile drawer.
- Buttons: primary/secondary/tertiary/destructive; focus, hover, active, disabled, loading.
- Product card: consistent image ratio, title, accurate price/starting price, valid badges only; no fake reviews/discounts.
- Forms: persistent labels, inline errors, required-field clarity, preserve input after recoverable errors.
- Admin tables: search/filter/sort/pagination, loading/empty/error, destructive confirmation.

## Motion
Subtle purposeful transitions; respect `prefers-reduced-motion`; never delay checkout or block access. Use Framer Motion only when CSS is insufficient.

## Responsive review
Test 320–360, 375–430, tablet portrait/landscape, laptop and large desktop. Review navigation, hero crop, product grid/detail, cart/checkout, B2B forms and admin tables.

## Accessibility
Target WCAG 2.2 AA: keyboard operation, visible focus, labels, semantic headings, contrast, dialog focus management, error suggestions, touch target sizing, screen-reader status announcements and reduced motion.

## Required design outputs
Tokens, component inventory, wireframes for home/category/product/cart-checkout/wholesale/business dashboard/admin, responsive states, interaction/state specs and asset list. Do not build complex pages before agreeing information hierarchy and flows.
