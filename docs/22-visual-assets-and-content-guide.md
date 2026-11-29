# 22 — Visual Assets and Content Guide

> Status: Phase 02 specification. No asset in this document is final. Logo, wordmark, tagline, photography, icon library and brand collateral remain **pending founder approval**. Nothing here authorises production use of an unlicensed or unverified asset.

## 1. Purpose and scope

This guide defines:

- the asset register and approval status;
- logo and wordmark rules;
- photography direction for Corporate, Commerce (B2C/B2B) and Locations editorial, product and outlet surfaces;
- crop ratios, formats, optimisation and storage expectations;
- iconography and decorative texture;
- alt text and media metadata;
- content hierarchy per page family;
- approved, provisional and prohibited claims;
- placeholder policy and publishing gates.

Commercial values — prices, MOQ, tiers, delivery fees, areas, cutoffs, lead times, certifications — are **not** defined here. They remain TBD in `docs/13` and must come from configuration after approval.

## 2. Asset status register

| Asset | Status | Owner | Blocker for launch | Notes |
| --- | --- | --- | --- | --- |
| Wordmark "BAKINFY" | **Provisional** | Founder | Yes | Typographic treatment only; no final logo supplied |
| Logo mark / monogram | **Pending** | Founder | No, if wordmark approved | Do not invent a mark |
| Tagline "The Art of Fine Baking." | **Provisional** | Founder | No | Must carry a provisional marker until approved |
| Primary palette | Approved | Founder | No | `docs/16` §3 |
| Display typeface | **Pending licence/selection** | Founder | Yes for visual sign-off | Cormorant Garamond is a recommendation only |
| UI typeface | Installed (Geist Sans) | Project | No | Subject to final brand approval |
| Product photography | **Pending** | Founder | Yes | No stock substitutes |
| Hero photography | **Pending** | Founder | Yes | Art direction below |
| Category photography | **Pending** | Founder | Yes | May reuse approved product/editorial frames |
| Kitchen/process photography | **Pending** | Founder | No | Only if truthful and approved |
| B2B photography | **Pending** | Founder | Yes for B2B launch | Product/pack context, no fake warehouse |
| Icon set | **Pending licence** | Design | No | One family only |
| Favicon / app icons | **Pending** | Founder | No | Derived from approved mark |
| Social/OG image template | **Pending** | Design | No | 1200×630 |
| Paper texture | Optional | Design | No | Must not affect contrast or performance |
| Payment provider marks | **Pending provider** | Founder | Yes at payment phase | Use only official assets per provider rules |
| Certifications / licences | **TBD** | Founder | Legal review | Never invent a certificate, number or badge |

An asset is usable only when its row says approved and the file is in the media library with a recorded licence.

## 3. Logo and wordmark

### 3.1 Provisional wordmark

- Set "BAKINFY" in the approved display or a dedicated wordmark; tracking and weight are fixed once approved.
- The wordmark is text in the header where possible, so it remains selectable, localisable and accessible. If rendered as SVG, provide an accessible name and a text fallback.
- Do not add a tagline into the header lockup until approved.

### 3.2 Clear space and minimum size

| Context | Minimum width | Clear space |
| --- | --- | --- |
| Header desktop | 120px | 0.5× cap height on all sides |
| Header mobile | 96px | 0.5× cap height |
| Footer | 120px | 0.5× cap height |
| Auth card | 140px | 0.5× cap height |
| Favicon | 32px | Not applicable; use approved mark |

### 3.3 Colour

- Navy wordmark on ivory or white.
- White wordmark on navy.
- Gold may appear as a single hairline or accent, never as the wordmark colour on ivory and never behind white text.
- Do not recolour the wordmark to caramel, biscuit or a status colour.
- Do not place the wordmark on busy photography without a scrim that meets contrast.

### 3.4 Prohibited treatments

1. Stretching, condensing or rotating.
2. Outlining, embossing, drop shadows or gradients.
3. Adding "est. 2026", "Varanasi", a crown, a cake icon or a slogan unless separately approved.
4. Rebuilding the wordmark in a different typeface.
5. Using a competitor's mark, trade dress or packaging as reference.

## 4. Art direction — "The Ivory Table" (provisional)

### 4.1 Principles

1. **Paper, not gloss.** Ivory grounds, natural light, soft shadows, quiet negative space.
2. **Photography carries the colour.** The interface stays navy/cocoa/ivory; the bake supplies warmth.
3. **Real, not styled as stock.** Every product image must be the actual product. No generic cake, no competitor packaging, no AI-generated bake presented as BAKINFY's.
4. **Restraint.** One hero image, one accent, one message per band. No collage clutter.
5. **Texture is tactile, not theatrical.** Crumb, glaze, linen, ceramic, marble and wood are preferred props; no glitter, smoke or fake steam.
6. **People are optional.** If present, they need a release, a truthful context and no implied endorsement.

### 4.2 Lighting and colour

- Soft daylight, side or back, warm but not orange.
- No heavy colour grading that changes the product's real colour.
- Backgrounds: ivory, oatmeal linen, pale marble, warm wood, ceramic white.
- Avoid saturated backdrops that compete with the bake.
- Ensure the product remains distinguishable in greyscale.

### 4.3 Composition

- Hero: room for text; subject off-centre; no critical detail in the area covered by the mobile crop.
- Product: 4:5, centred or slight three-quarter, consistent scale across a category.
- Category: 3:2, environmental but legible at 2-up mobile size.
- Editorial: 3:2 or 4:5, negative space for a heading if text overlays (prefer text outside the image).
- B2B: pack/box context, quantity cues only if true; no fake warehouse or fleet.

### 4.4 Shot list (to be commissioned)

| Shot | Ratio | Required | Notes |
| --- | --- | --- | --- |
| Hero — signature bake | 16:9 desktop / 4:5 mobile | Yes | Art-directed pair; same subject, different crop |
| Category — cakes | 3:2 | Yes | No invented category names |
| Category — breads | 3:2 | If category exists | Do not create a category for the shot |
| Category — cookies | 3:2 | If category exists | |
| Product — each SKU | 4:5 | Yes per listed product | One primary, up to 5 supporting |
| Product detail — texture | 4:5 | Optional | Crumb/icing close-up, truthful |
| Custom cake — process | 3:2 | Optional | If the process is real and approved |
| Kitchen — one central kitchen | 3:2 | Optional | Only if it is BAKINFY's actual kitchen |
| B2B — pack/box | 4:5 / 3:2 | Yes for B2B launch | Show real packaging if it exists; otherwise omit |
| Editorial — ingredients | 3:2 | Optional | Only approved/real ingredients |
| OG/social | 1200×630 | Yes | Product + wordmark, no text-heavy claim |

This is a commissioning list, not a product list. It does not authorise creating a product, category or claim that the founder has not approved.

## 5. Page-level asset direction

| Page | Primary asset | Secondary | Forbidden |
| --- | --- | --- | --- |
| Corporate home | Hero signature bake | Category tiles, featured editorial content | Stock celebration collage, fake reviews, price claims |
| Catalogue / shop | Product cards | Category banner if approved | Lifestyle image that hides the product |
| Product | 1 primary + ≤5 supporting | Texture/detail | Image that implies an ingredient not used |
| Our kitchen | Real kitchen/process | Ingredient detail | Stock kitchen, fake baker, fake certification |
| Custom cakes | Approved cake examples | Process/consultation | A cake presented as a guaranteed design |
| Wholesale | Real product/pack | Range context | Fake warehouse, fake client logos |
| About | Founder/kitchen if approved | Texture | Invented heritage or awards |
| Policies | None required | Small decorative rule | Legal imagery implying approval |
| Checkout | No marketing imagery | Payment marks (official) | Distracting photography |
| Locations home | Approved brand/local editorial image | Featured outlet image if approved | Stock city skyline implying coverage |
| Location directory | Branded finder UI | Optional static map | Fake map pins, unpaid geography |
| Outlet detail | Approved outlet exterior/interior | Directions/static map fallback | Stock storefront, unverified facility image |
| City page | Approved local editorial copy | Published outlet cards | Keyword-based local imagery or fake area claims |
| Admin | Thumbnails only | Empty-state illustration | Decorative hero imagery |

## 6. Placeholders

1. **No stock photography** may stand in for a BAKINFY product, kitchen, team or packaging.
2. **No AI-generated product image** may be presented as the actual product. If AI is used for moodboards or internal concepts, it is labelled and never published as catalogue media.
3. A missing required image uses a branded placeholder tile with the product/category name and a visible "Photography pending" label in admin previews. On the public storefront, a missing primary image is a launch blocker for that product, not a reason to fake it.
4. Placeholder copy in design artefacts is prefixed `[Placeholder]` and cannot be published. Production must not contain lorem ipsum, bracketed placeholders or "coming soon" unless the page is explicitly a holding page with an approved message.
5. An unpublished policy is shown as "This policy is being finalised" with a contact route and `noindex`; it never displays invented legal text.
6. An outlet without approved photography uses a neutral branded tile with the outlet name; it never uses a stock storefront, another outlet's photo or a map screenshot as a substitute. Missing hours, services or contact data are labelled not published rather than invented.

## 7. Iconography

- One family, open licence, SVG, 24×24 grid, 1.5–2px stroke, rounded joins consistent with the design.
- Icons are supporting, not decorative clutter; no icon without a label unless the meaning is universally understood and an accessible name exists.
- Status icons: check, clock, alert, info, x. They always accompany text.
- The eggless indicator uses a consistent mark plus "100% eggless"; it is never icon-only.
- No emoji as UI icons. No flags, religious symbols, certificates or awards as decoration.
- Icons inherit `currentColor`; do not hardcode gold for meaning.
- Admin row actions may use icons with tooltips/labels; tooltips are not the only label.

## 8. Image formats and optimisation

| Concern | Requirement |
| --- | --- |
| Formats | AVIF primary, WebP fallback, JPEG final fallback where needed |
| Colour | sRGB; strip EXIF/GPS on upload |
| Max source | 4000px on the long edge; do not upscale smaller originals |
| Hero output | ≤2400px wide desktop, 1200px mobile art direction |
| Product output | ≤1600px long edge; thumbnails 400/800 |
| Quality | 60–75 AVIF/WebP; inspect for banding on ivory grounds |
| LCP | Only the hero LCP image is preloaded; no preload for below-fold media |
| Dimensions | Always declare width/height or aspect-ratio |
| `sizes` | Match the rendered grid at each breakpoint; no oversized mobile downloads |
| Lazy loading | Below-fold only; never the LCP image |
| Placeholder | Solid/blurred brand tone; no layout shift |
| CDN | Signed URLs for private media; public media cacheable with immutable names |
| Storage | Provider TBD (`docs/13`); no hardcoded bucket URLs in components |
| Uploads | Validate MIME, extension, size and image decode server-side; never trust the client |
| Rights | Licence, source, expiry and consent recorded per asset |

### 8.1 File naming

`{type}-{subject}-{variant}-{ratio}.{ext}` in kebab case, for example `product-[slug]-primary-4x5.avif`. No spaces, dates in filenames, "final-final" or personal names unless the person has consented.

### 8.2 Alt text

| Image | Alt behaviour |
| --- | --- |
| Product primary | Describe the product and visible variant; do not repeat the price |
| Product detail | Describe what the detail shows (texture, finish) only if useful |
| Category | Describe the category and its visual context |
| Hero | Describe the scene and subject; do not repeat the headline |
| Decorative rule/texture | `alt=""` |
| Logo in a link | Accessible name on the link; image alt empty if the name is already present |
| Payment mark | Name the provider only if it is a link/meaningful; otherwise decorative with text nearby |
| Reference upload (customer) | No alt required from the customer; preview has a filename/status label |

Alt text is limited to what a sighted user needs to understand in context. It is not SEO keyword stuffing. Admin publishing requires alt text for informative images (CMP-98, CMP-101).

## 9. Content principles

### 9.1 Voice

1. Warm, precise, quietly confident. `en-IN` spelling and idiom.
2. Sentence case for headings, buttons and labels. Uppercase only for short eyebrow labels.
3. No exclamation marks. No "treat yourself", "indulge", "heavenly", "sinful", "drool-worthy".
4. Exact numbers: currency, dates, quantities and references are never rounded for tone.
5. Errors state what happened, what is known and the next safe action.
6. "Eggless" is a fact, stated once per context, not a slogan and not an allergen guarantee.
7. No fake urgency, scarcity, testimonials, ratings or social proof.
8. No competitor names, copy, imagery or trade dress.

### 9.2 Formatting

| Item | Format | Example |
| --- | --- | --- |
| Currency | `₹` + Indian grouping, no unnecessary decimals | `₹1,250` (format example only) |
| Date | `19 November 2026` in prose; `19 Nov 2026` in dense admin | Never `11/19/26` |
| Time | 12-hour with `am/pm`, timezone stated where needed | `10:00 am – 12:00 pm` |
| Phone | `+91` format, only when approved | Do not invent |
| Reference | Mono, selectable, copyable, exact | `BK-…` format TBD |
| Quantity | Numeral + unit from configuration | `{n} units`, `{n} boxes` |
| Status | Exact domain label, not a synonym | `Under review`, not "Processing" |

Date/time in admin uses Asia/Kolkata and states the timezone where a change affects customers.

### 9.3 Reading level and length

- Aim for clear, plain English; short sentences; one idea per paragraph.
- Headings: 2–8 words. Hero heading: approved copy only, tested at 320px.
- Body paragraphs: 1–3 sentences on mobile, max ~70 words.
- Button labels: verb + object ("Add to cart", "Request a quote", "Update fulfilment status"), max ~4 words.
- Link text descriptive out of context; no "click here", "learn more" alone.
- Error messages: what happened + what to do; no blame, no codes alone.

## 10. Content hierarchy by page family

| Page family | First | Second | Third | Primary action | Must not appear |
| --- | --- | --- | --- | --- | --- |
| Home | Brand promise + hero | Categories/featured | Eggless fact, custom cake, wholesale | Shop / Order | Fake reviews, countdowns, unapproved claims |
| Category | Category name + intro | Products, filters | Help/quote path | View product | Invented product counts |
| Product | Name, price, availability | Options, quantity, add | Details, allergens, delivery note | Add to cart | Fake stock, "best seller" without data |
| Cart | Lines and issues | Subtotal/delivery/total | Checkout | Checkout | ₹0 total, hidden fees |
| Checkout | Contact/method | Date/slot | Review/pay | Pay securely | Account requirement, invented fees |
| Confirmation | Status + reference | Order document | Support | Continue/print | Celebration before verified payment |
| Custom cake | What we make | Process/steps | Enquiry form | Submit enquiry | Instant price, deposit, guaranteed design |
| Quote | Status + validity | Lines/terms/total | Accept/decline | Accept | Countdown, payment implication |
| Wholesale | Value + audience | Range/how it works | Apply/quote | Apply | Consumer offers, fake logos |
| B2B catalogue | Business context | Products + B2B price/MOQ | Quote path | Add/request | B2C price fallback, unapproved tier |
| Locations home | Local welcome | Featured outlets/cities | Finder entry | Find a location | Delivery/pickup promises |
| Location directory | Search intent | Result count/cards | Filters/map | Open outlet | Unpublished outlets, fake pins |
| Outlet detail | Outlet name/type | Address/hours/services | Directions/contact | Get directions | Invented hours, facilities, coverage |
| City page | Approved city intro | Published outlets | Finder/shop links | Open outlet | Doorway copy, area claims |
| Admin list | Page title + scope | Filters/count | Table | Create/primary action | Marketing copy |
| Admin editor | Record identity/status | Required fields | History/checklist | Save/publish | Publish without checklist |

## 11. Claims register

### 11.1 Approved for use (subject to being true at publication)

| Claim | Conditions |
| --- | --- |
| "100% eggless bakery" | Product truth; never framed as allergen-free or medical |
| "Launching in Varanasi" | Only while accurate |
| "One central kitchen" | Only if operationally true |
| "B2C online ordering" | Only once the feature is live |
| "B2B wholesale ordering with registration and verification" | Only once live; do not imply instant approval |
| "Custom cakes by enquiry" | Only while the process is enquiry/quote |
| "Find a BAKINFY location" | Only on Locations with published outlet records; never implies delivery coverage |

### 11.2 Provisional

| Claim | Status | Rule |
| --- | --- | --- |
| "The Art of Fine Baking." | Provisional tagline | Use only with a visible provisional marker in design; not production until approved |
| "The Ivory Table" | Internal art-direction name | Not customer copy |
| Display typeface | Pending licence | Do not publish font files or specimens |

### 11.3 Prohibited until explicitly approved

| Category | Examples |
| --- | --- |
| Allergen/health | "allergen-free", "nut-free", "dairy-free", "vegan", "healthy", "safe for allergies", "preservative-free" |
| Certification | FSSAI badge/number, organic, ISO, "lab-tested", awards |
| Freshness/timing | "baked fresh daily", "same-day", "delivered in 2 hours", "order by 4 pm" |
| Delivery | Areas, fees, free delivery, slot guarantees, lead times |
| Price/promotion | Prices, discounts, MOQ, tier percentages, "best price", "lowest in Varanasi" |
| Quality | "premium ingredients", "imported chocolate", "best in Varanasi", "award-winning" |
| Locations | Unverified outlet hours, services, accessibility, city coverage, franchise status, "open now", delivery/pickup availability |
| Social proof | Testimonials, ratings, customer counts, logos, "trusted by" |
| Security | "100% secure", unverified payment badges |
| Sustainability | "eco-friendly", "plastic-free", "carbon-neutral" |
| Origin/story | Founder biography, heritage, "since 2026", family recipes |

Unknown claims are not softened into vague filler. Omit the section.

## 12. Required copy inventory

Before a page can publish, approved copy must exist for:

- page title and meta description;
- h1 and intro (where used);
- primary and secondary CTA labels;
- every empty, loading, error, unavailable and permission state;
- every form label, hint and error message;
- consent and policy links;
- price/status/date qualifiers;
- footer, contact and support copy;
- alt text for every informative image.

Missing copy is an admin publish blocker (CMP-98), not an invitation to invent it.

## 13. SEO and social metadata

- Title: unique, ≤60 characters where practical, page purpose first.
- Description: unique, ≤155 characters, factual, no invented offer.
- Canonical for catalogue filters per `docs/10`.
- OG image 1200×630, approved asset, text-legible at small size, no critical text in the safe area.
- OG alt describes the image.
- Canonical URLs name the owning host: Corporate, Commerce or Locations; private and Admin routes are `noindex` and excluded from sitemaps.
- Outlet OG images must be approved outlet photography or a neutral branded tile, never a stock storefront or map screenshot.
- Policy and private routes: `noindex` where specified.
- Do not generate keyword-stuffed alt text or hidden copy.

## 14. Rights, consent and governance

1. Every photograph has a recorded owner, licence, shoot date and usage scope.
2. People require a release covering digital marketing and duration; minors require guardian consent.
3. Customer-supplied reference images are used only to fulfil the enquiry and are not published.
4. Supplier assets require written permission; no scraped competitor images.
5. Fonts require a web licence covering the expected traffic.
6. Icons require an open licence compatible with commercial use; attribution if required.
7. Assets are versioned; replacing a published hero preserves the previous version for rollback.
8. Alt text and captions are reviewed with the asset, not added later by guesswork.
9. A take-down request is routed to the founder and actioned across CDN and storage.
10. No asset is published with GPS/EXIF, a personal filename or an unlicensed watermark.

## 15. Publishing gate

A page or product may not publish unless:

- [ ] Required assets exist, are approved and licensed.
- [ ] Alt text is present for informative images.
- [ ] Copy is approved; no `[Placeholder]`, lorem ipsum or "TBD" in public output.
- [ ] Claims pass §11.
- [ ] Prices/MOQ/delivery values, if shown, come from approved configuration.
- [ ] Logo/tagline usage matches approval status.
- [ ] Image weights and `sizes` are verified.
- [ ] The page passes `docs/20` and `docs/21` checks.
- [ ] A policy page is either approved or visibly "being finalised" with `noindex`.
- [ ] For an outlet, every displayed field is Admin-published and verified; hours, services, contact and accessibility are not inferred.

## 16. Open decisions

| Decision | Effect |
| --- | --- |
| Final wordmark/logo | Header, favicon, OG, packaging |
| Tagline approval | Whether it appears in production |
| Display font licence | Visual identity and performance |
| Photography commission | Launch readiness for home, product and B2B |
| Icon library licence | Component consistency |
| Certification display | Legal review; no badge until verified |
| Payment provider marks | Only after provider selection |
| Outlet photography and city copy | Locations publish readiness; no placeholder outlet goes live |
| Map/directions provider and consent | Locations detail behaviour and privacy |
| Storage provider | Media URLs, signed access, deletion |
| Social channels | Footer links and OG profiles |
| Hindi content | Typography and bilingual governance |

## 17. Related documents

- [10 — SEO, content and analytics](10-seo-content-and-analytics.md)
- [13 — Open decisions and assumptions](13-open-decisions-and-assumptions.md)
- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
