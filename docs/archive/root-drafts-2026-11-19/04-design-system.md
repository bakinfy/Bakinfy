# 04 — Design System

> Status: foundation. Tokens are implemented in `app/globals.css`; component principles are documented but components are not built yet.

## 1. Brand direction

BAKINFY should feel like a premium patisserie with an editorial point of view: generous whitespace, confident typography, warm materials, natural food photography and restrained motion. Use Apple for editorial discipline, Starbucks for menu discovery, Airbnb for clear product cards and discovery, and Stripe for B2B clarity. Do not copy their layouts, assets or copy.

**Brand attributes:** refined, warm, trustworthy, contemporary, precise.

**Avoid:** generic SaaS gradients, glassmorphism, neon accents, clip-art icons, fake luxury cues, excessive animation, crowded cards, and discount-store urgency.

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

White is used for elevated surfaces. Do not introduce new brand colours without review.

### Semantic tokens

| Token | Maps to | Use |
| --- | --- | --- |
| `background` | `ivory` | Page background |
| `foreground` | `navy` | Default text |
| `surface` | white | Cards, panels, elevated content |
| `surface-muted` | `ivory` | Quiet sections, table headers |
| `primary` | `navy` | Primary actions, active states |
| `primary-foreground` | white | Text/icons on primary |
| `accent` | `gold` | Decorative accents, selected highlights |
| `accent-foreground` | `navy` | Text/icons on gold |
| `muted` | `biscuit` | Muted fills |
| `muted-foreground` | `cocoa` | Secondary text |
| `border` | biscuit/white mix | Default borders |

### Contrast rules

- Navy on ivory and white is the default high-contrast pairing.
- Cocoa on ivory is suitable for secondary text.
- Gold works as a background with navy text; gold text is only safe on navy.
- Do **not** use white text on gold, or gold/caramel for small text on ivory/white. These combinations fail WCAG AA for normal text.
- Caramel is limited to large text or decorative use on light surfaces.
- Never rely on colour alone for status, errors or availability. Pair colour with text and an icon.
- Status colours (success, warning, error) are TBD. Define them with contrast testing before building forms.

## 3. Typography

### Families

- **Display:** Cormorant Garamond is the recommended editorial serif. Fallbacks: Iowan Old Style, Palatino Linotype, Book Antiqua, Georgia, serif. Final font selection and loading approval are TBD.
- **Body/UI:** Geist Sans (already installed through `next/font`), with system-ui and Segoe UI fallbacks.
- **Mono:** Geist Mono for order references, codes and technical metadata only.

Do not use display type for long body copy, form labels or dense table data. Do not load additional font families without reviewing performance and licensing.

### Scale

Use the Tailwind type scale with a restrained set:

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

- Display headings: tight tracking (`tracking-[-0.03em]`), balanced wrapping.
- Body: comfortable line height; avoid long lines beyond roughly 65–75 characters.
- Use sentence case for UI. Uppercase only for short labels.
- Minimum body size 16px; form inputs at least 16px on mobile to prevent zoom.

## 4. Spacing and layout

- Base unit: 4px. Prefer the 4/8/12/16/24/32/48/64/96/128 rhythm.
- Section spacing: `py-16` mobile, `py-24` tablet, `py-32` desktop for editorial sections; use tighter spacing for dense B2B/admin screens.
- Grid: 4 columns mobile, 8 tablet, 12 desktop; gutters 16/24/32.
- Content container: `mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12`.
- Prose container: `max-w-2xl` or `max-w-3xl`; do not stretch paragraphs across the full page.
- Avoid fixed heights for text content; let content define height.
- Use CSS grid/flex gap rather than margin chains.

### Breakpoints

Use Tailwind defaults:

| Name | Min width | Intent |
| --- | --- | --- |
| `sm` | 640px | Large phone / small tablet |
| `md` | 768px | Tablet |
| `lg` | 1024px | Laptop / desktop navigation |
| `xl` | 1280px | Wide desktop |
| `2xl` | 1536px | Very wide; use sparingly |

Design mobile-first. Test at 320px, 375px, 768px, 1024px and 1440px.

## 5. Radius, borders and shadows

### Radius

- `rounded-sm` 6px — compact controls, small tags.
- `rounded-md` 8px — inputs, secondary buttons.
- `rounded-lg` 12px — primary buttons, small cards.
- `rounded-xl` 16px — product cards, panels.
- `rounded-2xl` 24px — hero media, large surfaces.
- `rounded-full` — pills and avatars only.

Avoid mixing many radii on one screen. Cards use 16px; buttons use 8–12px; badges are pills.

### Borders

- Default border: 1px `border` token.
- Use borders and whitespace before shadows.
- Do not use thick decorative borders or gradients as primary structure.

### Shadows

- `shadow-soft` — cards, dropdowns, quiet elevation.
- `shadow-lifted` — modals, sticky summaries, important overlays.
- No heavy black shadows. Shadows are navy-tinted and subtle.

## 6. Component principles

### Button

- **Primary:** navy background, white text, 44px minimum height, 8–12px radius. One primary action per area.
- **Secondary:** transparent or surface background, navy border/text.
- **Accent:** gold background with navy text; use sparingly for premium moments. Never white text on gold.
- **Ghost/link:** text action with underline or subtle hover; still needs a visible focus state.
- **Destructive:** TBD until status colours are defined.
- Sizes: small 36px (desktop-dense only), medium 44px, large 52px. Touch targets never below 44px where practical.
- States: default, hover, active, focus-visible, disabled, loading. Loading keeps width, sets `aria-busy`, and prevents duplicate submission.
- Icon-only buttons require an accessible name. Do not use icons without text for unfamiliar actions.
- Never render a link as a button when it navigates; use the correct element.

### Input

- Always use a visible label; placeholder is not a label.
- 44px minimum height, 16px minimum text on mobile.
- Border uses the border token; focus uses a visible 2px ring with offset.
- Helper text and errors are associated with `aria-describedby`.
- Required fields are indicated in text, not colour alone.
- Errors explain what to fix and preserve entered values.
- Use appropriate `type`, `inputMode`, `autoComplete` and spellcheck settings.
- Group related fields with fieldset/legend when appropriate.

### Card

- Product card: image (consistent 4:5 or 1:1 crop), category/eyebrow, name, short descriptor, price, availability and at most two badges.
- Use one clear link target per card; avoid nested interactive elements.
- Hover/focus may change border, shadow or image subtly; never shift layout.
- Card content must remain readable if the image fails.
- Do not hardcode product data in card components; accept typed props.

### Badge

- Pills with short labels: Eggless, B2B, New, Out of stock, Quote required.
- Use semantic colour + text, never colour alone.
- Gold badge: navy text. Biscuit badge: navy text. Navy badge: white text.
- Limit to two badges per card to avoid noise.
- Do not use badges for long sentences.

### Navigation, dialogs and tables

- Navigation must expose the current page and work with keyboard.
- Dialogs: focus trap, restore focus, escape to close, labelled title, no nested dialogs.
- Tables (admin): real table semantics, sortable headers announced, sticky header only when it does not obscure content, mobile fallback TBD.

## 7. Imagery and iconography

- Use natural-light food photography, honest portion representation and consistent crops.
- Do not use competitor images or unlicensed stock. Every image needs a licence record.
- Images use `next/image`; provide meaningful alt text for informative images and empty alt for decorative ones.
- Avoid text baked into images for critical information.
- Icons: simple line style, consistent stroke, 16/20/24px. Pair unfamiliar icons with text. Icon buttons require labels.
- No emoji as primary UI icons.

## 8. Motion and interaction

- Micro-interactions: 150–200ms; larger transitions: 250–400ms; ease-out for entrances.
- Motion must clarify hierarchy or feedback, not decorate idle content.
- Respect `prefers-reduced-motion`; disable non-essential movement and smooth scrolling.
- Do not animate price, stock or checkout state in a way that obscures the change.
- Framer Motion only when justified by a meaningful interaction; do not add it for simple hover states.
- No autoplaying carousels; if a carousel is necessary, provide controls and pause behavior.

## 9. Accessibility baseline

Target WCAG 2.2 AA.

- Semantic landmarks and heading order; one `h1` per page.
- Visible focus for every interactive element; do not remove outlines without replacement.
- Keyboard access to all functionality, including custom controls.
- Target size: at least 24×24 CSS px (AA), preferably 44×44 for touch.
- Text contrast AA; non-text UI contrast 3:1.
- Form labels, instructions, errors and status messages announced appropriately.
- Images: informative alt text; decorative images empty alt.
- No hover-only content.
- Reduced motion support.
- Language set to `en-IN`; update if Hindi is added.
- Test with keyboard, zoom, screen reader and mobile touch before release.

## 10. Voice and content

- Warm, precise and confident; never hyperbolic.
- "Eggless" is a product truth, not an apology or a medical claim.
- Avoid invented awards, reviews, "best in Varanasi" claims and fake scarcity.
- Use INR formatting and `en-IN` conventions once prices exist.
- Error copy: say what happened, why if known, and the next safe action.
- Do not copy competitor wording or product descriptions.

## 11. Implementation notes

- Tokens live in `app/globals.css` via Tailwind v4 `@theme` and `@theme inline`.
- Use semantic utilities (`bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`) over raw hex values.
- Brand utilities such as `bg-navy`, `text-gold`, `bg-ivory` are available for editorial composition; semantic tokens are preferred for components.
- Tailwind is processed through `@tailwindcss/turbopack`; there is no PostCSS or `tailwind.config.*`.
- Do not create a parallel CSS variable system. Extend the existing tokens with review.

## 12. Open design decisions

1. Final display typeface and licensing.
2. Status/success/warning/error colours.
3. Dark mode (not planned; do not add automatically).
4. Product image ratios and photography direction.
5. Icon library or custom icon set.
6. Final logo, wordmark and tagline approval.
7. Hindi typography and bilingual layout.
