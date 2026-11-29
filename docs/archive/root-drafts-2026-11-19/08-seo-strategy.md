# 08 — SEO Strategy

> Status: planned. Domain, business details and keyword priorities are TBD. Do not publish invented local information or claims.

## 1. Objectives

1. Make BAKINFY discoverable for high-intent eggless bakery and custom cake searches in Varanasi.
2. Build a clean, indexable product/category structure that can scale with the catalogue.
3. Give the B2B wholesale offer a credible, distinct search presence.
4. Avoid thin, duplicated or fabricated content.
5. Keep private and transactional routes out of search results.

## 2. Keyword themes to validate

These are hypotheses, not final keyword targets. Validate with real search data before writing content.

- eggless bakery Varanasi
- eggless cake delivery Varanasi
- custom cakes Varanasi
- birthday cake delivery Varanasi
- premium bakery Varanasi
- wholesale bakery supplier Varanasi
- bulk cakes Varanasi (B2B)
- corporate gifting bakery Varanasi (TBD)

Do not stuff keywords, invent locations, or create doorway pages for every locality without a real service area.

## 3. Information architecture for search

- Homepage: brand + core value proposition + links to categories.
- Category pages: unique intent-led copy, product grid, internal links.
- Product pages: unique name, description, ingredients/allergens where confirmed, price/availability when real, structured data.
- B2B landing page: wholesale value proposition, verification process, catalogue access, quote CTA.
- Content pages: about/craft, FAQs, gifting/occasion guides only when genuinely useful.
- Policy pages: delivery, refunds, privacy, terms.

Avoid duplicate product URLs, empty category pages and indexable filtered combinations that create near-duplicate content.

## 4. Technical SEO requirements

- Use Next.js Metadata API for titles, descriptions, canonical URLs, Open Graph and Twitter cards.
- Define `metadataBase` once the production domain is confirmed.
- Generate `sitemap.ts` for public pages only.
- Generate `robots.ts`; disallow cart, checkout, account, order, B2B-private and admin routes.
- Set `noindex` on private/transactional pages.
- One canonical URL per product/category; use slugs.
- Return correct 404/410 for removed products; use redirects for renamed slugs.
- Ensure server-rendered content is available without client JavaScript.
- Use semantic headings and internal links.
- Optimise images with `next/image`, descriptive filenames and alt text.
- Avoid indexable query-parameter explosions; canonicalise filters appropriately.
- Provide a useful 404 page with navigation.

## 5. Structured data

Add only when the data is real and confirmed:

- `Organization` / `WebSite` — brand, URL, logo, contact.
- `Bakery` or `LocalBusiness` — address, phone, hours, geo, price range. All fields TBD.
- `Product` — name, image, description, brand, offers (price, currency, availability). Do not emit offers without a real price/availability.
- `BreadcrumbList` — category/product hierarchy.
- `FAQPage` — only for genuine FAQ content.
- `Review`/`AggregateRating` — not allowed until real, verifiable reviews exist.

Validate structured data with Google's Rich Results Test before launch.

## 6. Local SEO

- Create/claim Google Business Profile only with confirmed business details.
- Keep name, address, phone and hours consistent across the site and listings.
- Add a location/contact page with a real address and service-area explanation once confirmed.
- Do not invent showroom addresses or service areas.
- Encourage real reviews only through compliant processes; never fabricate them.

## 7. Content strategy

- Write original, specific copy for BAKINFY; never copy competitor text.
- Product copy: what it is, flavour/texture, eggless fact, allergens (when confirmed), storage, serving, customisation.
- Category copy: help users choose; not keyword padding.
- B2B copy: MOQ, tiers, verification, quote process, delivery terms (only when confirmed).
- Avoid unsupported health claims, "best" claims and fake urgency.
- Keep prices out of static copy where they will drift; render from data.
- Plan content updates when the catalogue or policies change.

## 8. Performance and Core Web Vitals

- Target LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75 once field data exists.
- Optimise the LCP image; avoid oversized hero media.
- Limit client JavaScript on catalogue and content pages.
- Use font fallbacks and avoid layout shifts.
- Cache public catalogue/content appropriately.
- Test on mobile networks, not only desktop.

## 9. Measurement

- Google Search Console: verify domain, submit sitemap, monitor indexing and queries.
- Analytics provider TBD; consent approach TBD.
- Track organic landing pages, category/product engagement and B2B enquiries without collecting unnecessary PII.
- Do not report rankings or traffic until a real property is connected.

## 10. Private and excluded routes

Noindex and exclude from sitemap:

- `/cart`, `/checkout`, `/order/*`
- `/account/*`, `/login`
- `/wholesale/cart`, `/wholesale/checkout`, `/wholesale/quotes`, `/wholesale/orders`, `/wholesale/account`
- `/admin/*`
- API routes and internal preview URLs

## 11. Launch checklist

- [ ] Production domain confirmed and `metadataBase` set.
- [ ] Unique titles/descriptions for public pages.
- [ ] Canonicals verified.
- [ ] Sitemap and robots verified.
- [ ] Structured data validated; no fake offers/reviews.
- [ ] 404/redirect behavior tested.
- [ ] Private routes noindexed.
- [ ] Local business details confirmed.
- [ ] Mobile Core Web Vitals measured.
- [ ] Search Console connected.
- [ ] No competitor copy, images or trademarks.

## 12. Open SEO decisions

1. Production domain and canonical host.
2. Final keyword priorities and category taxonomy.
3. Address/service-area publication.
4. Google Business Profile ownership.
5. Hindi/English URL and content strategy.
6. Review collection approach.
7. Analytics/consent provider.
