# 00 — Company Context

> Status: foundation. Confirmed facts are separated from assumptions and TBD decisions.

## What BAKINFY is

BAKINFY is a premium 100% eggless bakery launching in Varanasi, India. It is being built as a direct-to-consumer ecommerce business with a connected wholesale channel.

- **Positioning:** premium, contemporary Indian bakery; eggless by design, not as an afterthought.
- **Launch market:** Varanasi, India.
- **Tagline (provisional):** "The Art of Fine Baking."
- **Primary channels:** B2C online ordering and B2B wholesale ordering.
- **Current stage:** brand-new project; foundation only.

## Business model

### B2C

Customers discover products and categories, customise cakes, add items to a cart, choose a delivery slot and place an order. The experience should feel editorial and premium while remaining fast, clear and mobile-first.

### B2B

Businesses register, complete verification, access a wholesale catalogue with MOQ and tiered pricing, place bulk orders, request quotes and repeat previous orders. The experience should feel closer to a professional procurement tool than a consumer storefront.

### Admin

The eventual admin surface must let authorised staff manage products, categories, variants, prices, images, stock, B2C/B2B visibility, orders, offers and delivery settings without editing frontend code.

## Brand and experience principles

- **Premium without being distant:** refined typography, generous whitespace, strong photography and restrained motion.
- **Eggless confidence:** 100% eggless is a core product truth, communicated clearly and consistently.
- **Local trust, modern execution:** Varanasi roots, contemporary ecommerce standards.
- **Two audiences, one brand:** B2C warmth and B2B clarity must feel related, not like unrelated products.
- **No invented proof:** do not fabricate reviews, awards, certifications, ingredients, sourcing claims or delivery promises.

## Confirmed constraints

- 100% eggless product range.
- Launch location is Varanasi, India.
- B2C and B2B ordering are both in scope.
- Next.js App Router, TypeScript, Tailwind CSS and ESLint are the current frontend foundation.
- Supabase (PostgreSQL/Auth), Razorpay and Cloudinary/Supabase Storage are planned integrations, not implemented yet.
- Admin must eventually be data-driven.

## TBD business decisions

The following are intentionally not assumed. They must be confirmed by the business before implementation:

- Product catalogue, categories, SKUs and variants.
- Prices, taxes (including GST treatment), delivery charges, packaging fees and minimum order values.
- B2B MOQ values, tier thresholds, tier prices, credit terms and quote validity.
- Delivery zones, slot windows, cut-off times, lead times, capacity and same-day rules.
- Order cancellation, refund, replacement and dispute policies.
- Payment methods and payment/refund flow beyond "Razorpay planned".
- FSSAI/licensing, allergen declarations, shelf life, storage and handling claims.
- Business hours, contact channels, address and Google Business Profile details.
- Wholesale verification criteria and required documents.
- Customer account requirements (guest checkout, mandatory phone/email, etc.).
- Languages: English is the working launch language; Hindi support is TBD.
- Analytics, consent, marketing and notification providers.

## Success measures

Metrics and targets are TBD. Candidate measures to define before launch: qualified B2C orders, conversion rate, average order value, repeat rate, B2B verified accounts, quote-to-order conversion, wholesale reorder rate, delivery failures, and support contacts per order. Do not report these as live metrics until instrumentation exists.

## Related documents

- `01-product-requirements.md` — scope and functional requirements.
- `02-website-architecture.md` — pages, routes and navigation.
- `03-user-journeys.md` — end-to-end flows.
- `04-design-system.md` — visual and interaction system.
- `05-technical-architecture.md` — engineering decisions.
- `06-database-planning.md` — conceptual data model.
- `07-api-planning.md` — planned interfaces.
- `08-seo-strategy.md` — discovery and content.
- `09-testing-and-acceptance.md` — quality gates.
