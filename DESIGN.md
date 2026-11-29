---
name: BAKINFY Design System
description: Warm editorial typography and restrained navy-ivory-gold system for BAKINFY's 100% eggless Varanasi bakery ecosystem.
colors:
  navy: "#182d71"
  gold: "#c6a66b"
  ivory: "#f7f2e8"
  cocoa: "#563b32"
  biscuit: "#d5b99a"
  caramel: "#a66c4c"
  white: "#ffffff"
  border: "#e5d5c2"
typography:
  display:
    fontFamily: "Cormorant Garamond, Iowan Old Style, Palatino Linotype, Book Antiqua, Georgia, serif"
    fontSize: "4.5rem"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Geist Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  "2xl": "24px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  "2xl": "96px"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: "12px 24px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
    height: "44px"
  button-accent:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.navy}"
    rounded: "{rounded.lg}"
    padding: "12px 24px"
    height: "44px"
---

# BAKINFY Visual Design System (`DESIGN.md`)

## 1. Overview

BAKINFY pairs architectural editorial hierarchy on Warm Ivory (`#F7F2E8`) with deep, high-contrast Brand Navy (`#182D71`) signature bands, Espresso Cocoa (`#563B32`) body nuance, and disciplined Champagne Gold (`#C6A66B`) hairlines and selected highlights. The aesthetic balances calm editorial typography with unmistakable ordering clarity — refined and tactile without SaaS card clutter, glassmorphism, or discount-store urgency.

- **Surface modes on `www.bakinfy.com`:** `/` balances **Persuade** composition with editorial honesty; `/about`, `/our-kitchen`, and `/policies/*` prioritize **Read** comprehension (`65ch`–`72ch` prose measure); `/contact` and `/faq` optimize **Operate** clarity.

## 2. Colors

- **Ground & Surface Hierarchy:** Pages rest on Warm Ivory (`#F7F2E8`) with Elevated White (`#FFFFFF`) reserved for structured input surfaces, crisp editorial panels, and sticky headers/navigation drawers. Full-bleed Navy (`#182D71`) bands anchor core brand commitments (such as the 100% eggless proposition).
- **Mandatory Contrast Rules (WCAG 2.2 AA):**
  - Default high-contrast text: Navy (`#182D71`) on Ivory (`#F7F2E8`) or White (`#FFFFFF`).
  - Secondary editorial copy: Cocoa (`#563B32`) on Ivory/White.
  - Accent pairing: Champagne Gold (`#C6A66B`) background **strictly uses Navy (`#182D71`) text**; gold text is allowed only on Navy (`#182D71`) dark bands.
  - **Prohibited:** White text on Gold (`#C6A66B`); Gold or Caramel (`#A66C4C`) small body text on Ivory/White; arbitrary non-palette grays.

## 3. Typography

- **Display Voice (`--font-display`):** `Cormorant Garamond` (weights `400`, `500`, `600`, italic `400`–`500`) loaded via `next/font/google` for hero titles, section headings, and pull quotes (`tracking-[-0.03em]`, balanced line wrapping).
- **UI & Body (`--font-sans`):** `Geist Sans` (`16px` base body, `1.65` line-height, `65ch`–`72ch` prose line width). Inputs strictly use `>= 16px` on mobile to prevent iOS Safari zoom.
- **Technical Identifiers (`--font-mono`):** `Geist Mono` reserved strictly for enquiry references or policy status timestamps — never used as decorative tech chrome.
- **Heading Restraint:** Let headings carry their own weight without decorative all-caps eyebrow clutter stacked above every section or repetitive numbered `01 / 02 / 03` badges where content is not a sequence.

## 4. Layout

- **4px Base Rhythm:** `16px` mobile / `24px` tablet / `32px` desktop gutters inside `max-w-7xl` (`mx-auto px-4 sm:px-6 lg:px-8`), with generous vertical section rhythm (`py-16 md:py-24 lg:py-28`) and editorial prose capped at `max-w-2xl` / `max-w-3xl`.
- **Breakpoints:** Verified across `320px` (narrow phone floor), `390px` (mobile), `768px` (tablet), and `1440px` (desktop).
- **Structural Asymmetry:** Prefer 12-column asymmetric split compositions (e.g., `5/7` hero narrative paired with architectural typography/factual ledger or approved photography slot, sticky `3/9` policy TOC + prose, hairline-separated category overview rows) over uniform equal-height rounded SaaS card grids.

## 5. Elevation & Depth

- **Borders before shadows:** Default elevation relies on crisp `1px` Biscuit-tinted borders (`--border`) and clean tonal shifts (`#F7F2E8` ↔ `#FFFFFF` ↔ `#182D71`).
- **Navy-tinted subtle shadows:** Reserved strictly for overlays (`shadow-lifted` on mobile nav drawer) and quiet surface distinction (`shadow-soft`); zero hard neobrutalist block shadows and zero neon glow halos.

## 6. Shapes

- `rounded-sm` (`6px`) compact badges/tags; `rounded-md` (`8px`) inputs and secondary buttons; `rounded-lg` (`12px`) primary CTAs; `rounded-xl` (`16px`) editorial panels; `rounded-2xl` (`24px`) signature visual frames. Avoid mixing many radii in one section.

## 7. Components & Motion Grammar

- **Header (`72px` height):** Sticky Ivory-to-White header with hairline border; links (`About`, `Our Kitchen`, `Shop`, `Wholesale`, `Locations`, `Contact`, `FAQ`) with accessible mobile drawer (`focus` close return, `Escape` close, body scroll lock without layout shift).
- **Icons:** Consistent `1.5px` stroke minimalist inline SVG icons (`16px`/`20px`/`24px`), never unicode emoji or inconsistent icon packs.
- **Touch & Press Discipline (`mobile-native` + `emil-design-eng`):**
  - Global `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation` on buttons/links, `user-select: none` on buttons, `:active { transform: scale(0.98) }` tactile press feedback, hover states gated behind `@media (hover: hover) and (pointer: fine)`.
  - Motion primitives use CSS compositor-only properties (`transform`, `opacity`) with `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (`150ms`–`220ms` micro-interactions, `280ms` drawer/disclosure transitions), zero `transition: all`, and complete suppression under `@media (prefers-reduced-motion: reduce)`.

## 8. Do's and Don'ts

- **Do:** Render empty/preparing states honestly (no fabricated SKU prices, no fake contact phone numbers or draft legal policies marked live; label M4 sample launch catalogue fixtures clearly until Admin P0 publishing is connected).
- **Do:** Keep `www.bakinfy.com` (`apps/corporate`) as the unified flagship Storefront + Brand website (`ADR-001` amended 2026-11-26), while keeping Admin (`admin.bakinfy.com`) and Locations (`locations.bakinfy.com`) strictly separate.
- **Don't:** Place white text on Champagne Gold (`#C6A66B`), invent caramel body text on Ivory, stack repetitive SaaS icon cards, or add `animation` delays on repeated navigation/accordion actions beyond `200ms`.

## 9. Session Design Learnings (M3–M4)

- **Visual-First Flagship Direction (Founder Feedback):** `www.bakinfy.com` pairs Bakingo-style product/category discovery (hero pastry showcase, 5-up category image grid, 4-up featured product cards, `/shop`, `/categories/[slug]`, `/products/[slug]`) with Starbucks Reserve editorial craft and Navy/Gold/Ivory discipline.
- **Self-Hosted Fonts (`localFont`):** Load `Geist` (`geist`) and `Cormorant Garamond` (`@fontsource/cormorant-garamond`) locally so production builds succeed without external `fonts.googleapis.com` network access.
- **Native `<select>` & Mobile Header Polish:** Never put `display: block` on `<select>` with `appearance-none` (causes Chromium/Windows to wrap the picker arrow onto line 2); use `h-12 w-full appearance-none` with a positioned `ChevronDownIcon`. Hide the header subtitle on `<640px` (`hidden sm:block`) to prevent truncation at `320px`–`390px`.
- **Input-Preserving Form Validation:** Sync controlled form fields with `key={state.submissionCount}` so Server Action validation errors preserve everything the user typed.
