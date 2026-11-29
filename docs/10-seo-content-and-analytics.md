# 10 — SEO, Content & Analytics

## 1. Objectives

1. Make BAKINFY discoverable for high-intent eggless bakery and custom-cake searches in Varanasi.
2. Build a clean, indexable product/category structure that scales with the catalogue.
3. Give the B2B wholesale offer a credible, distinct search presence.
4. Give published outlets and approved cities a distinct, truthful local search presence.
5. Avoid thin, duplicated or fabricated content across four hosts.
6. Keep private and transactional routes out of search results.

The four canonical hosts are `www.bakinfy.com` (Corporate), `shop.bakinfy.com` (Commerce), `admin.bakinfy.com` (Admin) and `locations.bakinfy.com` (Locations). Domain verification, final keyword priorities and business details remain TBD. Do not publish invented local information or claims.

## 2. Keyword themes to validate

Hypotheses, not final targets:

- eggless bakery Varanasi
- eggless cake delivery Varanasi
- custom cakes Varanasi
- birthday cake delivery Varanasi
- premium bakery Varanasi
- wholesale bakery supplier Varanasi
- bulk cakes Varanasi (B2B)
- corporate gifting bakery Varanasi (TBD)

Validate with real search data before writing content. Do not stuff keywords, invent locations or create doorway pages for areas not served.

## 3. Host-qualified indexation and URL structure

A route is indexable only on its owning host. The full registry is `docs/02` §1; this section states the indexing policy.

### 3.1 Corporate — `www.bakinfy.com`

- `/`, `/about`, `/our-kitchen`, `/contact`, `/faq` — indexable when content is verified.
- `/policies/shipping-delivery`, `/policies/cancellation-refund`, `/policies/privacy`, `/policies/terms` — canonical policy pages; indexable only after approval.
- `/careers`, `/blog`, `/blog/[slug]` — **not canonical Day-One routes**; no placeholder page, sitemap entry or indexable response until approved.

Corporate must not duplicate product, catalogue, checkout or outlet detail copy to capture keywords. It links to Commerce and Locations using canonical absolute URLs.

### 3.2 Commerce — `shop.bakinfy.com`

- `/shop` — indexable catalogue hub.
- `/categories/[slug]` — indexable for visible categories with unique content.
- `/products/[slug]` — indexable when published and B2C-visible.
- `/custom-cakes` — indexable enquiry page; not a purchasable product page.
- `/wholesale` — **indexable public landing page**, distinct from the protected portal.
- `/search` — generally noindex; result pages are not a landing-page substitute.
- `/wholesale/register`, `/wholesale/application-status`, `/wholesale/catalogue`, `/wholesale/products/*`, `/wholesale/cart`, `/wholesale/checkout` — noindex/private.
- `/business/*`, `/account/*`, `/cart`, `/checkout`, `/order/*`, `/quotes/*` — noindex/private and excluded from sitemap.
- `/quotes/[secureToken]`, `/account/quotes/[quoteId]` and `/business/quotes/[quoteId]` — explicitly noindex, private and excluded from sitemap. Quote pages must not be linked from public navigation or included in Open Graph previews that reveal quote data.

`/menu` is retired; canonical catalogue is `/shop`. B2B protected prices must never appear in public metadata, preview cards or cached HTML.

### 3.3 Locations — `locations.bakinfy.com`

- `/` — indexable when brand intro and featured outlets are approved.
- `/locations` — indexable directory of published outlets only.
- `/locations/[slug]` — indexable for published outlets with verified, unique content.
- `/city/[citySlug]` — indexable only for an approved served city with at least one published outlet and unique, useful content.
- Draft, archived or unknown outlet/city slugs return a safe not-found with `noindex`.

No doorway pages, fabricated locality claims, mass-generated city pages or map/address duplication from Corporate/Commerce. A Locations page must not promise delivery or pickup availability.

### 3.4 Admin — `admin.bakinfy.com`

All Admin-host routes, including `/login`, `/dashboard`, `/quotes/[quoteId]` and `/locations`, are `noindex`, excluded from every sitemap, never linked publicly and served with `frame-ancestors 'none'`. There is no `/admin/*` alias. Admin must never be indexable on a public host.

### 3.5 Canonical rules

- Canonical URLs use the owning production host once DNS is confirmed.
- `bakinfy.com` permanently redirects to `www.bakinfy.com`; it is not a duplicate source.
- Filter/sort query combinations should canonicalise to the clean category or directory page or be noindexed; final rule TBD.
- Slug changes require tested redirects on the owning host.
- Preview/staging hosts are `noindex` and never emit production canonicals.
- Do not expose internal IDs, B2B prices, quote/order tokens, outlet contact details beyond the approved public fields, or personal information in URLs, titles, metadata or structured data.
- Each application emits its own sitemap and robots policy; cross-app sitemaps must not include private routes or duplicate another app's canonical pages.

## 4. Metadata and structured data

Every indexable page: unique title, meta description, canonical URL, Open Graph metadata and meaningful headings. Use metadata APIs/dynamic metadata as supported by the installed Next.js version.

Structured data only when accurate and emitted by the owning application:

- `Organization` on Corporate only, with verified details.
- `Bakery`/`LocalBusiness` on Locations outlet detail pages after verified name, address, phone and hours. If a franchise outlet uses the type, verify that the public record is approved and does not imply ownership incorrectly. Do not emit a single central-kitchen `LocalBusiness` markup on every page.
- `Product` on Commerce product pages only for real published products with accurate price/availability; do not mark up quote-only custom cakes as purchasable products and never include B2B prices.
- `BreadcrumbList` where breadcrumbs exist on the owning host.
- `FAQPage` only for visible, approved Corporate FAQ content.

No fake reviews, ratings, awards or offers. No structured data for routes that are not indexable. Private quote/order/admin routes must not emit any public structured data or Open Graph preview.

## 5. Local SEO

Launch market is Varanasi. Business address, phone, hours, delivery areas and Google Business Profile data are TBD. Never invent them.

- Corporate owns brand-level local content; Locations owns outlet and city-level local content. They must not duplicate the same address/hours copy across hosts.
- Local structured data is added only after every required field is verified in an Admin-published outlet record.
- City pages exist only for approved served cities with at least one published outlet. Do not generate pages from a list of neighbourhood keywords.
- A Locations page may show configured service labels but must not claim delivery/pickup coverage; Commerce checkout resolves serviceability.
- Google Business Profile data, if used, must match the approved published outlet record and cannot be a separate unmanaged source of truth.

## 6. Content themes and governance

- Product and category pages: accurate names, descriptions, variants and verified ingredients/allergens.
- Custom cakes: explain the enquiry/quote process; no guaranteed lead time, price or instant purchase.
- Eggless proposition: product truth, not a medical or allergen-free claim.
- Brand/kitchen story: verified facts only.
- Wholesale: eligibility, application, fixed/tier/negotiated pricing model, MOQ/quote explanation.
- Ordering, delivery, customisation and FAQ content.
- Policy pages: approved delivery, cancellation/refund, privacy and terms content (Corporate canonical).
- Locations: outlet name/type, approved address, hours, services and city introductions only from published Admin records; no claims about delivery coverage or unverified facilities.

Content is admin-managed via structured fields. Claims about freshness, sourcing, ingredients, process or certifications require evidence. Do not copy competitor copy or images.

## 7. Product/content SEO fields

Product: SEO title, meta description, canonical slug, short/long description, image alt, category, variants, verified ingredients/allergens, availability.

Category: SEO title/description, intro copy, image/alt, ordering and visibility.

Content page: slug, title, body/structured blocks, SEO fields, publication status.

Homepage/content sections: heading, copy, media/alt, CTA target, ordering, active window.

Outlet: SEO title, meta description, canonical slug, display name, outlet type, approved address/city, approved hours, public contact, configured services, approved media/alt and publication status.

City page: SEO title/description, approved intro copy, unique slug, canonical outlet links and publication status.

## 8. Analytics

Candidate events:

`view_home`, `view_category`, `view_product`, `search`, `filter_catalogue`, `select_variant`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `select_delivery_slot`, `payment_attempt`, `purchase` (only after verified paid state), `custom_cake_enquiry_submit`, `business_application_submit`, `business_application_approved`, `quote_request_submit`, `quote_response`, `quote_accepted`, `b2b_order_submit`, `repeat_order`, `view_locations_home`, `location_search`, `filter_locations`, `view_outlet`, `view_city_page`, `outlet_directions`.

Never send addresses, phone numbers, names, email, order/quote tokens, sensitive business details or payment data to analytics. Location events may record city slug/outlet slug and interaction type only; no map coordinates, customer location or contact details. `quote_accepted` is emitted only after verified recipient acceptance; opening a private quote page must not create a trackable public event that reveals quote content. Provider, consent mode, retention and dashboards are TBD. Measure Corporate, B2C, B2B and Locations funnels separately, with per-application data streams. Do not stitch identities across hosts without consent and an approved identity decision.

## 9. Release checks

- Each application emits its own sitemap; sitemaps include only that host's published public pages.
- Apex redirects to `www`; no cross-host duplicate canonical pages.
- Robots rules match the route map and host ownership.
- Canonicals name the owning host; no duplicate indexable filter pages.
- `/wholesale` public landing indexable; `/business/*` and protected wholesale routes noindex.
- Published outlets and approved city pages indexable on Locations; draft/archived outlets return not-found with noindex.
- Corporate does not duplicate product, policy or outlet detail pages from Commerce/Locations.
- Admin and all private quote/order/account routes are `noindex` and absent from every sitemap.
- Metadata present; structured data validates; no invented claims.
- Redirects work for changed slugs on the owning host.
- Analytics events fire without PII; consent is configured where required and streams are per application.
- Policies, contact details, outlet facts and business details approved before launch.
