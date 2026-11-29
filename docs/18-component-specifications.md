# 18 — Component Specifications

> Status: Phase 02 specification. Nothing in this document is implemented. Component names, props and behaviour are the build contract for later phases; they do not imply that a component, route or data source exists.
>
> Source of component IDs: `docs/17-page-wireframes.md`. Token values: `docs/16-design-system.md`. State transitions: `docs/19-interaction-and-state-specification.md`. Conformance: `docs/21-accessibility-specification.md`.

## 1. How to use this document

Each component specification defines:

| Field | Meaning |
| --- | --- |
| **Used by** | Page specifications that render it |
| **Kind** | `S` server-renderable, `C` client island, `H` hybrid (server shell + client behaviour) |
| **Anatomy** | Required parts and slots |
| **Variants** | Approved visual/behavioural variants |
| **States** | States the component must implement |
| **Behaviour** | Interaction and data rules |
| **Props** | Conceptual prop contract (not final TypeScript) |
| **A11y** | Component-specific accessibility obligations |
| **Responsive** | Breakpoint behaviour |

Rules that apply to every component:

1. Props are serialisable data only. No secret, service-role key, full payment payload or internal note is passed to a client component.
2. Server Components by default. `"use client"` only where state, effects, event handlers or browser APIs are required.
3. A component never invents a value. Missing price, MOQ, date, slot, policy or claim renders an explicit unavailable/unknown state.
4. Prices, totals, MOQ, tier application and availability are server-authoritative. The component displays and requests; it does not compute the final commercial result.
5. Every interactive component implements keyboard, focus-visible, disabled, pending and error states.
6. No component uses colour as the only carrier of meaning.
7. Responsive behaviour is defined at 320, 768, 1024 and 1280 unless stated otherwise.
8. Components do not hardcode copy that is commercial or policy-bearing; that copy comes from approved content or configuration.
9. A component may hide an unavailable optional section; it may not render a fake one.
10. IDs are stable. A new component receives the next free ID and an entry here before use.

## 2. Shared contracts

These conceptual types are referenced by props below. They will be refined during implementation without changing component intent.

```ts
type Money = { amountPaise: number; currency: "INR" };

type MediaAsset = {
  url: string;
  alt: string;          // "" only when genuinely decorative
  width: number;
  height: number;
  blurDataUrl?: string;
};

type StatusTone = "success" | "warning" | "error" | "info" | "neutral";

type StatusModel = {
  label: string;        // human state name, e.g. "Payment failed"
  tone: StatusTone;
  icon?: "check" | "clock" | "alert" | "info" | "x";
};

type NavItem = {
  label: string;
  href: string;
  current?: boolean;
  children?: NavItem[];
};

type PriceModel = {
  amount: Money;
  qualifier?: string;       // "per box", only when confirmed
  sourceLabel?: string;     // B2B only, e.g. "Wholesale"
  range?: { min: Money; max: Money };
};

type SelectOption = { value: string; label: string; disabled?: boolean; hint?: string };

type AsyncState = "idle" | "loading" | "success" | "error" | "empty";
```

**State ownership**

| State | Owner | Example |
| --- | --- | --- |
| Filters, sort, page | URL | `/shop?category=cakes&sort=newest` |
| Selected quote | Server route | `/business/quotes/[quoteId]`, `/account/quotes/[quoteId]` |
| Disclosure, hover, focus, sheet-open | Local component | Accordion, menu |
| Cart, price, availability, slot validity | Server | Cart line totals, applied B2B price |
| Form draft | Local until submit, then server error mapping | Enquiry, checkout |
| Session/permission | Server | Admin role, business membership |

## 3. Global and navigation components

### CMP-01 — Global header
**Used by:** PG-PUB-01–13, PG-B2C-01–03, PG-B2C-05–09 · **Kind:** H

- **Anatomy:** skip-link target, announcement slot, 72/64px bar, wordmark link, primary nav slot, utility slot (search, account, cart), mobile menu trigger.
- **Variants:** `transparent` (homepage top only, over ivory), `solid` (default), `checkout` (minimal, no nav), `business` (see CMP-01b).
- **States:** top, scrolled (solid + hairline + `shadow-soft`), menu open, search open, cart pending.
- **Behaviour:** sticky at top with `position: sticky`; becomes solid after 24px scroll without layout shift. Wordmark links to `/`. Cart count reconciles with the server cart. No mega-menu on hover only.
- **Props:** `nav: NavItem[]`, `cartCount: number`, `accountHref?: string`, `announcement?: ReactNode`, `variant?: "transparent" | "solid" | "checkout"`, `children?: ReactNode`.
- **A11y:** `<header>` landmark; skip link is the first focusable element; nav has an accessible name; menu trigger has `aria-expanded` and `aria-controls`; cart count announced as "Cart, 3 items" not "3"; focus ring visible on ivory and white.
- **Responsive:** full nav ≥1024px; below 1024px menu + wordmark + cart only. Header height 72 → 64, logo scales down but never below 96px wide.

### CMP-01b — Business header
**Used by:** PG-B2B-04–13 · **Kind:** H

- **Anatomy:** business context line (business name + "Wholesale prices"), nav (Catalogue, Quotes, Orders, Profile), utility (support, cart), account menu.
- **Variants:** `default`, `restricted` (suspended business: only status + contact).
- **States:** default, current item, cart count, menu open, restricted.
- **Behaviour:** business name is always visible at ≥768px; switching business (if approved) is explicit and revalidates all prices. Never renders storefront promotions.
- **Props:** `business: { id: string; name: string; status: "approved" | "suspended" }`, `nav: NavItem[]`, `cartCount: number`, `canSwitch?: boolean`.
- **A11y:** business context is a labelled region; nav labelled "Business"; current item has `aria-current="page"`; restricted mode removes inaccessible links entirely and explains why.
- **Responsive:** below 1024px, nav in drawer; context line persists as a slim 32px bar above the 64px header.

### CMP-02 — Desktop navigation
**Used by:** PG-PUB-*, PG-B2C-01–03 · **Kind:** C

- **Anatomy:** horizontal list (max 7), optional disclosure panel for Shop categories.
- **Variants:** storefront, current-item, with-panel.
- **States:** default, hover, focus-visible, current, panel open, panel loading/error.
- **Behaviour:** Shop opens on click/Enter/Space; closes on Escape, outside click, or route change. Panel lists visible categories only; "View all" always last. Arrow keys move within the panel; focus returns to the trigger on close.
- **Props:** `items: NavItem[]`, `panel?: { label: string; items: NavItem[]; viewAllHref: string }`.
- **A11y:** `<nav aria-label="Primary">`; trigger is a button with `aria-expanded`; panel is a labelled region or menu only if it behaves like one; no hover-only access.
- **Responsive:** hidden below 1024px (CMP-03 replaces it).

### CMP-03 — Mobile navigation drawer
**Used by:** PG-PUB-*, PG-B2C-01–03 · **Kind:** C

- **Anatomy:** scrim, left drawer (min(88vw, 360px)), close button, nav list, expandable Shop group, utility links (Search, Account, Contact), footer note.
- **Variants:** storefront, business.
- **States:** closed, opening, open, submenu expanded, route-change closing.
- **Behaviour:** focus trap, body scroll lock, Escape/close/scrim dismiss, focus returns to trigger. Shop expansion is a button with `aria-expanded`; no hover submenus. Closing on navigation is immediate; no exit animation that delays the route.
- **Props:** `open: boolean`, `onClose: () => void`, `items: NavItem[]`, `utility: NavItem[]`, `variant?: "storefront" | "business"`.
- **A11y:** `role="dialog"` `aria-modal="true"` `aria-label="Menu"`; first focus on close button or first link; hidden from AT when closed; 44px rows; search opens the overlay after the drawer closes.
- **Responsive:** only rendered <1024px; full-height with safe-area padding.

### CMP-04 — Search field and overlay
**Used by:** PG-PUB-04, PG-ADM-12 · **Kind:** C

- **Anatomy:** label (visually hidden in header, visible on search page), input, clear button, submit button, optional scope hint.
- **Variants:** `header` (icon trigger → overlay), `page` (640px field), `inline` (admin filter).
- **States:** idle, focused, typing, submitting, loading, error, disabled.
- **Behaviour:** submitting navigates to `/search?q=…`; Escape clears then closes; the overlay autofocuses the input and restores focus on close. No fake suggestions; recent searches only if stored locally and disclosed.
- **Props:** `defaultValue?: string`, `onSubmit: (query: string) => void`, `variant`, `autoFocus?: boolean`, `placeholder?: string` (example only).
- **A11y:** visible `<label>` or `aria-label="Search products"`; `type="search"`; clear button named; result count announced after navigation; overlay is a dialog with a labelled heading.
- **Responsive:** overlay full-screen <768px; page field full width; 48px height minimum.

### CMP-05 — Skip link
**Used by:** all public/business pages · **Kind:** S

- **Anatomy:** visually hidden anchor to `#main`.
- **States:** hidden, focus-visible.
- **Behaviour:** first focusable element; jumps to `<main id="main" tabIndex={-1}>`; not repeated in admin (sidebar has its own skip link).
- **Props:** `targetId?: string`, `label?: string`.
- **A11y:** visible on focus at top-left, navy on white, 44px high; never `display:none`.
- **Responsive:** all widths.

### CMP-06 — Category card
**Used by:** PG-PUB-01, PG-PUB-03, PG-B2B-01 · **Kind:** S

- **Anatomy:** media (3:2), name, optional short descriptor, optional product count only if real.
- **Variants:** storefront, featured (larger), B2B range (no price).
- **States:** default, hover/focus (image scale ≤1.02), unavailable/hidden (not rendered).
- **Behaviour:** one link wrapping the card; no nested actions. Hidden categories never render. Missing image uses a branded fallback tile, not a stock photo.
- **Props:** `category: { name: string; href: string; image?: MediaAsset; description?: string }`, `size?: "default" | "featured"`.
- **A11y:** link name = category name; image alt describes the category; no "click here"; focus ring around the whole card.
- **Responsive:** 2-up <640, 3-up 640–1023, 5-up ≥1024 on the homepage; catalogue uses its own grid.

### CMP-07 — Product card
**Used by:** PG-PUB-01–05, PG-B2B-04 (variant CMP-77) · **Kind:** S

- **Anatomy:** media 4:5, badges (max 2), name (2-line clamp), variant hint, price, eggless marker, availability note when unavailable.
- **Variants:** `grid`, `featured`, `compact` (related rail), `quote-only` (no price, "Quote required").
- **States:** default, hover/focus, price-range, unavailable, quote-only, image-fallback, pending navigation.
- **Behaviour:** whole card is one link; hover only enhances. Price is the real selected/default variant price or a genuine range. No strikethrough, countdown or stars. Quote-only items never show add-to-cart.
- **Props:** `product: { name: string; href: string; image?: MediaAsset; price?: PriceModel; badges?: BadgeModel[]; available: boolean; quoteOnly?: boolean }`, `priority?: boolean`, `variant?: "grid" | "featured" | "compact"`.
- **A11y:** single accessible name including product + price context; price is text, not image; badge text is part of the accessible name only when it changes meaning (eggless is useful; "New" is not read twice).
- **Responsive:** 2-up ≥400px on mobile, 1-up below 360 if text would truncate; 3-up ≥768; 4-up ≥1280. Image `sizes` must match the grid.

### CMP-08 — Product grid
**Used by:** PG-PUB-01–05, PG-B2B-04 · **Kind:** S

- **Anatomy:** `<ul>` of cards, optional heading, result count slot, empty slot.
- **Variants:** 2/3/4-up, related rail (4), B2B 3-up.
- **States:** default, loading (skeleton cards), empty, error, partial.
- **Behaviour:** stable column count per breakpoint; no masonry; no layout shift. Pagination or "load more" is outside the grid.
- **Props:** `products: ProductCardModel[]`, `columns?: 2 | 3 | 4`, `loading?: boolean`, `empty?: ReactNode`.
- **A11y:** list semantics; each card is a list item; loading region has `aria-busy` and a hidden "Loading products" label; empty state replaces the list, not appends to it.
- **Responsive:** defined in `docs/20` §5.

### CMP-09 — Product gallery
**Used by:** PG-PUB-05, PG-B2B-05 · **Kind:** C

- **Anatomy:** main image 4:5, thumbnail strip (max 8), counter, optional badge overlay, lightbox trigger.
- **Variants:** desktop vertical thumbs, mobile swipe/scroll with counter, B2B (no lifestyle-only shots).
- **States:** default, image loading, image error (fallback tile), single image (no controls), zoom open.
- **Behaviour:** selecting a thumb updates the main image without navigation; lightbox opens on click/Enter; arrow keys navigate; Escape closes and returns focus to the thumb. No auto-rotation. Mobile swipe is optional; buttons and counter are always present.
- **Props:** `images: MediaAsset[]`, `productName: string`, `priority?: boolean`, `badges?: BadgeModel[]`.
- **A11y:** thumbnails are buttons labelled "View image 2 of 5"; main image alt is informative; lightbox is a modal dialog with labelled image and controls; focus trapped and restored.
- **Responsive:** thumbs horizontal below the image <768px; vertical rail ≥1024px; lightbox full-screen on mobile.

### CMP-10 — Eggless indicator
**Used by:** cards, PDP, cart, B2B product · **Kind:** S

- **Anatomy:** small leaf/egg-with-slash icon + "100% eggless" text (badge) or inline text variant.
- **Variants:** `badge` (cards), `inline` (PDP/cart), `quiet` (metadata row).
- **States:** default only. It is a fact, not a filter or toggle.
- **Behaviour:** shown once per product context. Never claims allergen-free, vegan, dairy-free or "safe for" any medical condition. No tooltip-only explanation.
- **Props:** `variant?: "badge" | "inline" | "quiet"`, `label?: string` (default approved copy).
- **A11y:** icon is `aria-hidden`; text is real text; contrast navy on biscuit 6.8:1. Not announced repeatedly on every card unless part of the card name.
- **Responsive:** badge may collapse to icon + short text at <360px, never icon only.

### CMP-11 — Variant selector
**Used by:** PG-PUB-05, PG-B2B-05 · **Kind:** C

- **Anatomy:** fieldset/legend ("Size", "Flavour"), radio options as stacked rows or tiles, option label, price delta or price, availability state.
- **Variants:** radio cards (default), compact chips (≤4 short options), B2B pack selector.
- **States:** unselected, selected, disabled/unavailable, price-loading, error.
- **Behaviour:** selecting announces the updated price; unavailable combinations are disabled with a reason, not hidden silently. The URL may carry the variant for sharing only if the server validates it. Never auto-select an unavailable variant. Default selection only when a genuine default exists.
- **Props:** `label: string`, `name: string`, `options: { id: string; label: string; price?: PriceModel; disabled?: boolean; hint?: string }[]`, `value?: string`, `onChange: (id: string) => void`, `required?: boolean`.
- **A11y:** native radios or a radiogroup with roving tabindex; `aria-describedby` for hints; price updates in a polite live region; error linked to the group.
- **Responsive:** full-width rows; 2-column tiles only when labels are short and targets ≥44px.

### CMP-12 — Price display
**Used by:** all commerce pages · **Kind:** S

- **Anatomy:** currency symbol, integer grouping, optional qualifier, optional source label, optional "From" prefix, optional unavailable text.
- **Variants:** `sm` (card), `md` (default), `lg` (PDP), `total` (checkout), `b2b` (source label), `range`.
- **States:** resolved, range, unavailable, loading (skeleton width reserved), error (never ₹0).
- **Behaviour:** formats with `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: … })`; decimals only when the server supplies paise that must be shown. The B2B source label is shown when the server returns it under the confirmed precedence (active override > applicable tier > base wholesale, no stacking). No client-side arithmetic for the payable total.
- **Props:** `price?: PriceModel`, `size?: "sm" | "md" | "lg" | "total"`, `unavailableLabel?: string`, `showSource?: boolean`.
- **A11y:** reads as "1,250 rupees", not "₹1,250" character by character where the screen reader handles currency; no price conveyed only by position; loading state announced once.
- **Responsive:** `total` may wrap; never truncate with ellipsis.

### CMP-13 — Quantity selector
**Used by:** PG-PUB-05, PG-B2C-01, PG-B2B-05/06 · **Kind:** C

- **Anatomy:** minus button, numeric input, plus button, optional unit label, helper text (MOQ/step/max).
- **Variants:** storefront, cart, B2B, admin table (compact).
- **States:** default, focused, min, max, invalid, pending, disabled, out-of-stock.
- **Behaviour:** min 1 unless a real MOQ exists; step from server config; typing is allowed and validated on blur/submit; plus/minus clamp and announce. Cart updates are optimistic with a pending state and revert on failure. B2B violations show the next valid quantity and never silently round.
- **Props:** `value: number`, `min?: number`, `max?: number`, `step?: number`, `onChange: (value: number) => void`, `pending?: boolean`, `label: string`, `helper?: string`.
- **A11y:** input has a label (product-specific in lists); buttons named "Decrease quantity" and "Increase quantity"; `inputMode="numeric"`; `aria-valuemin/max` only for a true spinbutton; errors linked.
- **Responsive:** 44px buttons, 48px input; never narrower than 120px total.

### CMP-14 — Filter rail
**Used by:** PG-PUB-02/03/04, PG-B2B-04 · **Kind:** H

- **Anatomy:** groups (category, availability, price if real), each with legend, options, counts only if real; clear-all; applied group state.
- **Variants:** desktop rail (sticky), mobile bottom sheet.
- **States:** default, expanded, applied, disabled option, loading facets, error.
- **Behaviour:** changes update URL; filters combine with AND across groups, OR within a group (unless specified). Counts must come from the server and match results. No filter that always yields zero unless labelled. Applying on mobile is explicit; desktop may apply immediately with a pending grid.
- **Props:** `groups: FilterGroup[]`, `value: Record<string, string[]>`, `onChange`, `onClear`, `loading?: boolean`.
- **A11y:** `fieldset`/`legend` per group; checkboxes native; applied count announced; bottom sheet is a modal dialog with Apply/Clear and focus return.
- **Responsive:** rail 240px ≥1024px; drawer/sheet below.

### CMP-15 — Filter chip
**Used by:** PG-PUB-02–04 · **Kind:** C

- **Anatomy:** label + value + remove button.
- **States:** default, focus, removing.
- **Behaviour:** removes one filter and updates results; "Clear all" is separate. The chip label includes the group where ambiguity exists ("Category: Cakes").
- **Props:** `label: string`, `onRemove: () => void`.
- **A11y:** remove button name "Remove filter Category: Cakes"; chip group has a label; removal announced with the new result count.
- **Responsive:** wraps, never horizontal-scroll-only.

### CMP-16 — Sort control
**Used by:** PG-PUB-02–04, PG-B2B-04 · **Kind:** C

- **Anatomy:** visible label ("Sort"), native select or listbox.
- **Variants:** native select (default), compact toolbar.
- **States:** default, open, changed, disabled while loading.
- **Behaviour:** options are approved server-supported sorts only (newest, price asc/desc, name). No "popular" without data. Changing updates URL and results; keeps scroll position at the top of results.
- **Props:** `value: string`, `options: SelectOption[]`, `onChange`.
- **A11y:** labelled control; change announced with result count; no icon-only sort.
- **Responsive:** full-width in the mobile toolbar.

### CMP-17 — Pagination
**Used by:** lists and catalogues · **Kind:** S

- **Anatomy:** previous, page numbers (windowed), next, range text, optional page-size.
- **Variants:** numbered (storefront/admin), load-more (only where SEO allows).
- **States:** first, middle, last, loading, disabled.
- **Behaviour:** real links for SEO where indexable; preserves filters; no infinite scroll. Range text "{from}–{to} of {total}" uses the server total.
- **Props:** `page: number`, `pageCount: number`, `total: number`, `pageSize: number`, `buildHref: (page: number) => string`.
- **A11y:** `<nav aria-label="Pagination">`; current page `aria-current="page"`; disabled prev/next are not links; range announced.
- **Responsive:** numbers collapse to prev/next + "Page 2 of 7" below 640px.

### CMP-18 — Breadcrumbs
**Used by:** PG-PUB-03/05/06/09–11/13, PG-B2B-04/05/07/09/10/13, PG-ADM-* · **Kind:** S

- **Anatomy:** nav, ordered list, links, separator, current page.
- **States:** default, truncated middle on mobile.
- **Behaviour:** max 4 levels; current page is text, not a link; middle items collapse to "…" only if a disclosure gives access.
- **Props:** `items: { label: string; href?: string }[]`.
- **A11y:** `aria-label="Breadcrumb"`; separator `aria-hidden`; current `aria-current="page"`.
- **Responsive:** single line with wrapping or middle truncation; no horizontal scroll.

### CMP-19 — Availability note
**Used by:** PG-PUB-05, PG-B2C-01, PG-B2B-05/06 · **Kind:** S

- **Anatomy:** icon + text ("Available", "Currently unavailable", "Available to order for your selected date" only if verified).
- **Variants:** available, unavailable, made-to-order (only if configured), low-stock (only if a real model exists).
- **States:** default, loading, error.
- **Behaviour:** no invented counts or urgency. If availability fails to load, show "Availability unknown" and disable purchase rather than assuming available.
- **Props:** `state: "available" | "unavailable" | "unknown"`, `detail?: string`.
- **A11y:** text + icon; not colour only; announced if it changes after variant selection.
- **Responsive:** inline on desktop, block below price on mobile.

### CMP-20 — Add-to-cart control
**Used by:** PG-PUB-05, PG-B2C-01 · **Kind:** C

- **Anatomy:** primary button (price optional), pending spinner, inline error region, success announcement.
- **Variants:** PDP full, sticky mobile bar, compact card action (single-variant only).
- **States:** disabled (no variant), enabled, pending, success, error, unavailable, sold-out.
- **Behaviour:** submits product/variant/quantity to the server; never trusts the client price. On success, updates the cart count and shows a non-blocking confirmation with "View cart". On failure, keeps selection and shows a retry. No "Buy now" in P0.
- **Props:** `productId: string`, `variantId?: string`, `quantity: number`, `disabledReason?: string`, `onAdded?: () => void`.
- **A11y:** disabled button has a described reason; pending uses `aria-busy`; success announced politely; error linked to the button; sticky bar does not duplicate the same accessible name without context (include product name).
- **Responsive:** full-width in the mobile purchase panel and sticky bar; auto width ≥768px.

### CMP-20b — Add-to-bulk-cart control
**Used by:** PG-B2B-05/06 · **Kind:** C

- Same as CMP-20 plus B2B-specific states: `below-moq`, `step-invalid`, `price-pending`, `must-quote`.
- **Behaviour:** validates MOQ/step before submit; server revalidates. If no server-resolved price is available, add is disabled with a contact/quote path. Never applies a client-side tier or override price; source labels follow confirmed precedence.
- **Props:** `productId`, `variantId?`, `quantity`, `moq?`, `step?`, `priceState: "resolved" | "base_only" | "missing"`, `disabledReason?`.
- **A11y:** MOQ/step hint is programmatically associated; violation message includes the next valid quantity.
- **Responsive:** full-width mobile; sticky bar mirrors price + action.

### CMP-21 — Cart line
**Used by:** PG-B2C-01 · **Kind:** H

- **Anatomy:** image 96–112px, name link, variant, unit price, quantity (CMP-13), line total, remove, availability/price warning slot.
- **Variants:** default, compact (summary), unavailable, price-changed, pending.
- **States:** default, updating, removed (undo), error, unavailable, price changed.
- **Behaviour:** quantity updates are debounced/optimistic with server reconciliation; remove is immediate with undo where feasible. Price change requires acknowledgement before checkout. Line total comes from the server.
- **Props:** `line: { id: string; name: string; href: string; image?: MediaAsset; variantLabel?: string; unitPrice: PriceModel; quantity: number; lineTotal: PriceModel; available: boolean; issue?: "price_changed" | "unavailable" }`, `onQuantityChange`, `onRemove`.
- **A11y:** labelled group named by the product; quantity label includes the product; remove announces the updated cart; price change warning uses text.
- **Responsive:** desktop row; mobile image left + stacked details; totals never clipped.

### CMP-21b — B2B cart line
**Used by:** PG-B2B-06 · **Kind:** H

- **Anatomy:** product/pack, applied unit price + source, quantity + MOQ/step, line total, remove, issue row.
- **Variants:** resolved, base-only, missing price, unavailable, below MOQ.
- **States:** as CMP-21 plus `invalid-quantity`.
- **Behaviour:** shows the applied price source only when approved; otherwise base wholesale + pending notice. Checkout blocked while invalid. No price is ever estimated in the browser.
- **Props:** same as CMP-21 plus `moq?`, `step?`, `priceSource?`, `priceState`.
- **A11y:** source label is text; violations linked; "Minimum order {n} units" is read with the quantity input.
- **Responsive:** stacked card <1024px; table row ≥1024px.

### CMP-22 — Cart / order summary
**Used by:** PG-B2C-01–03, PG-B2B-06/07 · **Kind:** H

- **Anatomy:** heading, line-count link, subtotal, delivery, tax (conditional), discount (never in P0), total, notes, primary action slot, trust note.
- **Variants:** cart, checkout (collapsible mobile), B2B (business context).
- **States:** default, loading, price-changed, incomplete, empty.
- **Behaviour:** totals are server-rendered; delivery shows "Calculated at checkout" until a method/slot exists; tax row only when configured. Total changes are announced, not flashed. Sticky on desktop checkout; collapsible on mobile.
- **Props:** `subtotal?: Money`, `delivery?: Money | null`, `tax?: Money | null`, `total?: Money`, `lineCount: number`, `children?: ReactNode`, `collapsible?: boolean`.
- **A11y:** labelled region; total is a definition list; changes polite; collapsed state has `aria-expanded`.
- **Responsive:** sticky rail ≥1024px; summary above the form on mobile, collapsible; action bar remains separate.

### CMP-23 — Checkout form
**Used by:** PG-B2C-02 · **Kind:** C

- **Anatomy:** step heading, fieldsets, contact fields, delivery method, address slot, notes, error summary, continue action.
- **Variants:** step 1, step 3 review (read-only summary), guest/account banner.
- **States:** idle, validating, pending, field-error, form-error, blocked (out of area/no configuration).
- **Behaviour:** validates on blur and submit; server errors map to fields; preserves input; blocks progress on invalid. No account requirement implied. Review step restates every commitment.
- **Props:** `step: 1 | 3`, `defaultValues`, `serviceability`, `onSubmit`, `pending`, `errors`.
- **A11y:** one `h2` per step, focused on entry; error summary first; fieldsets/legends; `autocomplete`; no time limits.
- **Responsive:** single column <768px; two columns only for short pairs ≥768px.

### CMP-24 — Address form
**Used by:** PG-B2C-02, PG-B2B-07 · **Kind:** C

- **Anatomy:** recipient, phone, line 1, line 2 (optional), landmark (optional), city, state select, PIN, country (fixed India unless approved), serviceability message.
- **Variants:** B2C, B2B (business address default).
- **States:** default, validating PIN, serviceable, not serviceable, saved-address selection (if accounts), error.
- **Behaviour:** PIN triggers server serviceability; no auto-detect without consent; changing address invalidates the chosen slot; saved addresses are only used if the optional account feature is enabled.
- **Props:** `value: AddressInput`, `onChange`, `serviceability?: "unknown" | "checking" | "serviceable" | "not_serviceable"`, `errors`, `savedAddresses?`.
- **A11y:** labelled fields; `autocomplete` tokens; state native select; error summary links; "not serviceable" announced.
- **Responsive:** single column; PIN/state pair only ≥768px.

### CMP-25 — Stepper
**Used by:** PG-B2C-02/03, PG-B2B-02/07 · **Kind:** S

- **Anatomy:** ordered list of steps, index or check, label, current state, optional link.
- **Variants:** horizontal labelled (desktop), compact "Step 2 of 3" (mobile), business application.
- **States:** completed, current, upcoming, error, disabled.
- **Behaviour:** completed steps are links only when revisiting is safe; current is not a link; no colour-only state. Does not imply a time estimate.
- **Props:** `steps: { id: string; label: string; href?: string; state: "complete" | "current" | "upcoming" | "error" }[]`, `current: number`.
- **A11y:** `aria-current="step"`; visible text states; progress announced once on change; not a tablist.
- **Responsive:** labels visible ≥768px; compact text + progress bar below.

### CMP-26 — Delivery date selector
**Used by:** PG-B2C-03, PG-B2B-07 · **Kind:** C

- **Anatomy:** radiogroup of date tiles (full weekday, day, month), availability, optional fee, "no dates" panel.
- **Variants:** 7-column desktop, 2-column mobile, pickup dates.
- **States:** unselected, selected, disabled with reason, loading, none available, error.
- **Behaviour:** only server-configured dates are rendered; no month calendar with invented availability; disabled dates explain why; changing date reloads slots and clears an invalid slot.
- **Props:** `dates: { date: string; label: string; disabled?: boolean; reason?: string }[]`, `value?: string`, `onChange`, `loading?: boolean`.
- **A11y:** real radios in a fieldset; accessible name includes the full date; disabled uses `aria-disabled` + reason text; arrow keys move; selection announced.
- **Responsive:** 2 columns <640, 4 at 640–1023, 7 ≥1024; 56px tile height.

### CMP-27 — Delivery slot selector
**Used by:** PG-B2C-03, PG-B2B-07 · **Kind:** C

- **Anatomy:** radio rows: window, fee if configured, cutoff/availability note; empty panel.
- **Variants:** delivery, pickup.
- **States:** unselected, selected, disabled, sold-out (only with real capacity), loading, error, stale.
- **Behaviour:** selection is revalidated on continue; an expired slot is cleared with an explanation, never substituted. No "only X left" unless capacity is approved.
- **Props:** `slots: { id: string; label: string; fee?: Money; disabled?: boolean; reason?: string }[]`, `value?: string`, `onChange`, `loading?`.
- **A11y:** fieldset/legend; each row's name includes window and fee; disabled reason associated; error announced.
- **Responsive:** full-width rows ≥52px; no two-column slots on mobile.

### CMP-28 — Order line summary
**Used by:** checkout review, confirmation, order detail · **Kind:** S

- **Anatomy:** name, variant, quantity, unit price, line total, optional thumbnail.
- **Variants:** compact (summary), full (document), snapshot (immutable order).
- **States:** default only; unavailable/price-change indicators belong to the live cart, not a placed order.
- **Behaviour:** renders server snapshots verbatim for placed orders; never recalculates historical totals.
- **Props:** `name`, `variantLabel?`, `quantity`, `unitPrice: Money`, `lineTotal: Money`, `image?`.
- **A11y:** structured list/table row; quantity read as "2 ×"; totals aligned but labelled.
- **Responsive:** stacked with labels <640px; table row ≥640px.

### CMP-29 — Delivery method selector
**Used by:** PG-B2C-02 · **Kind:** C

- **Anatomy:** radio group: delivery / pickup, description, fee/availability note.
- **Variants:** delivery + pickup, delivery only, pickup only.
- **States:** default, selected, disabled with reason, unavailable.
- **Behaviour:** only admin-enabled methods render; changing method changes the address requirement and slot set; never invents a fee.
- **Props:** `methods: { id: "delivery" | "pickup"; label: string; description?: string; fee?: Money; disabled?: boolean; reason?: string }[]`, `value?`, `onChange`.
- **A11y:** fieldset/legend; fee/description associated; selection announced.
- **Responsive:** stacked rows full width.

### CMP-30 — Payment handoff panel
**Used by:** PG-B2C-02, PG-B2B-07 · **Kind:** C

- **Anatomy:** provider name (only when configured), amount, "Pay securely" action, pending state, return/processing state, failure state, support link.
- **Variants:** ready, opening provider, processing return, failed, cancelled, unavailable.
- **States:** all of the above plus disabled when checkout invalid.
- **Behaviour:** creates an idempotent payment attempt server-side before redirect; never collects card data in BAKINFY UI; on return, shows "Confirming payment" until webhook/verification resolves; retry creates a new attempt without duplicating the order.
- **Props:** `amount?: Money`, `providerReady: boolean`, `pending`, `state`, `onPay`, `onRetry`, `supportHref`.
- **A11y:** amount and provider stated in text; pending `aria-busy`; failure is an alert with a recovery action; focus moves to the status on return.
- **Responsive:** full-width action; provider modal/iframe must remain keyboard-accessible and have a visible exit.

## 4. Editorial, content and feedback components

### CMP-31 — Announcement strip
**Used by:** PG-PUB-01 · **Kind:** C

- **Anatomy:** short text, optional link, dismiss button, navy background.
- **Variants:** info, campaign (only with approved copy), service notice.
- **States:** visible, dismissed (stored for the session), hidden when unconfigured.
- **Behaviour:** admin-managed; no countdown; one line at desktop, max two at mobile; dismissal is remembered for the session only. Never used for consent.
- **Props:** `message: string`, `href?: string`, `dismissible?: boolean`, `tone?: "info" | "notice"`.
- **A11y:** labelled region; dismiss button named "Dismiss announcement"; text contrast ≥4.5:1; does not steal focus.
- **Responsive:** 40px desktop, auto height mobile, text truncation prohibited (wrap instead).

### CMP-32 — Editorial band
**Used by:** PG-PUB-01/09/10, PG-B2B-01 · **Kind:** S

- **Anatomy:** media slot (3:2/4:5/16:9), eyebrow, heading, body, CTA slot; image left/right variants.
- **Variants:** `split`, `full-bleed-image-with-text-below`, `inverse` (navy), `compact`.
- **States:** default, missing media (text-only layout), image error.
- **Behaviour:** asymmetric 5/7 or 6/6 composition; text never over a busy image without a scrim; one CTA. Content comes from `homepage_sections` or `content_pages`.
- **Props:** `eyebrow?`, `heading`, `body?`, `media?`, `cta?`, `align?: "left" | "right"`, `tone?: "ivory" | "navy"`.
- **A11y:** heading level supplied by the page (h2 by default); image alt required or empty if decorative; CTA is a link; contrast checked for inverse.
- **Responsive:** stacks text then media <768px; never reverses reading order.

### CMP-33 — Fact strip
**Used by:** PG-PUB-01 · **Kind:** S

- **Anatomy:** 2–4 short facts separated by hairlines, optional icon.
- **Variants:** rule-separated, stacked.
- **States:** default only.
- **Behaviour:** only approved facts (100% eggless, baked in Varanasi, one central kitchen). No icons implying certification.
- **Props:** `facts: { label: string; icon?: IconName }[]`.
- **A11y:** list semantics; icons decorative; no marquee.
- **Responsive:** 3-up ≥768px; stack or 2-up <640px.

### CMP-34 — Footer
**Used by:** storefront/business pages · **Kind:** S

- **Anatomy:** brand line, four link groups (Shop, Help, Business, Brand), policy links, contact only when verified, social only when they exist, copyright, optional newsletter (not P0).
- **Variants:** full storefront, slim business, minimal checkout.
- **States:** default only.
- **Behaviour:** no dead links; unpublished policy links are omitted or labelled; no fake address/phone; no newsletter form in P0.
- **Props:** `groups: { title: string; links: NavItem[] }[]`, `variant`, `contact?: ContactDetails`.
- **A11y:** `<footer>` landmark; nav labels per group; link text descriptive; contrast on navy/ivory verified.
- **Responsive:** 4 columns ≥1024, 2 columns 640–1023, accordion or stacked <640.

### CMP-35 — Section heading
**Used by:** storefront/business sections · **Kind:** S

- **Anatomy:** optional eyebrow, heading, optional intro (65ch), optional trailing link.
- **Variants:** `editorial` (display), `compact` (h3), `inverse`, `with-link`.
- **States:** default only.
- **Behaviour:** one heading level below the page h1; the trailing link is aligned with the heading on desktop and below on mobile.
- **Props:** `eyebrow?`, `title`, `intro?`, `level?: 2 | 3`, `href?`, `linkLabel?`, `tone?`.
- **A11y:** renders the correct heading element; no heading used only for size; link label is descriptive ("View all cakes", not "View all").
- **Responsive:** trailing link moves below at <768px.

### CMP-36 — Empty state
**Used by:** all lists, cart, quotes, admin · **Kind:** S

- **Anatomy:** icon, title, one-sentence explanation, primary action, optional secondary link.
- **Variants:** first-use, filtered-empty, no-results, permission-safe, error-adjacent.
- **States:** default only; not a substitute for an error.
- **Behaviour:** preserves filter context in the message; offers a safe next action; never suggests unpublished products or fake data.
- **Props:** `icon?`, `title`, `body`, `action?: { label: string; href?: string; onClick?: () => void }`, `secondary?`.
- **A11y:** heading level fits the page; action is a link or button correctly; icon decorative.
- **Responsive:** centred max 420px, left-aligned in admin tables.

### CMP-37 — No-results suggestions
**Used by:** PG-PUB-04 · **Kind:** S

- **Anatomy:** query echo, spelling hint (only if real), category links, browse-all action.
- **Variants:** no results, query too short, search unavailable.
- **States:** default, rate-limited.
- **Behaviour:** suggests only visible categories; does not invent "did you mean" without a service; never exposes B2B-only products.
- **Props:** `query: string`, `suggestions: NavItem[]`, `onClear`.
- **A11y:** heading focused after submit; suggestions are links; query is text-escaped.
- **Responsive:** stacked links.

### CMP-38 — Accordion
**Used by:** PG-PUB-05/06/12, PG-B2B-01/05, PG-ADM-13 · **Kind:** C

- **Anatomy:** list of items; each has a button header (h3 wrapper), panel region, optional icon.
- **Variants:** single-open (FAQ), multi-open (product details), bordered/borderless.
- **States:** collapsed, expanded, focus, disabled, loading (rare).
- **Behaviour:** button toggles with `aria-expanded`; panel labelled by button; optional single-open mode; deep link hash may open an item; no content hidden from search engines if it is policy/FAQ copy.
- **Props:** `items: { id: string; title: string; content: ReactNode; defaultOpen?: boolean; disabled?: boolean }[]`, `allowMultiple?: boolean`.
- **A11y:** native buttons; no `div` click handlers; keyboard Enter/Space; focus stays on the header; reduced motion respected.
- **Responsive:** full width; 44px header minimum.

### CMP-39 — Image lightbox
**Used by:** PG-PUB-05, PG-B2B-05 · **Kind:** C

- **Anatomy:** modal, image, caption, close, previous/next, counter.
- **States:** open, loading, error, single-image (no nav).
- **Behaviour:** opens from a gallery image; arrow keys/buttons navigate; Escape closes; background inert; no pinch-zoom requirement but browser zoom works; no autoplay.
- **Props:** `images: MediaAsset[]`, `index: number`, `open: boolean`, `onClose`, `onIndexChange`.
- **A11y:** `role="dialog"` `aria-modal`; labelled by the current image alt/caption; focus trap; restore to trigger; controls named.
- **Responsive:** full-screen with safe-area padding on mobile.

### CMP-40 — Process steps
**Used by:** PG-PUB-06, PG-PUB-10, PG-B2B-01 · **Kind:** S

- **Anatomy:** ordered list of 3–4 steps: number, title, short body, optional link.
- **Variants:** horizontal (desktop), vertical (mobile), read-only editorial.
- **States:** default; current step only when used as a status (use CMP-25 instead for progress).
- **Behaviour:** describes a process, not a promise of timing; numbers are decorative sequence labels, not dates.
- **Props:** `steps: { title: string; body?: string; href?: string }[]`, `variant?: "horizontal" | "vertical"`.
- **A11y:** `<ol>`; numbers `aria-hidden` if the list order already conveys sequence? Keep visible text; headings per step.
- **Responsive:** vertical below 768px; no horizontal scrolling timeline.

### CMP-41 — Custom cake enquiry form
**Used by:** PG-PUB-06 · **Kind:** C

- **Anatomy:** grouped fields (contact, event, cake, notes, upload, consent), error summary, submit.
- **Variants:** standard, enquiries-closed.
- **States:** idle, validating, pending, field-error, server-error, success (page state), rate-limited.
- **Behaviour:** submits once with idempotency; preserves input on failure; options come from configuration; no price/deposit/lead-time promise; upload optional and validated.
- **Props:** `fieldConfig`, `defaultValues?`, `onSubmit`, `pending`, `errors`, `closed?: { reason: string }`.
- **A11y:** fieldsets/legends; required in text; error summary focused; file upload labelled; date hint; counter associated; success announced on the next page.
- **Responsive:** single column; 52px controls; no sticky submit.

### CMP-42 — Date field
**Used by:** PG-PUB-06, PG-PUB-08, PG-ADM-11/14 · **Kind:** C

- **Anatomy:** label, native date input or three-part input, format hint, min/max, error.
- **Variants:** native (default), date-with-time (admin), read-only display.
- **States:** default, focused, invalid, out-of-range, disabled, read-only.
- **Behaviour:** uses native date input where possible; min/max from configuration; accepts keyboard entry; never silently corrects an invalid date; timezone stated where ambiguity matters.
- **Props:** `value?`, `min?`, `max?`, `onChange`, `label`, `hint?`, `error?`, `required?`.
- **A11y:** visible format hint; `aria-describedby`; error linked; no date-picker-only interaction; 44px target.
- **Responsive:** full width; native picker on mobile.

### CMP-43 — Textarea with counter
**Used by:** PG-PUB-06, PG-PUB-11, PG-ADM-11 · **Kind:** C

- **Anatomy:** label, textarea, helper, counter (only near limit), error.
- **Variants:** short (notes), long (design brief), admin internal note.
- **States:** default, focused, near-limit, at-limit, over-limit, error, read-only.
- **Behaviour:** counts characters consistently (Unicode code points); blocks over-limit on submit; does not auto-truncate pasted text silently.
- **Props:** `value`, `onChange`, `maxLength`, `rows?`, `label`, `hint?`, `error?`.
- **A11y:** counter `aria-live="polite"` but only updates near the limit; max length described; error linked.
- **Responsive:** full width; min-height 120px.

### CMP-44 — File upload
**Used by:** PG-PUB-06, PG-ADM-04/13/14, PG-B2B-11 · **Kind:** C

- **Anatomy:** label, choose-file button, accepted formats/size, drop zone (optional), file row with name/size, progress, remove, retry.
- **Variants:** single image, multiple media, document (only where approved), reference image.
- **States:** empty, drag-over, selected, uploading, uploaded, invalid type, too large, failed, removed.
- **Behaviour:** validates client-side for UX and server-side for truth; signed upload URL; no file executed; image preview only for images; one file in P0 custom-cake reference.
- **Props:** `accept: string[]`, `maxBytes: number`, `multiple?: boolean`, `value?: UploadedFile[]`, `onUpload`, `onRemove`, `disabled?`.
- **A11y:** button is a real button; drag-and-drop is optional; filename and status announced; errors linked; keyboard can complete upload.
- **Responsive:** full width; drop zone height 120–160px.

### CMP-45 — Context panel
**Used by:** PG-PUB-06, PG-PUB-11, PG-B2B-02 · **Kind:** S

- **Anatomy:** heading, 2–4 short points, optional link, optional "what you'll need" list.
- **Variants:** sticky sidebar, inline info, quiet note.
- **States:** default only.
- **Behaviour:** explains process or requirements; never contains invented timelines, fees or promises.
- **Props:** `title`, `items: string[]`, `link?`, `tone?: "ivory" | "navy"`.
- **A11y:** heading level; list semantics; contrast checked.
- **Responsive:** sticky only ≥1024px; becomes a normal block below the form on mobile.

### CMP-46 — Status panel
**Used by:** PG-PUB-07/08, PG-B2B-03/12, PG-B2C-04/07/10, PG-ADM-* · **Kind:** S

- **Anatomy:** icon, title, one-sentence explanation, status chip, optional reference, optional action.
- **Variants:** success, pending, failed, neutral, warning, restricted.
- **States:** default, loading, stale.
- **Behaviour:** reflects the server status exactly; no optimistic success; payment pending says pending; failure says failure and offers recovery; never combines payment and fulfilment into one status.
- **Props:** `status: StatusModel`, `title`, `body?`, `reference?`, `action?`, `secondaryAction?`.
- **A11y:** `role="status"` on load for non-error; `role="alert"` only for failure requiring action; heading focused on navigation; icon decorative.
- **Responsive:** full width; actions stack.

### CMP-47 — Summary list
**Used by:** confirmations, reviews, admin records · **Kind:** S

- **Anatomy:** definition list of label/value pairs, optional edit link per group.
- **Variants:** two-column, stacked, with-edit.
- **States:** default, missing value ("Not recorded"), loading.
- **Behaviour:** values come from the server; missing data is labelled, never blank; edit links are explicit.
- **Props:** `items: { label: string; value: ReactNode; href?: string }[]`, `columns?: 1 | 2`.
- **A11y:** `<dl>`; labels are not placeholders; edit link names the group ("Edit delivery address").
- **Responsive:** 1 column <768px.

### CMP-48 — Reference with copy
**Used by:** PG-PUB-08, PG-B2C-10, confirmation, order detail, audit · **Kind:** C

- **Anatomy:** mono reference, copy button, optional label, copy confirmation.
- **Variants:** inline, block, admin compact.
- **States:** default, copied, copy-failed (permissions), loading.
- **Behaviour:** copies the exact string; never normalises characters; confirmation lasts 2s; clipboard failure falls back to selecting the text.
- **Props:** `value: string`, `label?: string`, `size?: "sm" | "md"`.
- **A11y:** `aria-live` confirmation; button name includes the reference; text selectable; no ellipsis.
- **Responsive:** wraps; mono size 14px minimum.

### CMP-49 — Next-steps list
**Used by:** PG-PUB-07, PG-B2B-03 · **Kind:** S

- **Anatomy:** ordered or unordered list of 2–4 next steps with optional links.
- **Variants:** customer, business, admin.
- **States:** default only.
- **Behaviour:** contains no invented timeline or promise; links only to implemented routes; "we will contact you" is allowed only as a process statement, not a time commitment.
- **Props:** `items: { text: string; href?: string }[]`.
- **A11y:** list semantics; links descriptive.
- **Responsive:** stacked.

### CMP-50 — Quote document
**Used by:** PG-PUB-08, PG-B2C-10, PG-B2B-12 · **Kind:** S

- **Anatomy:** document header (brand, "Quotation", reference, status, issued/valid-until), customer/business block, event block, lines, terms, totals, footer note.
- **Variants:** B2C custom cake, B2B wholesale, guest secure link, account quote, read-only/expired/accepted.
- **States:** submitted, under_review, needs_information, quoted, accepted, declined, expired, withdrawn, converted_to_order, loading, error.
- **Behaviour:** renders a server snapshot; totals are not recalculated; terms are versioned; print-friendly; no payment or deposit in P0.
- **Props:** `quote: QuoteDocumentModel`, `state`, `actions?: ReactNode`.
- **A11y:** document headings; table caption; `<time>` for dates; status text; print styles.
- **Responsive:** lines stack; totals stay aligned; no horizontal scroll for the total.

### CMP-51 — Quote / order line table
**Used by:** PG-PUB-08, PG-B2C-10, PG-B2B-12, PG-ADM-07/11 · **Kind:** S

- **Anatomy:** caption, columns: description, quantity, unit price, line total; optional tax/source.
- **Variants:** read-only document, editable admin builder, snapshot.
- **States:** default, empty, loading, error, invalid row (editor).
- **Behaviour:** read-only rows render snapshots; editor rows validate quantity/price and show line totals; never recompute a placed order.
- **Props:** `lines: LineModel[]`, `editable?: boolean`, `onChange?`, `caption`.
- **A11y:** real table, scoped headers, caption; inputs labelled per line; totals right-aligned and labelled.
- **Responsive:** table ≥768px; stacked definition rows <768px with explicit labels.

### CMP-52 — Accept / decline bar
**Used by:** PG-PUB-08, PG-B2C-10, PG-B2B-12 · **Kind:** C

- **Anatomy:** total/validity summary, accept primary, decline secondary, help link.
- **Variants:** sticky desktop, fixed mobile, disabled/expired.
- **States:** idle, pending, accepted, declined, expired, withdrawn, converted, error, unauthorised.
- **Behaviour:** visible only after authorisation (recipient verification or account/business membership) and only when the quote is `quoted` and unexpired. Accept opens CMP-53 naming the amount and consequence; decline asks for an optional reason; both are idempotent; acceptance is not payment; no countdown.
- **Props:** `total?: Money`, `validUntil?: string`, `canAct: boolean`, `reason?: string`, `onAccept`, `onDecline`, `pending`.
- **A11y:** group labelled; disabled reason visible; after action, focus moves to the new status heading.
- **Responsive:** full-width buttons; sticky above the safe area.

### CMP-53 — Confirmation dialog
**Used by:** all destructive/financial actions · **Kind:** C

- **Anatomy:** scrim, dialog, title, description, consequence list, optional reason field, cancel, confirm.
- **Variants:** neutral confirm, destructive, financial, publish, status transition.
- **States:** open, pending, error, closed.
- **Behaviour:** focus trap; Escape cancels unless pending; confirm disabled until required reason present; double-submit blocked; result announced outside the dialog.
- **Props:** `open`, `title`, `description`, `confirmLabel`, `tone?: "default" | "destructive"`, `requireReason?: boolean`, `reasonOptions?`, `onConfirm(reason?)`, `onCancel`, `pending`, `error?`.
- **A11y:** `role="alertdialog"` for destructive, `dialog` otherwise; labelled/described; focus to cancel or title; return focus; reason label visible.
- **Responsive:** max-width 400/560; full-width sheet <480px with safe-area padding.

### CMP-54 — Pull quote
**Used by:** PG-PUB-09/10 · **Kind:** S

- **Anatomy:** blockquote, optional cite, decorative gold rule.
- **Variants:** editorial, inverse.
- **States:** default only.
- **Behaviour:** approved copy only; no attributed quote unless the person and wording are approved.
- **Props:** `quote: string`, `cite?: string`, `tone?`.
- **A11y:** `<blockquote>` + `<cite>`; decorative rule hidden.
- **Responsive:** full width, 24–32px type.

### CMP-55 — Value card
**Used by:** PG-PUB-09 · **Kind:** S

- **Anatomy:** small icon or number, title, 1–2 sentence body.
- **Variants:** 3-up, stacked.
- **States:** default only.
- **Behaviour:** each value must be a verified statement; no generic "quality, passion, tradition" filler.
- **Props:** `title`, `body`, `icon?`.
- **A11y:** heading level; icon decorative.
- **Responsive:** 3-up ≥768, stacked below.

### CMP-56 — Contact form
**Used by:** PG-PUB-11 · **Kind:** C

- **Anatomy:** name, email, phone (optional), topic, order reference (optional), message, consent, submit.
- **Variants:** general, order support (prefilled reference), B2B enquiry.
- **States:** idle, validating, pending, success, error, rate-limited.
- **Behaviour:** topic options from configuration; no marketing opt-in required; success is a page state with a reference if the server provides one.
- **Props:** `topics`, `defaultReference?`, `onSubmit`, `pending`, `errors`, `success?`.
- **A11y:** labels, error summary, counter, success announcement; bot protection must not block keyboard/screen-reader users.
- **Responsive:** single column.

### CMP-57 — Topic navigation
**Used by:** PG-PUB-12 · **Kind:** C

- **Anatomy:** list of topic links, current topic, optional counts.
- **Variants:** sidebar, chip row.
- **States:** default, current, sticky.
- **Behaviour:** anchor links update the hash; no filtering that hides approved content from search; keyboard scrolls to the topic heading.
- **Props:** `topics: { id: string; label: string }[]`, `current?`.
- **A11y:** labelled nav; `aria-current="true"` for the section in view (optional); links are descriptive.
- **Responsive:** chip row wraps <1024px.

### CMP-58 — Prose with table of contents
**Used by:** PG-PUB-13 · **Kind:** H

- **Anatomy:** TOC nav (sticky), prose blocks (headings, paragraphs, lists, tables, callouts), last-updated.
- **Variants:** policy, about, kitchen.
- **States:** default, provisional/unpublished notice, loading, error.
- **Behaviour:** structured content only; headings generate anchors; TOC tracks sections; tables scroll with an affordance; no raw HTML from untrusted editors.
- **Props:** `blocks: ContentBlock[]`, `toc: TocItem[]`, `status?: "published" | "provisional"`.
- **A11y:** semantic headings; TOC labelled; skip-to-content; table headers; 68ch measure.
- **Responsive:** TOC collapses to a disclosure above the prose <1024px.

### CMP-59 — Last updated / status
**Used by:** PG-PUB-13, admin content · **Kind:** S

- **Anatomy:** `<time>` + label, optional status chip ("Provisional").
- **Variants:** public, admin, inline.
- **States:** default, unknown date.
- **Behaviour:** unknown date renders "Date not recorded", never today's date; provisional status is visible text.
- **Props:** `date?: string`, `status?: StatusModel`.
- **A11y:** `<time datetime>`; status text.
- **Responsive:** inline.

### CMP-60 — Inline alert
**Used by:** all surfaces · **Kind:** S

- **Anatomy:** icon, title, body, optional action, optional dismiss.
- **Variants:** info, success, warning, error, configuration, restricted.
- **States:** default, dismissed, pending action.
- **Behaviour:** critical errors also appear in the page body; dismiss only for non-critical; no alert for marketing.
- **Props:** `tone: StatusTone`, `title?`, `children`, `action?`, `dismissible?`, `onDismiss?`.
- **A11y:** `role="status"` or `role="alert"` based on urgency; icon decorative; action focusable; contrast on tint ≥4.5:1.
- **Responsive:** full width; action below text <640px.

## 5. Account, B2B and quote components

### CMP-61 — Secure payment note
**Used by:** checkout, admin payment panel · **Kind:** S

- **Anatomy:** lock icon, "Secure payment" label, provider name only if configured, one line about not storing card details.
- **Variants:** checkout, B2B, admin.
- **States:** default, provider unavailable (warning).
- **Behaviour:** no security badge images or unverifiable claims; no "100% secure" absolute.
- **Props:** `providerName?`, `tone?`.
- **A11y:** icon decorative; text readable; contrast.
- **Responsive:** inline.

### CMP-62 — Field group
**Used by:** checkout, application, enquiry, admin editors · **Kind:** S

- **Anatomy:** `fieldset`, `legend`, optional description, children, group error.
- **Variants:** default, two-column, bordered panel, disclosure.
- **States:** default, error, disabled.
- **Behaviour:** groups related fields semantically; group error appears once; no fieldset used only for spacing.
- **Props:** `legend`, `description?`, `error?`, `columns?: 1 | 2`, `children`.
- **A11y:** real `fieldset`/`legend`; error linked to the group; description associated.
- **Responsive:** 2 columns only ≥768px and only for short fields.

### CMP-63 — Order document
**Used by:** PG-B2C-04/07, PG-B2B-10, PG-ADM-07 · **Kind:** S

- **Anatomy:** header (reference, dates, channel), items, totals, delivery, notes, status panels slot, print footer.
- **Variants:** customer, business, admin, snapshot/print.
- **States:** default, loading, partial/error, redacted (permission).
- **Behaviour:** renders immutable snapshots; admin may see internal notes, customers never; totals are not recalculated; print hides actions.
- **Props:** `order: OrderDocumentModel`, `viewer: "customer" | "business" | "admin"`.
- **A11y:** document headings; table captions; `<time>`; labelled regions for payment/fulfilment.
- **Responsive:** stacked items; totals remain aligned.

### CMP-64 — Order status indicator
**Used by:** confirmations, lists, admin · **Kind:** S

- **Anatomy:** two labelled groups (Payment, Fulfilment), each a chip + text + optional detail.
- **Variants:** compact (table), full (detail), inline.
- **States:** each status; unknown/unavailable.
- **Behaviour:** never merges the two; never infers "completed" from payment; unknown is shown as "Unknown" with support, not guessed.
- **Props:** `payment: StatusModel`, `fulfilment: StatusModel`, `size?: "sm" | "md"`.
- **A11y:** group labels; chip text; no colour-only.
- **Responsive:** stacks; labels always visible.

### CMP-65 — Support panel
**Used by:** confirmation, order detail, business, errors · **Kind:** S

- **Anatomy:** heading, one line, contact link(s), hours only if approved, reference hint.
- **Variants:** storefront, business, admin.
- **States:** default, channels unavailable.
- **Behaviour:** only approved channels; no fake 24/7; prefill reference where safe.
- **Props:** `title?`, `channels: { label: string; href: string }[]`, `reference?`.
- **A11y:** links descriptive; no "click here".
- **Responsive:** stacked.

### CMP-66 — Account navigation
**Used by:** PG-B2C-05/06/07/09/10 · **Kind:** H

- **Anatomy:** list: Overview, Orders, Quotes (when applicable), Addresses (P1), Profile; sign out.
- **Variants:** sidebar, mobile tabs.
- **States:** current, default.
- **Behaviour:** only renders routes that exist; accounts are optional. If the optional account feature is not enabled, the whole account shell is absent and the verified guest path remains available.
- **Props:** `items: NavItem[]`, `current`, `onSignOut`.
- **A11y:** labelled nav; `aria-current`; sign out is a button.
- **Responsive:** sidebar ≥1024px; horizontal scroll-free tab list or menu below.

### CMP-67 — Record card
**Used by:** account, business dashboard, admin summaries · **Kind:** S

- **Anatomy:** title, status, 2–4 facts, action link.
- **Variants:** order, quote, business, profile completeness.
- **States:** default, loading, empty (rendered by parent), restricted.
- **Behaviour:** one primary link; facts labelled; no fake metrics.
- **Props:** `title`, `status?`, `facts: { label: string; value: ReactNode }[]`, `href?`, `actionLabel?`.
- **A11y:** heading; facts as `<dl>`; link name includes the record.
- **Responsive:** stacked.

### CMP-68 — Order list
**Used by:** PG-B2C-06, PG-B2B-09 · **Kind:** H

- **Anatomy:** table (desktop) / cards (mobile): reference, date, items, total, payment, fulfilment, action.
- **Variants:** customer, business, filtered.
- **States:** default, loading, empty, error.
- **Behaviour:** owner-scoped data only; row link to detail; sort by newest by default.
- **Props:** `orders: OrderSummaryModel[]`, `loading?`, `empty?`, `buildHref`.
- **A11y:** table caption/scoped headers or card list; statuses text; pagination labelled.
- **Responsive:** cards <1024px with 3–5 priority fields.

### CMP-69 — Timeline
**Used by:** application status, order detail, business detail, quote detail · **Kind:** S

- **Anatomy:** ordered list of events: time, label, actor (admin), description, optional reason.
- **Variants:** customer-safe, business-safe, admin audit.
- **States:** default, current step, empty, loading, error.
- **Behaviour:** chronological (newest first for audit, oldest first for process); no invented future events; current step marked in text.
- **Props:** `events: { id: string; at: string; label: string; description?: string; actor?: string; state?: "complete" | "current" | "upcoming" }[]`, `order?: "asc" | "desc"`.
- **A11y:** `<ol>`; `<time>`; state text; current `aria-current="step"`; no colour-only.
- **Responsive:** vertical always; no horizontal timeline.

### CMP-70 — Auth card
**Used by:** PG-B2C-08, PG-ADM-17 · **Kind:** C

- **Anatomy:** wordmark, h1, description, method switch (only if approved), fields, primary, secondary, help, error summary.
- **Variants:** customer, staff, reset, create account (if approved).
- **States:** idle, pending, invalid, rate-limited, locked, session-expired, network-error.
- **Behaviour:** no account enumeration; no open redirect; no social login unless approved; password manager friendly.
- **Props:** `mode`, `title`, `description?`, `onSubmit`, `pending`, `error?`, `returnTo?`, `footer?`.
- **A11y:** labels, autocomplete, error summary, show-password, focus management.
- **Responsive:** 440px card ≥480px; full width below with 20px margins.

## 6. Profile, application and pricing components

### CMP-71 — Form field
**Used by:** all forms · **Kind:** C

- **Anatomy:** label, optional marker, control slot, hint, error, optional prefix/suffix.
- **Variants:** text, email, tel, number, select (native), textarea (CMP-43), date (CMP-42), read-only.
- **States:** default, focus, filled, error, success, disabled, read-only, pending.
- **Behaviour:** controlled or uncontrolled with server error mapping; never relies on placeholder as label; preserves value on error.
- **Props:** `id`, `label`, `type?`, `value?`, `defaultValue?`, `onChange?`, `hint?`, `error?`, `required?`, `autoComplete?`, `inputMode?`, `disabled?`, `readOnly?`.
- **A11y:** `htmlFor`, `aria-describedby`, `aria-invalid`, required text; 16px input text.
- **Responsive:** full width; 48px height (52px checkout/enquiry).

### CMP-72 — Password field
**Used by:** PG-B2C-08, PG-B2C-09, PG-ADM-17 · **Kind:** C

- **Anatomy:** label, input, show/hide button, hint, error, optional strength guidance (only if policy defines it).
- **Variants:** sign-in, create, change.
- **States:** default, hidden/shown, error, pending, disabled.
- **Behaviour:** never logs or echoes; `autocomplete="current-password"` or `new-password`; show state does not submit.
- **Props:** `id`, `label`, `value`, `onChange`, `autoComplete`, `error?`, `required?`.
- **A11y:** toggle has `aria-pressed` and name; error linked; Caps Lock warning only if implemented reliably.
- **Responsive:** full width; toggle 44px.

### CMP-73 — Audience grid
**Used by:** PG-B2B-01 · **Kind:** S

- **Anatomy:** 3–6 audience cards: label, one-line description, optional icon.
- **Variants:** 2-up, 3-up, compact chips.
- **States:** default only.
- **Behaviour:** audience names come from approved B2B customer types (cafés, restaurants, hotels, retailers, wholesalers, event planners, corporate buyers). No logos.
- **Props:** `audiences: { label: string; description?: string; icon? }[]`.
- **A11y:** list; headings; icons decorative.
- **Responsive:** 2-up ≥640, 3-up ≥1024.

### CMP-73b — B2B pricing table
**Used by:** PG-B2B-04/05/06/07/09, PG-ADM-04/09 · **Kind:** H

- **Anatomy:** caption, quantity range, unit price, optional source, optional MOQ/step, applied-state row, precedence notice.
- **Variants:** read-only product table, cart applied-price summary, admin editor, negotiated override.
- **States:** resolved, base-only (no eligible override/tier), empty, loading, invalid configuration, permission-restricted.
- **Behaviour:** displays only server-provided tiers and the server-resolved applied source; rejects overlapping ranges in admin; never computes an applied tier in the client. Confirmed precedence is active override > applicable tier > base wholesale, with no stacking; an inapplicable/expired override falls through to the next eligible source.
- **Props:** `tiers: { minQty: number; maxQty?: number; unitPrice: Money }[]`, `applied?: { unitPrice: Money; sourceLabel: string }`, `moq?`, `step?`, `editable?`.
- **A11y:** caption and scoped headers; applied state text; notice readable; editor inputs labelled with range.
- **Responsive:** stacked rows <768px ("{from}–{to} units · {price} each"); no horizontal scroll for the applied price.

### CMP-74 — Pricing structure cards
**Used by:** PG-B2B-01 · **Kind:** S

- **Anatomy:** three cards: fixed wholesale, quantity tiers, negotiated pricing; title, explanation, no values.
- **Variants:** 3-up, stacked.
- **States:** default only.
- **Behaviour:** explains structures; never shows example prices, percentages or MOQ values.
- **Props:** `items: { title: string; body: string }[]`.
- **A11y:** headings; order meaningful.
- **Responsive:** stacked <768px.

### CMP-75 — Business application form
**Used by:** PG-B2B-02 · **Kind:** C

- **Anatomy:** steps: business identity, contact/account, review; fieldsets; consent; submit.
- **Variants:** standard, account-required, account-optional.
- **States:** idle, validating, pending, field-error, duplicate, rate-limited, closed.
- **Behaviour:** idempotent submit; preserves data; no GSTIN by default; no document upload by default; review allows edit.
- **Props:** `businessTypes`, `accountMode: "required" | "optional" | "deferred"`, `onSubmit`, `pending`, `errors`.
- **A11y:** step focus, error summary, fieldsets, consent not pre-ticked.
- **Responsive:** single column; review stacked.

### CMP-76 — Requested information form
**Used by:** PG-B2B-03 · **Kind:** C

- **Anatomy:** alert context, requested fields, response textarea, optional upload (only if approved), submit.
- **Variants:** inline, page section.
- **States:** default, pending, success, error, expired request.
- **Behaviour:** shows exactly what is requested and why (safe reason); submit updates status to under review; no internal notes exposed.
- **Props:** `request: { fields: string[]; reason: string }`, `onSubmit`, `pending`, `errors`.
- **A11y:** labelled group; alert not over-announced; success announced.
- **Responsive:** single column.

### CMP-77 — B2B product card
**Used by:** PG-B2B-04 · **Kind:** S

- **Anatomy:** media, name, pack/variant, B2B price display, MOQ note, availability, add/quote action.
- **Variants:** grid, compact, price-missing, must-quote.
- **States:** default, loading, price-pending, unavailable, below-MOQ (not on card), error.
- **Behaviour:** add only for single-variant products with resolved/base price; otherwise "View & add". No B2C price fallback.
- **Props:** `product`, `priceState`, `moq?`, `step?`, `onQuickAdd?`.
- **A11y:** card link name includes pack; MOQ as text; price source text.
- **Responsive:** 2-up mobile, 3-up desktop.

### CMP-78 — B2B price display
**Used by:** PG-B2B-04/05/06, PG-ADM-04 · **Kind:** S

- **Anatomy:** amount, unit qualifier, source label, precedence notice.
- **Variants:** base, tier-applied, negotiated, missing, pending-configuration.
- **States:** resolved, base-only, missing, loading, error.
- **Behaviour:** never shows a discount claim unless the resolved source genuinely represents one; source label only when the server supplies it. Confirmed precedence is active override > applicable tier > base wholesale, with no stacking. A missing-configuration notice is persistent text, not a tooltip.
- **Props:** `price?: PriceModel`, `source?`, `size?`.
- **A11y:** notice is text; amount read normally.
- **Responsive:** wraps without truncation.

### CMP-79 — MOQ / quantity rule note
**Used by:** PG-B2B-04/05/06 · **Kind:** S

- **Anatomy:** "Minimum {n} {unit}" and "Order in multiples of {n}" only when configured.
- **Variants:** inline, helper, error.
- **States:** default, violated (error), unknown.
- **Behaviour:** values from configuration; if absent, render nothing; never invent a minimum.
- **Props:** `moq?`, `step?`, `unit?`, `tone?: "hint" | "error"`.
- **A11y:** associated with the quantity input; error version announced.
- **Responsive:** inline/wrap.

### CMP-80 — Quote CTA band
**Used by:** PG-B2B-04/05/06/08 · **Kind:** S

- **Anatomy:** heading, one sentence, primary "Request a quote", optional secondary contact.
- **Variants:** catalogue band, product inline, dashboard.
- **States:** default, quote requests unavailable (disabled + reason).
- **Behaviour:** carries product/variant/quantity context when used inline; never implies instant pricing.
- **Props:** `title`, `body?`, `href`, `context?`, `disabledReason?`.
- **A11y:** link name includes context; disabled state explained.
- **Responsive:** stacked.

### CMP-81 — Reorder action
**Used by:** PG-B2B-09/10 · **Kind:** C

- **Anatomy:** button, review panel/dialog, changed-items list, "Add available items" confirm.
- **Variants:** row action, detail panel.
- **States:** idle, checking, review, partial, error, empty.
- **Behaviour:** never places an order directly; revalidates publication, B2B eligibility, price, MOQ and availability; shows changes; adds only on explicit confirmation.
- **Props:** `orderId`, `onCheck`, `changes`, `onConfirm`, `pending`.
- **A11y:** review table; changes as text; confirm names the consequence; focus management.
- **Responsive:** full-screen dialog <640px.

### CMP-82 — Quote card
**Used by:** PG-B2B-11 · **Kind:** S

- **Anatomy:** reference, type, status, event/requested date, item count, quoted total, validity, action.
- **Variants:** list row, card, selected.
- **States:** default, selected, expired, accepted, declined, loading.
- **Behaviour:** selection updates the detail panel; validity is text; no countdown.
- **Props:** `quote`, `selected?`, `href`.
- **A11y:** link/button with full context; selected state `aria-current="true"`; status text.
- **Responsive:** card <1024px.

### CMP-83 — Quote request form
**Used by:** PG-B2B-11 · **Kind:** C

- **Anatomy:** product/variant searchable selector, quantity, requested date, delivery location, notes, optional reference file, submit.
- **Variants:** blank, prefilled from product, edit draft (if approved).
- **States:** idle, adding lines, validating, pending, error, success.
- **Behaviour:** builds a request, not an order; no price displayed; unavailable products flagged; duplicate submit blocked; success returns to the list with the new quote selected.
- **Props:** `products`, `defaults?`, `onSubmit`, `pending`, `errors`.
- **A11y:** combobox pattern for product search; labelled quantity/date; error summary.
- **Responsive:** full-screen sheet/page <768px.

### CMP-84 — Settings section
**Used by:** PG-B2B-13, PG-ADM-15 · **Kind:** H

- **Anatomy:** section heading, description, fields, save action, status message, optional read-only notice.
- **Variants:** business profile, admin settings, security.
- **States:** default, dirty, saving, saved, error, read-only.
- **Behaviour:** per-section save; unsaved-changes guard; audit for admin; no autosave for sensitive fields.
- **Props:** `title`, `description?`, `children`, `onSave`, `dirty`, `pending`, `error?`, `readOnly?`.
- **A11y:** region labelled by heading; save status announced; read-only explained.
- **Responsive:** single column; save at section end.

## 7. Admin shell and data components

### CMP-85 — Admin sidebar
**Used by:** PG-ADM-01–16 · **Kind:** C

- **Anatomy:** context/logo, grouped nav, collapse control, account menu, sign out.
- **Variants:** expanded 240px, icon rail 64px, drawer <1024px.
- **States:** default, current, collapsed, drawer open, restricted items hidden.
- **Behaviour:** group order fixed; active item marker; collapse preference persisted locally; no P1 Offers item in P0; permission-hidden items are removed, not shown disabled, unless absence would confuse (then explain in Settings).
- **Props:** `groups: { label: string; items: NavItem[] }[]`, `collapsed`, `onToggle`, `account`, `onSignOut`.
- **A11y:** `<nav aria-label="Admin">`; `aria-current`; collapse button state; skip link to main; 44px rows.
- **Responsive:** drawer below 1024px with focus trap; rail 1024–1279px.

### CMP-86 — Admin page header
**Used by:** PG-ADM-01–16 · **Kind:** S

- **Anatomy:** eyebrow/breadcrumb slot, h1, context line, actions slot.
- **Variants:** list, record, editor, settings.
- **States:** default, with back link, with status.
- **Behaviour:** one primary action; context line contains counts/scope, not marketing.
- **Props:** `title`, `context?`, `breadcrumbs?`, `actions?`, `backHref?`.
- **A11y:** single h1; actions labelled; breadcrumb semantics.
- **Responsive:** actions wrap below title <768px; primary remains visible.

### CMP-87 — Stat tile
**Used by:** PG-ADM-01 · **Kind:** S

- **Anatomy:** label, value, qualifier, optional link, optional icon.
- **Variants:** count, pending, warning, neutral.
- **States:** default, loading, error, zero.
- **Behaviour:** value from a real query; zero is 0, error is not 0; no sparkline or fake trend in P0.
- **Props:** `label`, `value?: number`, `href?`, `tone?`, `loading?`, `error?`.
- **A11y:** link name includes label and value; loading hidden label; error text.
- **Responsive:** 2-up mobile, 5-up desktop.

### CMP-88 — Attention list
**Used by:** PG-ADM-01 · **Kind:** S

- **Anatomy:** grouped items: type, title, age, action link.
- **Variants:** orders, applications, quotes, configuration.
- **States:** default, empty, loading, error.
- **Behaviour:** ordered by urgency defined by the server; no invented priority; each item deep-links to a filtered view.
- **Props:** `groups: { label: string; items: { id: string; title: string; meta: string; href: string }[] }[]`.
- **A11y:** headings per group; lists; links descriptive.
- **Responsive:** stacked.

### CMP-89 — Audit list (overview)
**Used by:** PG-ADM-01 · **Kind:** S

- **Anatomy:** recent events: time, actor, action, entity link.
- **Variants:** compact, full.
- **States:** default, empty, loading, error.
- **Behaviour:** read-only; no sensitive diff in the overview.
- **Props:** `events`, `limit?`.
- **A11y:** `<time>`; list semantics.
- **Responsive:** stacked.

### CMP-90 — Skeleton
**Used by:** all loading states · **Kind:** S

- **Anatomy:** shape blocks matching final layout; optional row/table/card variants.
- **Variants:** text, media, card, table-row, form, page.
- **States:** animating, static (reduced motion), hidden after load.
- **Behaviour:** no layout shift; not shown for <200ms loads; `aria-busy` on the region; not used for errors.
- **Props:** `variant`, `count?`, `className?`.
- **A11y:** `aria-hidden` on shapes; parent announces "Loading"; no fake content.
- **Responsive:** matches the target layout at each breakpoint.

### CMP-91 — Admin data table
**Used by:** PG-ADM-02/05/06/08/10/12/16 · **Kind:** H

- **Anatomy:** caption, toolbar slot, header, rows, row actions, footer/pagination, empty/error slots.
- **Variants:** standard, compact, selectable (only where bulk actions exist), stacked mobile.
- **States:** default, loading, empty, error, sorted, filtered, stale, permission-limited.
- **Behaviour:** server-driven sort/filter/page; column priority defined per page; no horizontal scroll for the primary action; row link + explicit action; status columns separate.
- **Props:** `columns: ColumnDef[]`, `rows`, `caption`, `sort?`, `onSort?`, `page`, `pageCount`, `empty?`, `loading?`, `error?`, `mobilePriority: string[]`.
- **A11y:** real table semantics; `aria-sort`; caption; row action names include the row; stacked view keeps labels; focus not lost after pagination.
- **Responsive:** table ≥1024px; stacked records below, with priority fields and a disclosure for the rest.

### CMP-92 — Filter toolbar
**Used by:** admin lists, catalogue · **Kind:** C

- **Anatomy:** search, filter controls, active chips, clear, result count, optional view switch.
- **Variants:** admin, storefront, compact.
- **States:** default, applied, loading, error.
- **Behaviour:** updates URL; debounced search with explicit submit in admin if slow; clear all; counts from server.
- **Props:** `search`, `filters`, `value`, `onChange`, `onClear`, `resultCount?`.
- **A11y:** labelled controls; applied filter count announced; chips removable.
- **Responsive:** collapses to search + "Filters" button <1024px; sheet for the rest.

### CMP-93 — Status chip
**Used by:** all status displays · **Kind:** S

- **Anatomy:** icon + label + soft background.
- **Variants:** success, warning, error, info, neutral, outline.
- **States:** default only; no interactive state.
- **Behaviour:** label names the exact state; tone from a controlled map; never used as a button.
- **Props:** `status: StatusModel`, `size?: "sm" | "md"`.
- **A11y:** text; icon decorative; contrast ≥4.5:1 on soft background.
- **Responsive:** wraps.

### CMP-94 — Row actions
**Used by:** admin tables · **Kind:** C

- **Anatomy:** visible primary action + overflow menu (Edit, Preview, Archive, etc.).
- **Variants:** inline, menu-only (rare), split.
- **States:** default, open, pending, disabled, permission-limited.
- **Behaviour:** keyboard menu; actions name the row; destructive actions confirmed; no hover-only visibility.
- **Props:** `actions: { label: string; onSelect: () => void; tone?: "default" | "destructive"; disabledReason?: string }[]`, `rowLabel`.
- **A11y:** button with `aria-haspopup="menu"`; menu keyboard; labels include row context where needed; disabled reason.
- **Responsive:** visible primary + menu on all widths.

### CMP-95 — Product editor
**Used by:** PG-ADM-03/04 · **Kind:** C

- **Anatomy:** tabbed form shell, section headings, fields, save bar, checklist.
- **Variants:** create, edit, restricted pricing.
- **States:** clean, dirty, saving, saved, validation-error, conflict, permission-limited.
- **Behaviour:** per-tab validation; unsaved guard; optimistic-concurrency version; publish gated by checklist; price changes require reason.
- **Props:** `product?`, `mode`, `categories`, `permissions`, `onSave`, `onPublish`, `version`.
- **A11y:** tabs pattern; errors badge with text; save status announced; focus to first error.
- **Responsive:** single column; tabs scroll; save bar fixed.

### CMP-96 — Admin field group
**Used by:** PG-ADM-03/04/09/15 · **Kind:** S

- **Anatomy:** section heading, description, fields in 1–2 columns, optional disclosure.
- **Variants:** default, compact, inline.
- **States:** default, error, disabled, read-only.
- **Behaviour:** groups related settings; 2 columns only for short fields; no fieldset for visual grouping alone.
- **Props:** `title`, `description?`, `children`, `columns?`, `error?`.
- **A11y:** heading; fieldset only when semantically a group; error linked.
- **Responsive:** 1 column <768px.

### CMP-97 — Slug field
**Used by:** PG-ADM-03/04/05/13 · **Kind:** C

- **Anatomy:** label, prefix (route), input, generated suggestion, availability state, warning on change.
- **Variants:** create, edit, locked.
- **States:** idle, checking, available, taken, invalid, locked.
- **Behaviour:** generates from the name until manually edited; changing a live slug warns about broken links and requires confirmation; server enforces uniqueness.
- **Props:** `value`, `onChange`, `prefix`, `currentSlug?`, `checkState`, `onCheck`.
- **A11y:** prefix is text not part of the value; availability announced; warning dialog.
- **Responsive:** full width; prefix wraps above on mobile.

### CMP-98 — Publication checklist
**Used by:** PG-ADM-03/04/13 · **Kind:** S

- **Anatomy:** list of requirements with pass/fail/pending, links to fix.
- **Variants:** product, content page, section.
- **States:** pass, fail, pending, not-applicable.
- **Behaviour:** publish blocked when any required item fails; failures link to the exact field/tab; no auto-publish.
- **Props:** `items: { label: string; state: "pass" | "fail" | "pending"; href?: string; detail?: string }[]`.
- **A11y:** list with text state; links descriptive; summary announced.
- **Responsive:** sticky rail ≥1280px; accordion below.

### CMP-99 — Save bar
**Used by:** editors and settings · **Kind:** C

- **Anatomy:** dirty message, discard, save, optional publish, pending/error.
- **Variants:** editor, settings, publish.
- **States:** hidden, dirty, saving, saved, error, conflict.
- **Behaviour:** only appears when dirty; blocks navigation via guard; never auto-saves; publish separated from save.
- **Props:** `dirty`, `pending`, `error?`, `onDiscard`, `onSave`, `onPublish?`, `publishDisabledReason?`.
- **A11y:** `role="status"` for save result; buttons labelled; sticky bar does not cover fields (scroll padding).
- **Responsive:** fixed bottom, full width; safe-area padding.

### CMP-100 — Tabs
**Used by:** product editor, content, business quotes, order detail · **Kind:** C

- **Anatomy:** tablist, tabs, panels, optional badges.
- **Variants:** underline, pill (rare), scrollable.
- **States:** default, selected, focus, disabled, error badge, overflow.
- **Behaviour:** arrow-key navigation; `?tab=` sync where useful; panel mount strategy defined per page; unsaved guard on tab change.
- **Props:** `tabs: { id: string; label: string; badge?: string; disabled?: boolean }[]`, `value`, `onChange`, `children`.
- **A11y:** ARIA tabs pattern; `aria-controls`, `aria-labelledby`, `aria-selected`; badge text included in the accessible name; focus visible.
- **Responsive:** horizontal scroll with visible affordance; a "More" overflow if needed; never a select that hides tabs from AT without reason.

### CMP-101 — Media selector
**Used by:** PG-ADM-04/13 · **Kind:** C

- **Anatomy:** upload, media grid, primary flag, alt text field, reorder controls, remove.
- **Variants:** product gallery, hero image, category image, content image.
- **States:** empty, uploading, ready, missing alt, invalid, reorder pending, error.
- **Behaviour:** upload to signed URL; alt required for informative images; reorder with keyboard buttons; remove confirmed when published; one primary image.
- **Props:** `value: MediaAsset[]`, `max?`, `onChange`, `onUpload`, `onRemove`, `altRequired`.
- **A11y:** each item a labelled group; move up/down buttons; alt input visible; progress announced.
- **Responsive:** 2-up grid mobile, 4-up desktop.

### CMP-102 — Variant editor
**Used by:** PG-ADM-04 · **Kind:** C

- **Anatomy:** rows: label, optional SKU, active, B2C price, B2B price, tier link; add/remove.
- **Variants:** simple product (single row), multi-variant.
- **States:** default, invalid price, duplicate label, unsaved, pending.
- **Behaviour:** at least one active variant for variant-based products; prices in paise/INR with correct parsing; no client-side tier precedence; removal confirmed if referenced by carts/orders (orders use snapshots).
- **Props:** `variants`, `onChange`, `currency`, `errors`, `permissions`.
- **A11y:** table with labelled inputs per row; add/remove names; numeric inputs with currency context.
- **Responsive:** stacked variant cards <1024px; no horizontal scroll.

### CMP-103 — Channel matrix
**Used by:** PG-ADM-04 · **Kind:** C

- **Anatomy:** rows: B2C, B2B; toggles + explanatory text + dependency warnings.
- **Variants:** product, category.
- **States:** default, pending, error, blocked (missing price for channel).
- **Behaviour:** independent channel flags; B2B visibility does not grant access; enabling B2B without a price warns/blocks per publish rules; changes audited.
- **Props:** `value: { b2c: boolean; b2b: boolean }`, `onChange`, `blockedReasons`.
- **A11y:** grouped checkboxes/switches with labels; blocked reason text; not colour-only.
- **Responsive:** stacked.

### CMP-104 — Availability control
**Used by:** PG-ADM-04/05 · **Kind:** C

- **Anatomy:** state select (available/unavailable), optional note, channel scope.
- **Variants:** product, variant, category.
- **States:** default, saving, error.
- **Behaviour:** no stock count unless a real inventory model is approved; unavailable removes add-to-cart and shows a customer-facing note; changes audited.
- **Props:** `value`, `onChange`, `note?`, `channelScope?`.
- **A11y:** labelled select; consequence text; save status.
- **Responsive:** stacked.

### CMP-105 — History list
**Used by:** PG-ADM-04/09/15 · **Kind:** S

- **Anatomy:** events: time, actor, action, reason, safe diff link.
- **Variants:** compact, full.
- **States:** default, empty, loading, error.
- **Behaviour:** read-only; no secrets; pagination or "load more" if long.
- **Props:** `events`, `emptyLabel?`.
- **A11y:** `<time>`; list; diff text.
- **Responsive:** stacked.

### CMP-106 — Order controls
**Used by:** PG-ADM-05 · **Kind:** C

- **Anatomy:** up/down buttons, position text, drag handle (optional).
- **Variants:** row, compact.
- **States:** first, middle, last, pending, error.
- **Behaviour:** saves order immediately; keyboard alternative to drag; rollback on failure; announces new position.
- **Props:** `index`, `total`, `onMove`, `pending`, `label`.
- **A11y:** buttons named "Move {name} up/down"; disabled at bounds; announcement.
- **Responsive:** buttons always visible.

### CMP-107 — Visibility toggle
**Used by:** PG-ADM-05/13 · **Kind:** C

- **Anatomy:** switch + label + pending/error.
- **Variants:** category visibility, featured, section active.
- **States:** on, off, pending, error.
- **Behaviour:** saves immediately with audit; optimistically updates then reverts on failure; not used for consent.
- **Props:** `checked`, `onChange`, `label`, `pending?`, `error?`.
- **A11y:** switch role or checkbox; visible label; state announced; error linked.
- **Responsive:** 44px row.

### CMP-108 — Category editor drawer
**Used by:** PG-ADM-05 · **Kind:** C

- **Anatomy:** drawer with fields (name, slug, description, image, visibility, featured, SEO), save/cancel.
- **Variants:** create, edit.
- **States:** clean, dirty, saving, error, conflict.
- **Behaviour:** unsaved guard; slug warning; delete only when empty; focus return.
- **Props:** `category?`, `onSave`, `onClose`, `mode`.
- **A11y:** dialog semantics; labelled; focus trap; error summary.
- **Responsive:** full-screen <768px.

### CMP-109 — Channel badge
**Used by:** admin lists, shared contexts · **Kind:** S

- **Anatomy:** text badge "B2C" / "B2B" / both.
- **Variants:** single, dual.
- **States:** default only.
- **Behaviour:** text, not colour only; no "retail" jargon.
- **Props:** `channels: ("b2c" | "b2b")[]`.
- **A11y:** readable text; not icon-only.
- **Responsive:** wraps.

### CMP-110 — Payment attempts table
**Used by:** PG-ADM-07 · **Kind:** S

- **Anatomy:** time, provider, amount, status, failure summary, provider reference (safe), no card data.
- **Variants:** compact, full.
- **States:** default, empty, loading, error.
- **Behaviour:** read-only; no "mark as paid"; no raw provider payload; refund action absent until policy.
- **Props:** `attempts: PaymentAttemptSummary[]`.
- **A11y:** caption/headers; status text; reference copy.
- **Responsive:** cards <768px.

### CMP-111 — Notes panel
**Used by:** PG-ADM-07/09/11 · **Kind:** C

- **Anatomy:** note list (author, time, body), add-note textarea, save.
- **Variants:** internal order note, business note, quote note.
- **States:** default, pending, error, empty, permission-limited.
- **Behaviour:** internal only; never shown to customers; plain text; length limit; append-only (no editing) in P0.
- **Props:** `notes`, `onAdd`, `pending`, `canAdd`.
- **A11y:** labelled textarea; notes as list; time elements.
- **Responsive:** stacked.

### CMP-112 — Status transition dialog
**Used by:** PG-ADM-07 · **Kind:** C

- **Anatomy:** current → next, allowed transitions, reason select/field, confirm.
- **Variants:** fulfilment, application decision, quote status.
- **States:** default, invalid, pending, error.
- **Behaviour:** only allowed transitions shown; reason required where audited; server revalidates; no payment status mutation.
- **Props:** `current`, `transitions`, `requireReason`, `onConfirm`, `pending`, `error?`.
- **A11y:** alertdialog for consequential change; description; focus; error.
- **Responsive:** full-screen <480px.

### CMP-113 — Application status chip
**Used by:** PG-ADM-08/09 · **Kind:** S

- **Anatomy:** status chip with exact wording: Submitted, Under review, Needs information, Approved, Rejected, Suspended.
- **Variants:** size.
- **States:** default only.
- **Behaviour:** maps to domain status exactly; unknown shows "Unknown" and support.
- **Props:** `status`.
- **A11y:** text.
- **Responsive:** wraps.

### CMP-114 — Decision panel
**Used by:** PG-ADM-09 · **Kind:** C

- **Anatomy:** current status, primary decision buttons, reason/requested-info fields, consequence note.
- **Variants:** review, approve, reject, request-info, suspend, reactivate.
- **States:** default, pending, error, conflict, permission-limited.
- **Behaviour:** each decision confirmed; reason required for reject/suspend/request-info; approval may be immediate or require review; no bulk.
- **Props:** `status`, `permissions`, `onDecision`, `pending`, `error?`.
- **A11y:** group labelled; dialogs; reason labels; status announcement.
- **Responsive:** stacked; dialogs full-screen.

### CMP-115 — Override editor
**Used by:** PG-ADM-09 · **Kind:** C

- **Anatomy:** product/variant selector, override price, validity window, reason, list of existing overrides.
- **Variants:** add, edit, expire.
- **States:** default, invalid, overlap, pending, error, precedence-confirmed banner.
- **Behaviour:** stores overrides with server-side scope validation (business, variant, validity, quantity, channel); overlap validation; expiry; audit. Precedence is confirmed as active override > applicable tier > base wholesale with no stacking; the UI must not silently stack or claim a best price.
- **Props:** `businessId`, `overrides`, `onSave`, `precedence: "confirmed"`.
- **A11y:** labelled inputs; table/list; overlap error; banner text.
- **Responsive:** stacked; editor full-screen.

### CMP-116 — Quote type badge
**Used by:** PG-ADM-10, quotes · **Kind:** S

- **Anatomy:** "Custom cake" / "Wholesale" text badge.
- **Variants:** two types only.
- **States:** default.
- **Behaviour:** no colour-only distinction; labels match customer language.
- **Props:** `type: "custom_cake" | "wholesale"`.
- **A11y:** text.
- **Responsive:** wraps.

### CMP-117 — Request panel
**Used by:** PG-ADM-11 · **Kind:** S

- **Anatomy:** customer/business, contact preference, event date, items, notes, reference images, status.
- **Variants:** B2C, B2B.
- **States:** default, loading, error, redacted.
- **Behaviour:** read-only; signed media URLs; no internal notes; minimised PII.
- **Props:** `request: QuoteRequestModel`.
- **A11y:** headings; summary list; image alt.
- **Responsive:** collapsible <1024px.

### CMP-118 — Quote builder
**Used by:** PG-ADM-11 · **Kind:** C

- **Anatomy:** line editor, add line, totals, terms, validity, preview, send.
- **Variants:** B2C custom cake, B2B.
- **States:** empty, dirty, invalid, pending, sent, error.
- **Behaviour:** server validates totals; send requires lines/terms/validity; no direct purchase product creation; conversion only after acceptance; totals snapshot on send.
- **Props:** `quote?`, `onSaveDraft`, `onSend`, `pending`, `errors`.
- **A11y:** labelled line inputs; totals announced; error summary; preview labelled.
- **Responsive:** stacked line cards <1024px; sticky send bar.

### CMP-119 — Validity field
**Used by:** PG-ADM-11 · **Kind:** C

- **Anatomy:** date input, hint (end of day, timezone), quick presets only if policy defines them.
- **Variants:** date, date-time (if needed).
- **States:** default, invalid, past-date, pending.
- **Behaviour:** must be in the future; no auto-default hidden value; timezone stated.
- **Props:** `value`, `min`, `onChange`, `error?`.
- **A11y:** native date; hint; error linked.
- **Responsive:** full width.

### CMP-120 — Customer drawer
**Used by:** PG-ADM-12 · **Kind:** C

- **Anatomy:** drawer: name, contact, orders count, last order, related orders/quotes, access note.
- **Variants:** support, order manager.
- **States:** loading, error, permission-limited, not-found.
- **Behaviour:** read-only in P0; reveals full contact only to permitted roles; access audited; no browsing without search.
- **Props:** `customerId`, `onClose`.
- **A11y:** dialog; labelled; focus trap; masked data explained.
- **Responsive:** full-screen <768px.

### CMP-121 — Hero editor
**Used by:** PG-ADM-13 · **Kind:** C

- **Anatomy:** announcement, eyebrow, heading, subheading, image + alt, CTA labels/targets, fact strip, active window, preview.
- **Variants:** homepage hero, category hero.
- **States:** clean, dirty, invalid, publishing, error.
- **Behaviour:** no free HTML; CTA targets must be valid internal routes or approved external links; alt required; publish confirm; fallback copy explicit.
- **Props:** `value`, `onChange`, `onPreview`, `onPublish`, `errors`.
- **A11y:** labelled fields; preview link; alt requirement; publish dialog.
- **Responsive:** single column; preview opens in a new tab.

### CMP-122 — Section list and editor
**Used by:** PG-ADM-13 · **Kind:** C

- **Anatomy:** ordered list (title, type, status, window), add, edit drawer, reorder, deactivate.
- **Variants:** homepage, category content.
- **States:** default, empty, dirty, pending, error, invalid reference.
- **Behaviour:** product/category references validated on publish; inactive window hides from storefront; no raw HTML.
- **Props:** `sections`, `onChange`, `onAdd`, `onReorder`, `errors`.
- **A11y:** ordered list; move buttons; drawer; active toggle labels.
- **Responsive:** stacked list; full-screen drawer.

### CMP-123 — Featured category picker
**Used by:** PG-ADM-13 · **Kind:** C

- **Anatomy:** multi-select from visible categories, order, active window, preview.
- **Variants:** homepage, category rails.
- **States:** default, empty, invalid (hidden category), pending.
- **Behaviour:** only visible categories selectable; hidden selection blocks publish; max items from layout config.
- **Props:** `categories`, `value`, `onChange`, `max?`.
- **A11y:** checkbox list; move controls; error text.
- **Responsive:** stacked.

### CMP-124 — Page editor
**Used by:** PG-ADM-13 · **Kind:** C

- **Anatomy:** title, slug, structured blocks (heading, paragraph, list, image, quote, table, callout), SEO, status, preview, publish.
- **Variants:** policy, about, kitchen, FAQ.
- **States:** clean, dirty, invalid, preview, publishing, error, provisional.
- **Behaviour:** structured blocks only; policy pages require approved effective date; publishing a TBD policy is blocked or flagged; revision history.
- **Props:** `page`, `blocks`, `onChange`, `onPublish`, `onPreview`, `errors`.
- **A11y:** block editor keyboard-operable; move buttons; alt fields; heading-level validation.
- **Responsive:** single column; block toolbar sticky.

### CMP-125 — Zone table
**Used by:** PG-ADM-14 · **Kind:** H

- **Anatomy:** name, area rules summary, fee, active, updated, actions.
- **Variants:** list, compact.
- **States:** empty, loading, error, overlapping rules.
- **Behaviour:** fee may be empty ("Not configured"); overlap validated; delete guarded by references (orders/slots); audit.
- **Props:** `zones`, `onEdit`, `onToggle`, `onDelete`, `errors`.
- **A11y:** table; status text; delete dialog names zone.
- **Responsive:** cards <1024px.

### CMP-126 — Slot calendar / list
**Used by:** PG-ADM-14 · **Kind:** C

- **Anatomy:** date list/month view, slot rows, availability, add/edit, copy day (if approved).
- **Variants:** list, calendar, read-only.
- **States:** empty, loading, error, full day, holiday.
- **Behaviour:** only configured slots are published; no auto-generation of plausible slots; capacity optional and only if the model exists; timezone stated.
- **Props:** `dateRange`, `slots`, `onAdd`, `onEdit`, `onToggle`, `timezone`.
- **A11y:** calendar has a text/list alternative; date cells labelled; slot rows labelled; keyboard.
- **Responsive:** list view <1024px; calendar ≥1024px.

### CMP-127 — Slot editor
**Used by:** PG-ADM-14 · **Kind:** C

- **Anatomy:** date, start, end, zone, capacity (only if approved), active, fee override (only if approved), save.
- **Variants:** single, bulk (only if approved).
- **States:** default, invalid, overlap, past, pending, error.
- **Behaviour:** end after start; past slots blocked; overlap warned/rejected; no default values invented.
- **Props:** `slot?`, `zones`, `onSave`, `onClose`, `errors`.
- **A11y:** labelled time fields; format hints; error summary.
- **Responsive:** full-screen sheet <640px.

### CMP-128 — Delivery settings form
**Used by:** PG-ADM-14 · **Kind:** C

- **Anatomy:** cutoff, advance notice, slot length, same-day rule, holidays, fees, timezone (read-only), save.
- **Variants:** delivery, pickup.
- **States:** default, dirty, invalid, saving, error, not-configured.
- **Behaviour:** empty means not configured; no defaults that could silently affect checkout; changes audited; preview of consequences.
- **Props:** `value`, `onSave`, `errors`, `consequences`.
- **A11y:** labels; units in text ("hours before"); error linked.
- **Responsive:** single column.

### CMP-129 — Settings navigation
**Used by:** PG-ADM-15 · **Kind:** H

- **Anatomy:** left nav list of sections, current, optional counts.
- **Variants:** sidebar, select (mobile).
- **States:** default, current, dirty warning.
- **Behaviour:** section changes guarded by unsaved changes; URL `?section=`.
- **Props:** `sections`, `current`.
- **A11y:** labelled nav; `aria-current`; select has a label on mobile.
- **Responsive:** select <1024px.

### CMP-130 — Audit detail drawer
**Used by:** PG-ADM-16 · **Kind:** C

- **Anatomy:** event header (time, actor, action), entity link, reason, request ID, safe before/after, close.
- **Variants:** compact, full diff.
- **States:** loading, error, not-found, redacted.
- **Behaviour:** read-only; no secrets; no raw provider payload; copy request ID.
- **Props:** `eventId`, `onClose`.
- **A11y:** dialog; labelled; diff uses text labels; time element; focus return.
- **Responsive:** full-screen <768px.

### CMP-131 — Location finder
**Used by:** PG-LOC-01, PG-LOC-02, PG-LOC-04, PG-ADM-18/19 · **Kind:** H

- **Anatomy:** labelled search input, optional city/service filters, submit/clear controls, live result count region, query-state persistence.
- **Variants:** home entry (single field), directory (full filters), admin filter toolbar (status/city/type).
- **States:** default, filtering, results, no results, invalid filter, error, loading.
- **Behaviour:** allow-listed city/service filters only; updates query parameters; never widens results to unpublished records; server resolves matches. No delivery serviceability claim.
- **Props:** `cities`, `services`, `initialQuery`, `mode`, `onSubmit`.
- **A11y:** labelled combobox/listbox, announced result count, clear errors, keyboard-only filter removal, visible focus.
- **Responsive:** filter disclosure below 768px; controls ≥44px; query state preserved on back navigation.

### CMP-132 — Outlet card
**Used by:** PG-LOC-01, PG-LOC-02, PG-LOC-03 (related), PG-LOC-04, PG-ADM-18 · **Kind:** S

- **Anatomy:** outlet name, type badge, city/address summary, configured service chips, optional hours summary, primary link, optional approved thumbnail.
- **Variants:** featured, result, city-list, admin-preview (draft-safe).
- **States:** default, image fallback, no optional fields, loading skeleton, unavailable link.
- **Behaviour:** displays only published/approved data; omits or labels unconfigured fields; no price, stock, delivery or pickup claim; link is canonical outlet URL.
- **Props:** `outlet`, `variant`, `showMedia`, `href`.
- **A11y:** heading links, text alternatives for badges, alt text from approved media, no colour-only type/status.
- **Responsive:** equal-height cards; single column <768px; 2/3-up above; text does not overflow.

### CMP-133 — Outlet detail
**Used by:** PG-LOC-03 · **Kind:** H

- **Anatomy:** outlet name/type, structured address, hours list, contact actions, configured services, accessibility notes, directions entry, related outlets region.
- **Variants:** full, limited (unconfigured optional fields omitted).
- **States:** loading, loaded, partial-data, directions pending, error, safe not-found.
- **Behaviour:** renders verified fields only; explicit "Not published" where an optional field is intentionally absent; no inferred kitchen hours, delivery coverage or facility claims.
- **Props:** `outlet`, `relatedOutlets`, `consentState`.
- **A11y:** definition-list for address/hours, external-link labels, contact actions with outlet name, focus management for map/dialog.
- **Responsive:** single-column details <768px; sticky directions action only when configured; no map-only content.

### CMP-134 — Outlet map/directions fallback
**Used by:** PG-LOC-01, PG-LOC-02, PG-LOC-03, PG-LOC-04 · **Kind:** H

- **Anatomy:** optional map/static image, address text, copy-address control, directions link, consent/loading fallback.
- **Variants:** static, interactive (consent approved), text-only fallback.
- **States:** loading, consent required, map failure, no coordinates, loaded.
- **Behaviour:** never sends customer/order data to a map provider; if consent/provider/coordinates are unavailable, keep address and external-map link usable. No secret key in client bundle.
- **Props:** `address`, `coordinates?`, `providerConfigured`, `consentGranted`.
- **A11y:** map has an accessible name and adjacent text equivalent; controls labelled; no keyboard trap; reduced motion respected.
- **Responsive:** map below detail text <768px; text address always visible.

### CMP-135 — Admin location editor
**Used by:** PG-ADM-19 · **Kind:** C

- **Anatomy:** sectioned fields (identity, address, contact, hours, services, accessibility, media, SEO), publish checklist, preview, save/publish/archive bar, audit panel.
- **Variants:** create, edit, read-only.
- **States:** pristine, dirty, validating, saving, saved, publish-blocked, published, archive-confirmation, conflict.
- **Behaviour:** validates slug uniqueness and required fields; publish is blocked until the checklist passes; preview never exposes draft data anonymously; publish/archive is confirmation-gated, audited and reports cache propagation. Values are TBD until approved.
- **Props:** `locationId?`, `initialValue`, `permissions`, `auditSummary`.
- **A11y:** fieldsets/legends, associated errors, labelled checklist, aria-live save/publish status, dialog focus management, unsaved-changes guard.
- **Responsive:** single column from 320px; checklist sticky; save bar keyboard reachable; no hidden required fields.

## 8. Component state matrix (cross-cutting)

| Component class | Loading | Empty | Error | Disabled | Pending | Success |
| --- | --- | --- | --- | --- | --- | --- |
| Data lists | Skeleton rows | Empty state | Retry panel | — | Row pending | Toast/inline |
| Forms | Field skeleton (rare) | — | Summary + field errors | Field-level reason | Submit spinner | Page state or toast |
| Price | Reserved skeleton | "Unavailable" | "Price unavailable" | — | "Resolving…" | Confirmed price |
| Cart line | Skeleton | — | Revert + retry | Unavailable | Row pending | Updated total |
| Status | Skeleton | — | Unknown + support | — | — | Exact server status |
| Media | Blur/placeholder | Upload prompt | Retry | — | Progress | Preview |
| Quote actions | — | — | Retry, no implied success | Expired/unauthorised | Pending | New status |
| Location finder | Skeleton cards | No published match | Retry with address fallback | Invalid filter | Filtering | Published results + count |
| Location publish | Field skeleton | — | Publish-blocked with reasons | Missing permission | Publishing | Public page + audit |

## 9. Composition rules

1. A page may not use two `CMP-53` dialogs at once; nested confirmations are prohibited.
2. `CMP-20` and `CMP-20b` never appear on the same product.
3. `CMP-12` is the only component allowed to format money; pages must not hand-format currency.
4. `CMP-64` is the only component allowed to render payment/fulfilment together; other components render one status each.
5. `CMP-10` appears at most once per product card and once in the PDP purchase panel.
6. `CMP-60` is preferred over a toast for any error that changes what the user can do.
7. `CMP-36` never appears inside another empty state; one empty state per region.
8. Admin tables do not embed marketing copy or product descriptions beyond a short name.
9. A sticky bar may contain one primary action and one price/status summary; not a second navigation.
10. Media components never render a stock image as if it were BAKINFY's product.
11. CMP-131–134 render published location facts only and never a price, delivery slot or pickup promise; CMP-135 is the only location-authoring surface (Admin).

## 10. Traceability

| Component group | Page coverage | Primary P0 |
| --- | --- | --- |
| CMP-01–05 | All storefront/business | P0-SF-01, P0-B2C-01, P0-B2C-09 |
| CMP-06–13 | Discovery and product | P0-SF-02–05, P0-B2C-01–03 |
| CMP-14–20b | Browse, cart, B2B add | P0-SF-03/05, P0-B2C-02/03, P0-B2B-04–08 |
| CMP-21–30 | Cart, checkout, payment | P0-B2C-03–06, P0-B2C-10, P0-B2B-09 |
| CMP-31–40 | Homepage/editorial/content | P0-SF-01/06/08/10/11 |
| CMP-41–52 | Enquiry, quote, contact, confirmation | P0-B2B-10, P0-B2B-03, P0-SF-07 |
| CMP-53–70 | Dialogs, documents, account, auth | P0-B2C-07–09 |
| CMP-71–84 | Forms, B2B portal, pricing | P0-B2B-02–13 |
| CMP-85–94 | Admin shell and tables | P0-ADM-01–13 |
| CMP-95–130 | Admin editors and settings | P0-ADM-03–16 |
| CMP-131–134 | Locations discovery and outlet detail | P0-LOC-01–03 (proposed) |
| CMP-135 | Admin location editor | P0-LOC-04 (proposed) |

Component-level acceptance is verified through `docs/23` and the interaction states in `docs/19`. A component that is not listed here may not be introduced into a page specification without updating this document first. The baseline set was CMP-01–130 (134 components including suffixed variants); after the UDE amendment it is CMP-01–135 (**139 components**).

## 11. Related documents

- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [22 — Visual assets and content guide](22-visual-assets-and-content-guide.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
