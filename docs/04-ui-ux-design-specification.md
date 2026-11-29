# 04 — UI/UX Design Specification

> Status: foundation design system. Brand tokens exist in `app/globals.css`; page designs and components are not built. UI/UX implementation begins only after founder approval of this baseline, the UDE architecture set (`docs/24`–`docs/28`) and the Phase 03 technical ADRs (`docs/29`–`docs/45`).

## 1. Art direction

Contemporary premium bakery: warm, tactile, appetising and confident; not a generic ecommerce template. Apple-like editorial hierarchy and whitespace, Starbucks-like ordering clarity, Airbnb-like discovery and Stripe-like B2B information design. Do not clone assets, copy, code or trade dress.

**Brand attributes:** refined, warm, trustworthy, contemporary, precise.

**Avoid:** generic SaaS gradients, glassmorphism, neon accents, clip-art icons, fake luxury cues, excessive animation, crowded cards and discount-store urgency.

### 1.1 Application design ownership

The same brand system spans four independent applications. Shared tokens, type scale, spacing, radii, shadows and accessibility rules come from `packages/design-tokens`/`packages/ui` once approved. Each application may use only the patterns assigned to it:

| Application | Design emphasis | Must not inherit |
| --- | --- | --- |
| Corporate | Editorial brand narrative, product-range overview, verified company story, policy clarity, cross-app CTAs | Cart/checkout, account state, Admin tables, outlet detail duplication |
| Commerce | Premium catalogue and B2C checkout; separate business information design for B2B shell | Corporate editorial page duplication, Admin chrome |
| Admin | Dense but calm operations, tables/forms, clear status and audit, usable at 320px | Public promotional hero, consumer navigation, fake urgency |
| Locations | Local discovery, outlet cards/detail, city pages, directions | Product prices, cart/checkout, delivery/pickup promises |

Framer Motion and other motion are only used when they add meaning. Cross-app links use the same visual language but remain ordinary navigations to canonical hosts; no shared client state or cookie is implied by a shared design token.

## 2. Colour system

### Brand palette

| Token | Hex | Primary use |
| --- | --- | --- |
| `navy` | `#182D71` | Primary text, primary buttons, headers, trust |
| `gold` | `#C6A66B` | Accent lines, badges, highlights, decorative detail |
| `ivory` | `#F7F2E8` | Page background, warm surfaces |
| `cocoa` | `#563B32` | Secondary text, editorial warmth |
| `biscuit` | `#D5B99A` | Borders, muted surfaces, dividers |
| `caramel` | `#A66C4C` | Large accent text, hover detail, decorative warmth |
| `white` | `#FFFFFF` | Elevated surfaces |

Do not introduce new brand colours without review.

### Semantic tokens

| Token | Maps to | Use |
| --- | --- | --- |
| `background` | `ivory` | Page background |
| `foreground` | `navy` | Default text |
| `surface` | `white` | Cards, panels, elevated content |
| `surface-muted` | `ivory` | Quiet sections, table headers |
| `primary` | `navy` | Primary actions, active states |
| `primary-foreground` | `white` | Text/icons on primary |
| `accent` | `gold` | Decorative accents, selected highlights |
| `accent-foreground` | `navy` | Text/icons on gold |
| `muted` | `biscuit` | Muted fills |
| `muted-foreground` | `cocoa` | Secondary text |
| `border` | biscuit/white mix | Default borders |

### Contrast rules

- Navy on ivory/white is the default high-contrast pairing.
- Cocoa on ivory is suitable for secondary text.
- Gold works as a background with navy text; gold text is safe only on navy.
- Do **not** use white text on gold, or gold/caramel for small text on ivory/white.
- Caramel is limited to large text or decorative use on light surfaces.
- Never rely on colour alone for status, errors or availability; pair colour with text and an icon.
- Status colours (success, warning, error, destructive) are TBD and must be contrast-tested before forms are built.

## 3. Typography

### Families

- **Display:** Cormorant Garamond is the recommended editorial serif. Fallbacks: Iowan Old Style, Palatino Linotype, Book Antiqua, Georgia, serif. Final font selection and licensing are TBD.
- **Body/UI:** Geist Sans, already available through `next/font`, with system-ui and Segoe UI fallbacks.
- **Mono:** Geist Mono for order references, codes and technical metadata only.

Do not use display type for long body copy, form labels or dense table data. Do not load additional families without performance and licence review.

### Scale

| Role | Typical classes | Notes |
| --- | --- | --- |
| Display XL | `text-6xl sm:text-7xl lg:text-8xl` | Homepage/editorial hero only |
| Display L | `text-5xl sm:text-6xl` | Page titles |
| Heading 1 | `text-4xl sm:text-5xl` | Major section titles |
| Heading 2 | `text-3xl sm:text-4xl` | Section titles |
| Heading 3 | `text-2xl sm:text-3xl` | Cards/feature blocks |
| Body L | `text-lg leading-7` | Introductions |
| Body | `text-base leading-7` | Default copy |
| Body S | `text-sm leading-6` | Metadata, helpers |
| Label | `text-xs font-semibold uppercase tracking-[0.2em]` | Eyebrows, sparse use |

Display headings use tight tracking (`tracking-[-0.03em]`) and balanced wrapping. Body copy should stay around 65–75 characters per line. Use sentence case for UI; uppercase only for short labels. Minimum body size is 16px; form inputs are at least 16px on mobile to prevent zoom.

## 4. Spacing and layout

- Base unit: 4px. Prefer 4/8/12/16/24/32/48/64/96/128 rhythm.
- Section spacing: `py-16` mobile, `py-24` tablet, `py-32` desktop for editorial sections; tighter for dense B2B/admin screens.
- Grid: 4 columns mobile, 8 tablet, 12 desktop; gutters 16/24/32.
- Content container: `mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12`.
- Prose container: `max-w-2xl` or `max-w-3xl`; do not stretch paragraphs across the full page.
- Avoid fixed heights for text; use grid/flex gaps rather than margin chains.

### Breakpoints

| Name | Min width | Intent |
| --- | --- | --- |
| `sm` | 640px | Large phone / small tablet |
| `md` | 768px | Tablet |
| `lg` | 1024px | Laptop / desktop navigation |
| `xl` | 1280px | Wide desktop |
| `2xl` | 1536px | Very wide; use sparingly |

Design mobile-first. Test at 320px, 375px, 768px, 1024px and 1440px.

## 5. Radius, borders and shadows

- Radius: `rounded-sm` 6px compact controls/tags; `rounded-md` 8px inputs/secondary buttons; `rounded-lg` 12px primary buttons/small cards; `rounded-xl` 16px product cards/panels; `rounded-2xl` 24px hero media/large surfaces; `rounded-full` pills/avatars only.
- Cards use 16px; buttons use 8–12px. Avoid mixing many radii on one screen.
- Default border: 1px `border` token. Prefer borders and whitespace over shadows.
- `shadow-soft` for cards/dropdowns/quiet elevation; `shadow-lifted` for modals/sticky summaries. Shadows are navy-tinted and subtle; no heavy black shadows.

## 6. Components

### Header and navigation

- B2C: logo; Shop; category access; Custom Cakes; Wholesale; About; Search; Account (if enabled); Cart with item count.
- B2B: business context; Wholesale catalogue; Quotes; Orders; Profile; Support.
- Accessible mobile drawer with focus management, escape/close, current-page indication and no hover-only access.
- Admin uses a separate shell/navigation, not the storefront header/footer.

### Button

- **Primary:** navy background, white text, 44px minimum height, 8–12px radius. One primary action per area.
- **Secondary:** transparent/surface background, navy border/text.
- **Accent:** gold background with navy text, used sparingly. Never white text on gold.
- **Ghost/link:** visible focus state; do not remove outlines.
- **Destructive:** TBD until status colours are defined.
- Sizes: 36px desktop-dense only, 44px medium, 52px large. Touch targets should be at least 44px where practical.
- States: default, hover, active, focus-visible, disabled, loading. Loading keeps width, sets `aria-busy` and prevents duplicate submission.
- Icon-only buttons require an accessible name. Use a link for navigation, a button for actions.

### Input and forms

- Visible label; placeholder is not a label.
- 44px minimum height; 16px minimum text on mobile.
- Focus uses a visible 2px ring with offset.
- Helper text and errors are associated with `aria-describedby`.
- Required fields are indicated in text, not colour alone.
- Errors explain what to fix and preserve entered values.
- Use appropriate `type`, `inputMode`, `autoComplete` and spellcheck settings.
- Group related fields with `fieldset`/`legend` where appropriate.
- Checkout must not lose contact/fulfilment input when a price, payment or slot error is recoverable.

### Product card

- Image with consistent 4:5 or 1:1 crop; eyebrow/category; name; short descriptor; accurate price/starting price; availability; at most two badges.
- One clear link target per card; avoid nested interactive elements.
- Hover/focus may change border/shadow/image subtly; never shift layout.
- Content remains readable if the image fails.
- No hardcoded product data; accept typed props.

### Badge

Pills with short labels: Eggless, B2B, New, Out of stock, Quote required. Use text plus colour. Gold badge uses navy text; biscuit badge uses navy text; navy badge uses white text. Limit to two badges per card.

### Delivery date/time picker — P0

- Shows only admin-configured valid dates and slots.
- Clearly displays date, window, fee if configured and any cutoff/notice rule.
- Disabled/unavailable slots are explained, not silently hidden or substituted.
- Revalidates the selected slot before payment and order creation.
- Has an accessible non-drag interaction, keyboard support and a text summary.
- Advanced capacity-aware allocation is P1; do not imply live capacity if none is configured.

### Custom-cake enquiry

- Explicitly says “Enquiry” and “We will confirm price and lead time in a quote”.
- Fields: event date, size, flavour, design notes, optional reference image (if enabled).
- No add-to-cart, instant price, deposit or guaranteed date.
- Success state explains response expectations and quote status.

### Admin tables and forms

- Search/filter/sort/pagination with allow-listed fields.
- Loading, empty and error states; row selection must not hide critical actions.
- Destructive/financial actions require confirmation and an audit reason.
- Product publish, price change, business approval and quote conversion are sensitive actions.
- Payment and fulfilment status are separate columns/filters.
- Mobile fallback for dense tables remains TBD; do not create unreadable squeezed tables.

### Dialogs and status

- Focus trap, restore focus, escape to close, labelled title, no nested dialogs.
- Status uses text + icon/colour; never colour alone.
- Toast/announcement must not be the only place a critical error appears.

## 7. Page and state coverage

- Homepage: announcement strip (optional), hero, confirmed categories, featured sections, featured products, eggless proposition, custom-cake enquiry, B2B section, brand/kitchen story, footer.
- Shop/category: breadcrumbs, intro, filters/sort, grid, pagination, empty/error.
- Product: gallery, name, eggless indicator, description, variants, price, quantity, add-to-cart, verified ingredients/allergens, availability, related products.
- Search: input, result count, filters, empty/no-result state.
- Cart: line items, variant, quantity, price summary, availability warnings.
- Checkout: contact → fulfilment → date/time slot → review → payment, with server recalculation.
- Confirmation/order detail: reference, items, delivery details, separate payment/fulfilment status, support path.
- Wholesale landing/application/status/catalogue/cart/checkout.
- Business dashboard: orders, quotes, profile.
- Admin: dashboard, products, categories, orders, businesses, quotes, customers, content, delivery, settings, audit log.
- Policy/FAQ/about/contact/our-kitchen: editorial content with verified claims only.

## 8. Imagery and iconography

- Natural-light food photography, honest portion representation and consistent crops.
- Use founder-owned or licensed images; no competitor assets. Record licences.
- Use `next/image`; meaningful alt text for informative images, empty alt for decorative images.
- Avoid text baked into images for critical information.
- Icons: simple line style, consistent stroke, 16/20/24px; pair unfamiliar icons with text.
- No emoji as primary UI icons.

## 9. Motion and interaction

- Micro-interactions 150–200ms; larger transitions 250–400ms; ease-out for entrances.
- Motion clarifies hierarchy or feedback, not idle decoration.
- Respect `prefers-reduced-motion`; disable non-essential movement and smooth scrolling.
- Do not animate price, availability or checkout state in a way that obscures the change.
- Framer Motion only when a meaningful interaction justifies it; CSS for simple states.
- No autoplaying carousels; if a carousel is necessary, provide controls and pause behaviour.

## 10. Accessibility

Target WCAG 2.2 AA.

- Semantic landmarks and heading order; one `h1` per page.
- Visible focus for every interactive element.
- Keyboard access to all functionality, including custom controls, date/time selection and dialogs.
- Target size: at least 24×24 CSS px (AA), preferably 44×44 for touch.
- Text contrast AA; non-text UI contrast 3:1.
- Form labels, instructions, errors and status messages announced appropriately.
- Informative alt text; decorative images empty alt.
- No hover-only content.
- Reduced motion support.
- `lang="en-IN"`; update if Hindi is added.
- Test with keyboard, zoom, screen reader and mobile touch before release.

## 11. Voice and content

Warm, precise and confident; never hyperbolic. “Eggless” is a product truth, not an apology or medical claim. Avoid invented awards, reviews, “best in Varanasi” claims and fake scarcity. Use INR/`en-IN` formatting once prices exist. Error copy says what happened, why if known, and the next safe action. Do not copy competitor wording or product descriptions.

## 12. Implementation notes

- Tokens live in `app/globals.css` via Tailwind v4 `@theme` / `@theme inline`.
- Use semantic utilities (`bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`) over raw hex values.
- Brand utilities (`bg-navy`, `text-gold`, `bg-ivory`) are available for editorial composition; semantic tokens are preferred for components.
- Tailwind is processed through `@tailwindcss/turbopack`; there is no PostCSS step or `tailwind.config.*`.
- Do not create a parallel CSS-variable system. Extend existing tokens with review.
- Use `font-display` for editorial headings/quotes and `font-sans` for UI/body; keep fallbacks.
- Do not build complex pages before the information hierarchy and journeys are approved.

## 13. Required design outputs before implementation

1. Token/component inventory aligned to this document.
2. Wireframes for home, shop/category, product, search, custom-cake enquiry, cart, checkout, confirmation, wholesale landing/application/catalogue/cart/checkout, business dashboard, and all P0 admin modules.
3. Desktop, tablet and mobile layouts with loading/empty/error/disabled states.
4. Interaction specs for filters, gallery, variant selection, quantity/MOQ, date/time slot selection, forms, dialogs and admin tables.
5. Accessibility annotations and focus order.
6. Asset list and photography direction.
7. Content/claim approval list.

## 14. Open design decisions

Final display typeface and licence; status colours; dark mode (not planned); image ratios/photography; icon set; final logo/wordmark/tagline; Hindi/bilingual typography; admin mobile-table pattern; and the final role/permission UI. These do not block the documentation baseline but must be resolved before the relevant production UI.
