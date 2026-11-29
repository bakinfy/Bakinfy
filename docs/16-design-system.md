# 16 — Design System

> Status: Phase 02 specification within the approved UI/UX baseline (`docs/15`–`docs/23`, approved 2026-11-19), extended by the founder-approved UDE amendment. No token, component or style in this document is implemented beyond the existing foundation in `app/globals.css`. Individually provisional elements (e.g. the display typeface) remain pending until separately approved.
>
> This document extends `docs/04-ui-ux-design-specification.md`. Where it refines a rule, the refinement is recorded in §16 and must be approved rather than assumed.

## 1. System principles

1. **One source of truth per decision.** Colour, type, spacing, radius and elevation are tokens. Components consume tokens, never raw hex or arbitrary pixel values.
2. **Borders before shadows.** Elevation is earned by interaction (menus, dialogs, drawers), not applied to every card.
3. **One language, context densities.** Corporate and Locations are editorial/utility; Commerce B2C is editorial-commercial; B2B is commercial-precise; Admin is compact. All use the same colour, type and control vocabulary.
4. **States are designed, not derived.** Default, hover, focus, active, selected, disabled, loading, error, success and read-only are specified per component.
5. **Accessible by construction.** Contrast, target size, focus visibility and semantic structure are part of the component definition, not a later audit.
6. **No new brand colours.** Functional tints (status, overlay, focus) are derived from the approved palette and labelled as functional tokens.

## 2. Token architecture

```txt
Brand palette (approved hex)
        ↓
Functional palette (status, focus, overlay, strong border)
        ↓
Semantic tokens (background, surface, text, action, border)
        ↓
Component tokens (button-primary-bg, input-border, table-header-bg)
        ↓
Utilities / component CSS
```

The approved token source will live in `@bakinfy/design-tokens` and be consumed by all four applications; application CSS must not fork token values. The target package boundary is proposed in `docs/26`.

Rules:

- Brand tokens are raw palette values: `navy`, `gold`, `ivory`, `cocoa`, `biscuit`, `caramel`, `white`.
- Semantic tokens describe intent: `background`, `foreground`, `surface`, `primary`, `accent`, `muted`, `border`, plus the additions in §3.4.
- Component tokens exist only where a component needs a decision that semantic tokens do not express (for example `input-border-strong`).
- Existing `app/globals.css` tokens remain authoritative for values already defined. New tokens are proposals for the implementation phase.
- No parallel CSS-variable system, no second theme file, no `tailwind.config.*`.

## 3. Colour

### 3.1 Brand palette (approved)

| Token | Hex | Role | Allowed uses | Prohibited uses |
| --- | --- | --- | --- | --- |
| `navy` | `#182D71` | Ink, structure, primary action | Headings, body text, primary buttons, links, sidebar, table headers | Large decorative fields where text must sit on top without contrast check |
| `gold` | `#C6A66B` | Finish/accent | Hairline rules, active tab underline, badge outline, one decorative accent | Body text, small labels, white text on gold, gold-on-ivory text, large background fields behind text |
| `ivory` | `#F7F2E8` | Paper ground | Page background, quiet sections, table header fill | Text colour |
| `cocoa` | `#563B32` | Voice/secondary ink | Body copy, secondary text, editorial captions, helper text | Primary action colour |
| `biscuit` | `#D5B99A` | Warm neutral | Decorative borders, dividers, muted fills, badge fill | Control boundary where it is the only affordance; small text |
| `caramel` | `#A66C4C` | Warm accent | Large decorative text (≥24px regular / ≥18.66px bold), illustration, hover detail | Small body text on ivory/white |
| `white` | `#FFFFFF` | Elevated surface | Cards, panels, dialogs, inputs, inverse text on navy | Page-wide background for editorial sections (use ivory) |

### 3.2 Colour pairings and measured contrast

Ratios are calculated with the WCAG 2.x relative-luminance formula. `AA normal` requires ≥4.5:1; `AA large` requires ≥3:1; `non-text` requires ≥3:1.

| Foreground | Background | Ratio | Verdict | Use |
| --- | --- | --- | --- | --- |
| navy `#182D71` | white `#FFFFFF` | 12.7:1 | AAA | Default text, primary button label |
| navy | ivory `#F7F2E8` | 11.4:1 | AAA | Page text |
| cocoa | white | 10.2:1 | AAA | Secondary text |
| cocoa | ivory | 9.1:1 | AAA | Editorial body |
| white | navy | 12.7:1 | AAA | Primary button label |
| gold | navy | 5.5:1 | AA normal | Gold text only on navy |
| navy | gold | 5.5:1 | AA normal | Text on gold badge/button |
| caramel | white | 4.3:1 | AA large only | Large decorative text |
| caramel | ivory | 3.9:1 | AA large only | Large decorative text |
| gold | ivory | 2.1:1 | Fail | Decorative line only; never text |
| white | gold | 2.3:1 | Fail | Prohibited |
| navy | biscuit | 6.8:1 | AA | Badge/label text on biscuit |
| cocoa | biscuit | 5.3:1 | AA | Secondary text on biscuit |
| border-strong `#897670` | white | 4.2:1 | Passes non-text | Input and control boundary |
| border `#E4D2BD` | ivory | 1.3:1 | Decorative only | Hairlines, dividers; never the sole control boundary |

### 3.3 Functional status palette (PROVISIONAL)

Status colours are functional, not brand. They must be confirmed by the founder and re-tested after any palette change. Every status is presented as **icon + text + colour**; colour alone is never sufficient.

| Token | Hex | Soft background | Text on soft | Contrast (text/soft) | Use |
| --- | --- | --- | --- | --- | --- |
| `success` | `#1F6B4A` | `#E7F0EA` | `#1F6B4A` | 5.5:1 | Paid, approved, published, completed |
| `warning` | `#7A4E00` | `#F7EFDD` | `#7A4E00` | 6.3:1 | Pending review, needs information, low stock warning (only if real) |
| `error` | `#A32020` | `#F7E7E4` | `#A32020` | 6.3:1 | Failed, rejected, destructive, validation |
| `info` | `#182D71` | `#E9EDF6` | `#182D71` | 10.8:1 | Neutral information, submitted, not started |

Rules:

- `error` is used for destructive actions and validation, not for emphasis.
- `success` never implies payment unless payment is verified server-side.
- Status text always names the state ("Payment failed", "Under review"); a colour chip alone is not a status.
- Status colours are never used as the only differentiator in tables, charts or calendars.
- Soft backgrounds are the only permitted large status fills.

### 3.4 Semantic tokens (proposed additions)

| Token | Value | Purpose |
| --- | --- | --- |
| `background` | ivory | Page ground |
| `foreground` | navy | Primary text |
| `surface` | white | Panels, cards, dialogs |
| `surface-muted` | ivory | Quiet bands, table headers |
| `surface-inverse` | navy | Editorial inverse bands, admin sidebar |
| `primary` | navy | Primary action |
| `primary-foreground` | white | Text on primary |
| `primary-hover` | `#12245C` | Primary hover (navy darkened; ratio to white 14.3:1) |
| `accent` | gold | Decorative accent |
| `accent-foreground` | navy | Text on gold |
| `muted` | biscuit | Muted fill |
| `muted-foreground` | cocoa | Secondary text |
| `border` | biscuit 65% + white | Decorative border |
| `border-strong` | cocoa 70% + white (`#897670`) | Inputs, focusable control boundaries, dividers that must be perceivable |
| `focus-ring` | navy | Focus indicator on light surfaces |
| `focus-ring-inverse` | gold | Focus indicator on navy surfaces |
| `overlay` | navy at 56% | Dialog/drawer scrim |
| `disabled-surface` | `#EFEAE0` | Disabled control fill |
| `disabled-foreground` | `#7C756B` | Disabled label (3.9:1 on disabled surface; disabled text is exempt but must remain legible) |

### 3.5 Colour usage rules

1. Maximum one gold accent element per screen region (hero, section, card, panel).
2. Never place body copy on photography without a scrim that achieves 4.5:1; prefer text outside the image.
3. Never use gold or caramel for form labels, errors, helper text, table metadata or prices.
4. Prices use navy. A struck-through comparison price is prohibited until a genuine promotion exists (P1).
5. Charts and calendars must remain interpretable in greyscale.
6. Forced-colours mode must not hide focus, borders or status text.
7. Gradients are prohibited except a single photographic scrim (`navy` at 0–56%) for text legibility on hero imagery.

## 4. Typography

### 4.1 Families (PROVISIONAL)

| Role | Recommendation | Fallback stack | Status |
| --- | --- | --- | --- |
| Display | Cormorant Garamond (or an approved editorial serif with a compatible licence) | Iowan Old Style, Palatino Linotype, Book Antiqua, Georgia, serif | **Pending licence and final selection** |
| UI/body | Geist Sans (already available through `next/font`) | ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif | Installed |
| Data | Geist Mono | ui-monospace, SFMono-Regular, Menlo, monospace | Installed |

Rules:

- Two families maximum on a screen; mono only for references, codes and numeric identifiers.
- No additional display weights beyond regular and medium (400/500). Synthetic bold is prohibited.
- Display serif is never used below 20px, for form labels, table cells, prices, quantities or buttons.
- Font loading: `next/font`, `display: swap`, subset to Latin; no third-party font CDN.
- Hindi/bilingual typography is unresolved; the scale must not be assumed to support Devanagari until a family with Devanagari coverage is approved.

### 4.2 Type scale

Sizes are CSS pixels at the reference breakpoint. `clamp()` may implement the fluid range; the endpoints are fixed.

| Token | Family | Weight | Mobile | Desktop | Line height | Tracking | Use |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `display-xl` | Display | 400 | 48 | 88 | 0.95 | −0.03em | Homepage hero only |
| `display-l` | Display | 400 | 40 | 64 | 1.0 | −0.02em | Editorial feature headline |
| `h1` | Display | 400 | 34 | 48 | 1.08 | −0.02em | Page title |
| `h2` | Display | 400 | 28 | 36 | 1.15 | −0.015em | Section title |
| `h3` | Display | 500 | 22 | 28 | 1.2 | −0.01em | Feature/card title |
| `h4` | Sans | 600 | 18 | 20 | 1.3 | 0 | Panel and subsection title |
| `body-l` | Sans | 400 | 18 | 18 | 1.55 | 0 | Introductions, lead paragraphs |
| `body` | Sans | 400 | 16 | 16 | 1.6 | 0 | Default copy |
| `body-s` | Sans | 400 | 14 | 14 | 1.55 | 0 | Metadata, captions, helper text; never primary body copy |
| `label` | Sans | 600 | 12 | 12 | 1.3 | 0.18em | Eyebrow/overline, uppercase |
| `button` | Sans | 600 | 16 | 16 | 1.2 | 0.01em | Button labels |
| `price` | Sans | 600 | 20 | 22 | 1.2 | 0 | Product price; tabular numerals |
| `price-lg` | Sans | 600 | 28 | 32 | 1.15 | 0 | Checkout/order total |
| `data` | Mono | 400 | 14 | 14 | 1.4 | 0 | Order/quote references |
| `admin-body` | Sans | 400 | 14 | 14 | 1.45 | 0 | Admin table cells and dense metadata |
| `admin-label` | Sans | 600 | 12 | 12 | 1.3 | 0.02em | Admin field labels and column headers |

### 4.3 Typography rules

1. Body copy measure: 60–72 characters (`max-w-[68ch]`). Editorial lead paragraphs may reach 75.
2. Headings use `text-wrap: balance`; body uses `text-wrap: pretty` where supported.
3. No justified text. No centred paragraphs longer than two lines.
4. Prices, quantities, totals and dates use tabular numerals.
5. Currency format: `₹1,250` (en-IN grouping, no decimals unless a real paise amount must be shown) — format example only. Values are TBD and must come from data.
6. Dates: `Sat, 22 Nov 2026` in customer UI; `22 Nov 2026, 14:30 IST` in admin. Never numeric-only dates in customer UI.
7. Uppercase is limited to `label` and short badges; no uppercase sentences.
8. Letter-spacing on lowercase display text is negative; on uppercase labels positive.
9. Text must survive 200% zoom and 320px width without clipping or horizontal scroll.
10. Admin tables use `admin-body` (14px). This is a scoped refinement of the 16px minimum for customer-facing body copy, not a change to that rule.

## 5. Spacing

Base unit: 4px.

| Token | Value | Use |
| --- | --- | --- |
| `space-0` | 0 | — |
| `space-1` | 4 | Icon/text gap, tight inline |
| `space-2` | 8 | Label to input, badge gaps |
| `space-3` | 12 | Control inner padding (compact) |
| `space-4` | 16 | Default component padding, mobile gutter |
| `space-5` | 20 | Card text inset |
| `space-6` | 24 | Panel padding, tablet gutter |
| `space-8` | 32 | Section internal gap, desktop gutter |
| `space-10` | 40 | Form group separation |
| `space-12` | 48 | Panel padding large |
| `space-16` | 64 | Editorial section (mobile/tablet) |
| `space-20` | 80 | Editorial section (tablet) |
| `space-24` | 96 | Editorial section (desktop) |
| `space-32` | 128 | Hero/footer separation (desktop only) |

Semantic spacing:

| Token | Mobile | Tablet | Desktop | Use |
| --- | --- | --- | --- | --- |
| `section-sm` | 40 | 48 | 64 | Dense content bands, B2B |
| `section-md` | 56 | 72 | 96 | Standard storefront section |
| `section-lg` | 72 | 96 | 128 | Hero-adjacent editorial bands |
| `stack-tight` | 8 | 8 | 8 | Label/value pairs |
| `stack` | 16 | 16 | 16 | Form fields |
| `stack-loose` | 24 | 24 | 32 | Form groups |

Rules: use `gap` in grid/flex rather than margin chains; no fixed heights on text containers; vertical rhythm may compress but may not invert (a section may never be tighter on desktop than mobile).

## 6. Layout, containers and grid

### 6.1 Containers

| Token | Max width | Padding (mobile/tablet/desktop) | Use |
| --- | --- | --- | --- |
| `container-content` | 1280px | 20 / 32 / 48 | Default storefront and business page |
| `container-wide` | 1440px | 20 / 32 / 48 | Homepage hero band, full-bleed editorial |
| `container-prose` | 720px | 20 / 0 / 0 | Policy, about, FAQ body |
| `container-form` | 640px | 20 / 24 / 0 | Enquiry, application, contact forms |
| `container-checkout` | 1120px | 20 / 32 / 48 | Two-column checkout |
| `container-admin` | 1600px | 16 / 24 / 32 | Admin content canvas (fluid below max) |

### 6.2 Grid

| Breakpoint | Columns | Gutter | Outer margin | Notes |
| --- | --- | --- | --- | --- |
| `<640` | 4 | 16 | 20 | Single-column content; 2-up product grid only ≥400px |
| `640–767` | 6 | 20 | 24 | 2-up product grid |
| `768–1023` | 8 | 24 | 32 | 3-up product grid, 2-column forms |
| `1024–1279` | 12 | 24 | 32 | 4-up product grid, sidebar layouts |
| `1280–1535` | 12 | 32 | 48 | 4-up product grid, wider editorial |
| `≥1536` | 12 | 32 | 48 (capped container) | Content does not stretch beyond 1280/1440 |

### 6.3 Page composition patterns

| Pattern | Desktop | Mobile |
| --- | --- | --- |
| Editorial | 12-col; text 5–6 cols, media 6–7 cols; asymmetric | Stack: text then media |
| Catalogue | Filter rail 240px + grid 3–4 up | Grid 2-up, filters in bottom sheet |
| Product detail | Gallery 7 cols + purchase panel 5 cols, sticky panel | Gallery, then purchase block, then detail |
| Checkout | Form 7 cols + summary 5 cols (sticky) | Single column, summary collapsible, sticky action bar |
| Auth/application | Centred form 640px, no distraction | Full width, 20px margins |
| Admin list | Sidebar 240 + content; filters above table | Sidebar drawer; filters in sheet; stacked rows |
| Admin detail | Content 8 cols + context rail 4 cols | Single column, context after primary facts |

## 7. Breakpoints

| Name | Min width | Primary intent | Mandatory test widths |
| --- | --- | --- | --- |
| base | 320 | Small phone | 320 |
| `sm` | 640 | Large phone / small tablet | 390, 430, 640 |
| `md` | 768 | Tablet | 768 |
| `lg` | 1024 | Laptop; storefront desktop nav appears | 1024, 1280 |
| `xl` | 1280 | Wide desktop | 1366 |
| `2xl` | 1536 | Very wide | 1440, 1920 |

Rules: mobile-first media queries only; no width-based JavaScript layout switching except where a component cannot be expressed in CSS (for example a table that becomes a list must use the same breakpoint as CSS). Test at 320, 375, 390, 430, 768, 1024, 1280, 1440.

## 8. Borders, radii and elevation

### 8.1 Borders

| Token | Value | Use |
| --- | --- | --- |
| `border-hairline` | 1px `border` | Section rules, table row dividers, decorative separators |
| `border-control` | 1px `border-strong` | Inputs, selects, checkboxes, secondary buttons |
| `border-emphasis` | 2px navy | Selected tab, active nav, focused comparison |
| `border-inverse` | 1px white at 20% | Dividers on navy surfaces |

Rules: a 1px hairline may be decorative; any border that is the only indication of a control boundary must meet 3:1 (`border-strong`). Do not use dashed borders except for upload drop zones.

### 8.2 Radii

| Token | Value | Use |
| --- | --- | --- |
| `radius-xs` | 4px | Status dot containers, tiny tags |
| `radius-sm` | 6px | Badges, compact tags |
| `radius-md` | 8px | Inputs, secondary buttons, table containers |
| `radius-lg` | 12px | Primary buttons, small panels |
| `radius-xl` | 16px | Product media, cards |
| `radius-2xl` | 24px | Hero media, large editorial surfaces |
| `radius-full` | 9999px | Pills, avatars, stepper dots only |

Rules: one radius family per component; never mix 6/8/12 on adjacent controls. Cards use 16; inputs 8; primary buttons 12. Nested surfaces reduce radius by 4–8px.

### 8.3 Elevation

| Token | Value | Use |
| --- | --- | --- |
| `shadow-none` | none | Default; most surfaces |
| `shadow-soft` | `0 1px 2px rgb(24 45 113 / .04), 0 8px 24px rgb(24 45 113 / .06)` | Dropdowns, popovers, sticky summary |
| `shadow-lifted` | `0 12px 32px rgb(24 45 113 / .12)` | Dialogs, drawers, mobile sheets |
| `shadow-focus` | `0 0 0 2px white, 0 0 0 4px navy` | Focus ring on busy backgrounds |

Rules: elevation implies layering, not importance. A static card gets a border, not a shadow. No black shadows. No inner shadows except inset focus on dark surfaces.

## 9. Motion

| Token | Duration | Easing | Use |
| --- | --- | --- | --- |
| `motion-instant` | 90ms | linear | Colour/opacity state change |
| `motion-fast` | 160ms | `cubic-bezier(.22,1,.36,1)` | Hover, focus, button feedback |
| `motion-base` | 240ms | `cubic-bezier(.22,1,.36,1)` | Dropdown, tab panel, toast |
| `motion-slow` | 320ms | `cubic-bezier(.22,1,.36,1)` | Drawer, dialog, sheet |
| `motion-exit` | 180ms | `cubic-bezier(.4,0,1,1)` | Dismissals |

Rules:

- Animate `transform` and `opacity` only; never animate layout, price, totals or stock.
- No parallax, no scroll-jacking, no autoplaying carousels, no looping decorative motion.
- `prefers-reduced-motion: reduce` removes transforms and reduces durations to ≤100ms; state changes remain perceivable.
- Loading indicators may loop; all other motion must be user-initiated or a single entrance.
- Motion never delays an action by more than 320ms.

## 10. Iconography

| Property | Rule |
| --- | --- |
| Style | Single line-icon family, 1.5px stroke at 24px, rounded joins, no filled/duotone mix |
| Sizes | 16 (inline metadata), 20 (buttons, inputs), 24 (navigation, standalone), 32 (empty-state illustration container) |
| Alignment | Optical alignment to text baseline; 8px gap to label |
| Labels | Icon-only controls require an accessible name; unfamiliar icons always pair with visible text |
| Colour | Inherit text colour; status icons use the status token |
| Prohibited | Emoji as UI icons, brand logos as icons, mixed icon families, decorative icons without meaning |
| Assets | Prefer an open-licence set (for example Lucide) after licence review; do not copy proprietary icon sets |

Required icon meanings (must be consistent everywhere): search, account, cart, menu, close, chevron, plus, minus, check, alert, info, clock, calendar, truck/delivery, location, upload, image, trash, edit, external link, copy, filter, sort, more.

## 11. Component foundations

### 11.1 State model

Every interactive component must define these states where applicable:

| State | Visual requirement | Behaviour |
| --- | --- | --- |
| Default | Token-defined | — |
| Hover | ≤1 step tonal change; no layout shift | Pointer only; never the sole source of information |
| Focus-visible | 2px navy ring, 2px offset (`shadow-focus` on busy backgrounds) | Keyboard only; never removed |
| Active/pressed | 1px translate or darker fill | Immediate feedback ≤90ms |
| Selected | Navy border/fill + check or text | Also exposed via `aria-selected`/`aria-pressed` |
| Disabled | `disabled-surface`, no hover, `cursor: not-allowed` | `disabled` attribute; explain why nearby when not obvious |
| Read-only | Surface-muted, no border emphasis | Value selectable; not editable |
| Loading | Preserve dimensions, spinner + label, `aria-busy="true"` | Block duplicate submission |
| Error | `error` border + icon + message | `aria-invalid`, message linked |
| Success | `success` icon + message | Announced, not colour-only |
| Unavailable | Muted, label "Unavailable", explanation | Not selectable; explain alternative |

### 11.2 Buttons

**Anatomy:** optional leading icon (20px), label, optional trailing icon, optional count. Height includes padding; label never wraps to two lines except full-width mobile secondary actions.

| Variant | Background | Text | Border | Use |
| --- | --- | --- | --- | --- |
| Primary | navy | white | none | The single committing action in a region |
| Secondary | white/transparent | navy | 1px border-strong | Alternative action, back, filter |
| Accent | gold | navy | none | Rare highlight action (for example "Accept quote" only if approved); never white text |
| Ghost | transparent | navy | none | Tertiary action in dense UI |
| Link | transparent | navy, underline on hover | none | Navigation-like inline action |
| Destructive | error | white | none | Delete/archive/reject; always confirmed |
| Destructive-ghost | transparent | error | 1px error at 40% | Destructive row action in tables |

| Size | Height | Horizontal padding | Text | Icon | Use |
| --- | --- | --- | --- | --- | --- |
| `lg` | 52 | 24 | 16 | 20 | Checkout, enquiry submit, hero CTA |
| `md` | 48 | 20 | 16 | 20 | Default |
| `sm` | 40 | 16 | 14 | 18 | Dense admin toolbars, table actions |
| `xs` | 32 | 12 | 13 | 16 | Icon-adjacent utility; must keep 44px hit area via wrapper |

Rules:

- Minimum target 44×44px for all customer-facing actions; 32px controls in admin are wrapped to a 44px hit area or spaced ≥8px from neighbours.
- Full-width on mobile for primary and secondary actions in forms.
- One primary button per viewport region. Two primaries in a dialog is a defect; make the secondary outlined.
- Loading: keep width, replace label with "Processing…" plus spinner, set `aria-busy`, disable.
- Disabled buttons must not be used to hide a permission problem; show the action and explain the required role where safe.
- Button vs link: navigation uses `<a>`; in-page action uses `<button>`.
- No icon-only primary actions in commerce flows.

### 11.3 Inputs and fields

**Anatomy:** label (always visible), optional marker, helper text, control, error/success message, optional character count.

| Property | Specification |
| --- | --- |
| Height | 48px (`md`), 52px (`lg` on checkout/enquiry) |
| Text | 16px minimum (prevents mobile zoom); `admin-body` 14px is permitted for table filters only |
| Padding | 12px vertical, 16px horizontal |
| Border | 1px `border-strong`; focus 2px navy + 2px offset |
| Radius | 8px |
| Placeholder | Example only, never a label, never the only instruction |
| Label | 14px semibold navy, 8px above control |
| Helper | 14px cocoa, 8px below control |
| Error | 14px error text, alert icon, 8px below; `aria-describedby` |
| Required | Marked "Required" in text or `*` with a legend; never colour alone |
| Optional | Marked "Optional" where most fields are required |
| Autofill | Correct `autocomplete`, `inputMode`, `type`, `spellcheck` |
| Max length | Show counter only when a real limit exists and is near |

States: default, hover (border darkens), focus (2px navy), filled, disabled, read-only, error, success, loading (async validation). Never rely on placeholder disappearance to indicate input.

Field groups: `fieldset`/`legend` for radio/checkbox groups, address blocks and delivery options. Two-column layout only for short, related pairs (city/PIN, first/last name if used); never for address lines or long labels.

### 11.4 Selects

- Native `<select>` on mobile and for short lists (≤8 options); custom listbox only when search or grouping is required.
- Custom listbox: button trigger with `aria-haspopup="listbox"`, `aria-expanded`, keyboard Up/Down/Home/End/Enter/Escape, type-ahead, focus returns to trigger, selected option indicated by check + text.
- Height 48px minimum; menu max-height 320px with internal scroll.
- Placeholder option "Select…" is not a value; validation message names the field.
- Multi-select is avoided; use checkboxes in a bordered group instead.
- Native select arrow may be replaced only if the control remains recognisable and focus-visible.

### 11.5 Checkboxes, radios and switches

| Control | Size | Target | Use |
| --- | --- | --- | --- |
| Checkbox | 20×20 box, 2px radius | 44×44 label row | Multi-select, consent, filters, table selection |
| Radio | 20×20 circle | 44×44 label row | Mutually exclusive options (delivery method, slot) |
| Switch | 44×24 track | 44×44 row | Immediate settings only (admin visibility), never consent or checkout |

Rules: label clickable; checked state has a check/dot, not colour alone; group error appears once below the group; no pre-ticked consent; disabled options explain why; switches save immediately and show a pending state, while checkboxes in forms save on submit.

### 11.6 Badges and status chips

| Variant | Fill | Text | Use |
| --- | --- | --- | --- |
| Eggless | biscuit | navy | Product truth; max one per card |
| B2B | navy | white | Channel marker in shared contexts |
| New | white + gold outline | navy | Only when a real launch window is configured |
| Unavailable | disabled-surface | disabled-foreground | Availability |
| Quote required | ivory + cocoa border | cocoa | Quote-only items; never a purchasable product |
| Status | soft status background | status text | Orders, applications, quotes; always with icon + label |

Rules: max two badges per product card; status chips name the state in words; no badge without a defined meaning; badges never replace a heading.

### 11.7 Cards

| Card | Media | Padding | Border | Radius | Interactive |
| --- | --- | --- | --- | --- | --- |
| Product card | 4:5 | 0 (media), 16 text | none; hairline divider below in open grid | 16 media | Whole card link, one target |
| Category card | 3:2 | 16 overlay or below | none | 16 | Whole card link |
| Content card | optional 16:9 | 24 | hairline | 16 | Optional single link |
| Panel | none | 24/32 | hairline | 16 | No |
| Quote card | none | 24 | hairline; 2px navy when selected | 12 | Header link + actions |
| Stat tile | none | 20 | hairline | 12 | Optional drill-through link |
| Order summary | none | 24 | hairline | 16 | No |

Rules: one interactive target per card; no nested links or buttons inside a linked card; hover may change image scale ≤1.02 or border colour, never layout; card content must be legible if the image fails.

### 11.8 Dialogs

| Size | Width | Use |
| --- | --- | --- |
| `sm` | 400 | Confirmations, single-field prompts |
| `md` | 560 | Standard forms, status changes |
| `lg` | 720 | Complex review (rare; prefer a page) |

Anatomy: scrim, container (16px radius, surface, `shadow-lifted`), title (h2), optional description, body, action row (secondary left or right, primary right), close button top-right.

Behaviour: focus moves to the first meaningful element or the dialog itself; focus trapped; Escape closes unless a destructive action is mid-flight; focus returns to the trigger; background scroll locked; `role="dialog"` `aria-modal="true"` `aria-labelledby`; no nested dialogs. Destructive dialogs state the object, the consequence and require a reason where the audit policy requires it.

### 11.9 Drawers and sheets

| Variant | Width | Entry | Use |
| --- | --- | --- | --- |
| Navigation drawer | min(88vw, 360px) | Left | Mobile storefront/business menu |
| Filter sheet | 100% mobile, bottom | Bottom | Catalogue filters below `md` |
| Detail drawer | 560px desktop, full mobile | Right | Admin quick view/edit; not for payment |
| Cart preview | 420px desktop, full mobile | Right | Optional; P0 cart is a page |

Rules: one drawer at a time; scrim; focus trap; Escape and visible close; drag-to-dismiss optional and never the only method; return focus; body scroll lock; the underlying page remains in the DOM but inert.

### 11.10 Tables

**Anatomy:** caption/title, toolbar (search, filters, view), header row, body rows, footer (pagination, count), bulk-action bar when rows are selected.

| Property | Specification |
| --- | --- |
| Header | `surface-muted`, 44px, `admin-label`, sticky within scroll container |
| Row | 48px default; 1px hairline divider; no zebra striping |
| Cell padding | 12px vertical, 16px horizontal |
| Numeric cells | Right-aligned, tabular numerals |
| Status cells | Chip + text; payment and fulfilment in separate columns |
| Row actions | Visible primary action + overflow menu; never hover-only |
| Selection | Header checkbox with indeterminate state; selection count announced |
| Sort | Header button with `aria-sort`; one active sort; direction icon + text |
| Pagination | Page size, range ("{from}–{to} of {total}"), previous/next, page numbers where practical |
| Empty | Dedicated empty row/state inside the table region, not a blank grid |
| Loading | Skeleton rows preserving column widths; `aria-busy` |
| Error | Inline error panel with retry inside the table region |
| Mobile | Stacked record list below `md`; each record shows 3–5 priority fields and a labelled disclosure for the rest; no horizontal scroll for critical actions |

Rules: no horizontal scroll for the primary action; allow horizontal scroll only for secondary columns with a visible affordance and a sticky first column. Column priority must be defined per admin table in `docs/17`. Bulk actions require explicit selection and a confirmation when destructive.

### 11.11 Navigation components

**Global header:** see `docs/18` CMP-01. Structure: announcement (optional), 72px row at ≥1024 and 64px below (responsive refinement in `docs/20` §5.1), wordmark, primary nav, utilities, cart count.

**Sidebar (admin):** navy, 240px, grouped items, 44px rows, active marker, collapse at `lg`, drawer below `lg`, business/store context at top, account menu at bottom.

**Tabs:** horizontal, 44px, active with 2px navy underline and `aria-selected`; overflow scrolls with visible affordance; never used for sequential steps (use a stepper).

**Breadcrumbs:** `nav aria-label="Breadcrumb"`, separator `/`, current page not a link, truncate middle items on mobile, max 4 levels.

**Stepper:** numbered or labelled steps, current/completed/upcoming states with text, not colour alone; completed steps are links only when revisiting is safe; used for checkout and business application.

**Pagination:** see tables; storefront uses "Load more" only if SEO/canonical rules allow, otherwise numbered pages with real URLs.

**Footer:** ivory or navy band; four groups (Shop, Help, Business, Brand); policies; contact only when verified; social only when they exist; no newsletter form in P0.

### 11.12 Alerts, banners and inline messages

| Variant | Background | Border | Icon | Use |
| --- | --- | --- | --- | --- |
| Info | `info-subtle` | none | info | Context, policy note |
| Success | `success-subtle` | none | check | Completed action |
| Warning | `warning-subtle` | none | alert | Needs attention, price change, unresolved configuration |
| Error | `error-subtle` | none | alert | Failure, blocked action, validation summary |

Anatomy: icon, title (optional), body, action (optional), dismiss (only if non-critical). `role="status"` for informational, `role="alert"` for errors that need immediate announcement. A critical error must also appear in the page body, not only in a toast.

### 11.13 Toasts

- Position: bottom-right desktop, bottom-centre mobile above the safe area and sticky bars.
- Width: 320–400px; max 3 visible; stack newest on top.
- Duration: 4s for success/info, 8s for warning, persistent until dismissed for error with an action.
- Content: short title, optional one-line body, optional action, close.
- `aria-live="polite"`; errors use `role="alert"`.
- Never the only location for a payment, order, price or destructive-action result.
- Pause on hover/focus; dismissible by keyboard.

### 11.14 Skeletons and loading

| Pattern | Use | Rules |
| --- | --- | --- |
| Skeleton block | Page/section loading | Match final dimensions; no layout shift; 1.6s subtle pulse |
| Skeleton row | Tables | Preserve column widths; 5–8 rows |
| Spinner | Button/inline action | 16–20px, with label; never alone for a page |
| Progress bar | Uploads, multi-step saves | Determinate where possible; label the stage |
| Optimistic state | Cart quantity | Show pending, reconcile with server, revert with explanation on failure |

Rules: skeletons are not shown for <200ms loads (avoids flicker); use a static placeholder if reduced motion; never show fake content in a skeleton; `aria-busy` on the region and a visually hidden "Loading" label.

### 11.15 Empty states

Anatomy: line icon (32–40px), title, one-sentence explanation, primary action, optional secondary link. No illustrations of products that do not exist.

| Context | Title pattern | Action |
| --- | --- | --- |
| Empty cart | "Your cart is empty" | Browse shop |
| No search results | "No products match …" | Clear filters / browse categories |
| Empty category | "Nothing here yet" | View shop |
| No orders | "No orders yet" | Start an order |
| No quotes | "No quote requests yet" | Request a quote |
| No applications (admin) | "No applications in this view" | Clear filters |
| No audit events | "No events match these filters" | Clear filters |
| No delivery slots | "No delivery times are available" | Contact support / try another date if allowed |

Rules: empty is not an error; never blame the user; never suggest a product that is not published; preserve filter context in the message.

## 12. Form patterns

### 12.1 Layout

- One column by default; two columns only for short paired fields at ≥768px.
- Labels above controls; no floating labels.
- Required fields marked consistently; optional fields marked when most are required.
- Group related fields with a visible heading and `fieldset`/`legend` where semantically a group.
- Primary submit at the end, full width on mobile, aligned left on desktop forms; secondary "Cancel/Back" before it.
- Error summary at the top of long forms, linking to fields; inline messages remain.

### 12.2 Validation

| Timing | Behaviour |
| --- | --- |
| On blur | Validate format/required for touched fields |
| On input | Clear resolved errors; do not re-validate aggressively |
| On submit | Validate all; focus the first invalid field; announce the summary |
| Server rejection | Map field errors to fields; preserve all input; show a form-level message |
| Async check | Show pending state, then result; never block typing |

### 12.3 Address and phone (India)

- Phone: `type="tel"`, `inputMode="tel"`, 10-digit local format with optional +91 prefix handling; validation rules TBD by policy, but the field must not assume a format beyond what the server accepts.
- PIN: `inputMode="numeric"`, 6 digits, no auto-uppercase.
- State: select with Indian states/UTs; default empty.
- Address line 2 and landmark optional.
- Do not auto-detect location without consent.
- Autofill tokens: `name`, `tel`, `email`, `address-line1`, `address-line2`, `address-level2`, `address-level1`, `postal-code`, `country`.

## 13. Data display

### 13.1 Price display

Anatomy: currency symbol, amount, optional unit qualifier ("per box", "per kg" only if the unit is confirmed), optional price source label in B2B, optional "from" prefix only with a real range.

Rules:

- Navy text; `price` token; tabular numerals.
- Show the price for the selected variant, not a range, once a variant is selected.
- B2B: show the applied price and its server-resolved source label. Confirmed precedence is active negotiated override > applicable quantity tier > base wholesale; sources never stack. Do not show a discount badge unless the source and amount genuinely represent one.
- Totals: line total = unit price × quantity, server-authoritative; display only.
- Tax display (inclusive/exclusive) is TBD; reserve a labelled row, do not invent a rate.

### 13.2 Dates and times

- Customer: `Sat, 22 Nov 2026`, window `10:00–12:00`.
- Admin: `22 Nov 2026, 14:30 IST`.
- Relative times only for audit ("2 hours ago") with absolute value in a title/adjacent text.
- Timezone assumed Asia/Kolkata; label it in admin and wherever ambiguity is possible.

### 13.3 Quantities

- Numeric, right-aligned in tables; stepper on product/cart.
- Unit label only when confirmed ("boxes", "pieces"); otherwise omit.
- MOQ and step shown as helper text before the control, not only as an error after.

## 14. Accessibility requirements for components

| Requirement | Detail |
| --- | --- |
| Name, role, value | Every control exposes an accessible name; custom widgets implement the expected ARIA pattern |
| Keyboard | All functionality reachable and operable; logical order; no traps outside modals |
| Focus | Visible 2px ring; focus moves to the new context after navigation, dialog open/close and error summary |
| Target size | ≥24×24 CSS px minimum, 44×44 preferred; spacing prevents accidental activation |
| Contrast | Text 4.5:1, large text 3:1, UI boundaries and icons 3:1 |
| Status | Announced via live regions; not colour alone |
| Forms | Labels, instructions, errors and required state programmatically associated |
| Motion | Honour reduced motion; no essential information in animation |
| Zoom | 200% zoom and 320px reflow without loss of content or function |
| Images | Informative alt text; decorative images empty alt; no text baked into images |
| Tables | Real table semantics, header scope, caption, sortable header state |
| Dialogs | `aria-modal`, labelled, focus trapped and restored |
| Toasts | Live region; dismissible; not the sole error location |

Detailed conformance obligations are in `docs/21-accessibility-specification.md`.

## 15. Component inventory and status

| Group | Components | Specified in |
| --- | --- | --- |
| Navigation | Global header, desktop nav, mobile nav, breadcrumbs, tabs, stepper, pagination, footer | `docs/18` |
| Discovery | Search field/overlay, filter bar, sort control, category card, product card, product grid | `docs/18` |
| Product | Gallery, variant selector, quantity selector, price display, eggless indicator, availability note | `docs/18` |
| Commerce | Cart item, cart summary, order summary, delivery date selector, delivery slot selector, address form, checkout form, order status indicator | `docs/18` |
| B2B | B2B pricing table, MOQ/tier note, quote card, quote request form, business application form, application status timeline | `docs/18` |
| Admin | Sidebar, data table, filter toolbar, product editor, media selector, homepage section editor, audit timeline, confirmation dialog, location editor | `docs/18` |
| Locations | Location finder, outlet card, outlet detail, map/directions fallback, city navigation | `docs/18` |
| Feedback | Alert, toast, skeleton, empty state, inline validation, confirmation dialog | `docs/18` |

## 16. Refinements to `docs/04` (require approval)

| Ref | Refinement | Reason | Impact |
| --- | --- | --- | --- |
| R-01 | Status colours are provisionally defined (`success`/`warning`/`error`/`info`) with measured contrast | `docs/04` left them TBD; forms and admin status need a decision | Applies to `docs/11` status assertions; founder sign-off required |
| R-02 | `border-strong` is introduced as a functional token for control boundaries | The existing 65%-biscuit border is 1.3:1 and cannot be the sole control boundary under WCAG 1.4.11 | Inputs, secondary buttons, checkbox borders |
| R-03 | Admin tables may use 14px text while customer-facing body copy remains ≥16px | Operational density; 14px tables with 16px inputs are more usable than 16px tables | Admin only; does not change `docs/04` storefront rule |
| R-04 | Primary button height is 48px (52px large), above the 44px minimum | Consistency with control heights and touch comfort | No conflict; exceeds minimum |
| R-05 | Gold is formally restricted to one accent per screen region | Prevents gold drift into body text and borders | Applies to all surfaces |
| R-06 | Motion tokens and reduced-motion behaviour are specified numerically | `docs/04` gave ranges only | Implementation can proceed without guesswork |

These refinements must be recorded in `docs/13` or `docs/decisions/` before implementation. They do not alter any P0 requirement.

## 17. Token implementation notes (for the later build phase)

- Extend `app/globals.css` `@theme` with the functional and status tokens; do not create a second stylesheet system.
- Keep semantic utilities (`bg-background`, `text-foreground`, `bg-primary`) as the default in components.
- Brand utilities (`bg-navy`, `text-gold`) are for editorial composition only.
- Use CSS `color-mix` for derived borders only where browser support is acceptable; otherwise use the resolved hex.
- Define component tokens as CSS custom properties on the component root, not as new global colours.
- Do not add `tailwind.config.*`; Tailwind v4 tokens live in CSS.
- Document any token added after approval in this file before use.
- Do not duplicate token definitions in each application; import the shared package and expose them once per app CSS entry.
- Locations uses the same tokens as Corporate; it must not adopt a separate "directory app" visual system.

## 18. Related documents

- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [22 — Visual assets and content guide](22-visual-assets-and-content-guide.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
