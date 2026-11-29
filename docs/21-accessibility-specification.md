# 21 — Accessibility Specification

> Status: Phase 02.1 specification extended by the UDE amendment. No accessibility work is implemented or audited yet. This document defines the conformance target and the design obligations later phases must meet. It is not a claim of conformance.

## 1. Commitment and scope

BAKINFY targets **WCAG 2.2 Level AA** for every Corporate, Commerce (B2C/B2B), Admin and Locations surface, including authenticated and error states. Accessibility is a release gate, not a post-launch enhancement.

Scope:

- all P0 Corporate, Commerce, Admin and Locations routes specified in `docs/17`;
- all components in `docs/18`;
- all interactions and states in `docs/19`;
- responsive layouts from 320px to wide desktop (`docs/20`);
- content authored in admin, including alt text and policy copy;
- third-party surfaces that BAKINFY embeds or redirects to (payment provider, email, maps if ever added), to the extent BAKINFY controls the surrounding experience.

Out of scope for this phase:

- implementation evidence, audit reports and VPAT/accessibility statements (later);
- native mobile apps (none planned);
- bilingual/Devanagari accessibility (unresolved until a font and content model are approved);
- third-party provider internals, which must be assessed before selection.

## 2. Non-negotiable rules

1. Every P0 task is completable with a keyboard alone.
2. Every interactive element has an accessible name, role and state.
3. Focus is always visible and never obscured by sticky headers, bars or overlays.
4. No information or action is conveyed by colour, position, shape or hover alone.
5. Every form control has a persistent visible label; placeholders are never labels.
6. Errors are identified in text, associated with the field, and suggest correction where known.
7. Every dialog, drawer and sheet traps focus, is dismissible, and returns focus.
8. Price, status, date, quantity and reference are real text, not images.
9. Motion respects `prefers-reduced-motion`; nothing flashes or auto-plays.
10. Targets are at least 44×44px for customer actions and never below 24×24px anywhere.
11. Authentication does not rely on a cognitive test, puzzle or memorised secret without an accessible alternative.
12. No accessibility overlay or widget is used to claim compliance.

## 3. WCAG 2.2 AA obligations by area

### 3.1 New in WCAG 2.2

| Criterion | Level | BAKINFY obligation | Verification |
| --- | --- | --- | --- |
| 2.4.11 Focus Not Obscured (Minimum) | AA | Sticky header, save bar, checkout bar and cookie/notice bars must not fully hide the focused element; use `scroll-padding` and measured offsets | Tab through every page with sticky regions |
| 2.5.7 Dragging Movements | AA | Gallery swipe, filter sliders, reorder, upload drop zones all have button/keyboard alternatives | Attempt every drag with keyboard only |
| 2.5.8 Target Size (Minimum) | AA | 24×24 CSS px minimum, including spacing exceptions; BAKINFY uses 44px targets on customer, B2B and admin surfaces | Measure at 320, 390, 768 and 1024 |
| 3.2.6 Consistent Help | A | Support/contact appears in the same relative place in each shell (header utility or footer help group) | Compare all pages in a shell |
| 3.3.7 Redundant Entry | A | Do not re-ask for information already provided in the same process; checkout, application and quote request prefill where safe | Complete each multi-step flow |
| 3.3.8 Accessible Authentication (Minimum) | AA | Allow paste/password managers; no puzzle CAPTCHA; if bot protection is required, provide an accessible alternative and do not block paste | Sign-in with password manager and keyboard only |

WCAG 2.2 removed 4.1.1 Parsing; BAKINFY still writes valid, unique-ID markup as a quality rule.

### 3.2 Structure and semantics

| Criterion | Obligation |
| --- | --- |
| 1.3.1 Info and Relationships | Landmarks, headings, lists, tables, fieldsets and associations reflect visual structure. |
| 1.3.2 Meaningful Sequence | DOM order matches reading order at every breakpoint. |
| 1.3.3 Sensory Characteristics | Instructions never rely on "the gold button", "right-hand panel" or shape alone. |
| 1.3.4 Orientation | No orientation lock; portrait and landscape both work. |
| 1.3.5 Identify Input Purpose | `autocomplete` for name, email, phone, address, postal code, organisation; not for payment credentials. |
| 2.4.1 Bypass Blocks | Skip link to main content; admin sidebar also offers a skip link. |
| 2.4.2 Page Titled | Unique, descriptive `<title>` per route and state. |
| 2.4.3 Focus Order | Logical order; dialogs and route changes move focus deliberately. |
| 2.4.4 / 2.4.9 Link Purpose | Link text is meaningful in context; repeated "View" links include the object. |
| 2.4.5 Multiple Ways | Catalogue/search reachable from nav, footer and in-page links. |
| 2.4.6 Headings and Labels | One h1; sequential headings; every control labelled. |
| 2.4.10 Section Headings | Major regions have headings where the pattern calls for them. |
| 3.2.3 Consistent Navigation | Shell navigation order is stable across pages. |
| 3.2.4 Consistent Identification | Same action uses the same label and icon across contexts. |
| 4.1.2 Name, Role, Value | Native elements first; ARIA only to fill genuine gaps. |
| 4.1.3 Status Messages | Cart updates, saves, validation and payment status announced without focus theft. |

### 3.3 Perceivable

| Criterion | Obligation |
| --- | --- |
| 1.1.1 Non-text Content | Every informative image has alt text; decorative images `alt=""`; icon-only controls have accessible names. |
| 1.2.x Media | No audio/video in P0. If added later, captions, audio description/transcript and audio control are required before publication. |
| 1.4.1 Use of Color | Status = icon + text + colour; links are not distinguished by colour alone. |
| 1.4.3 Contrast Minimum | 4.5:1 body, 3:1 large text. Approved pairings in §4. |
| 1.4.4 Resize Text | 200% text zoom without loss of content or function. |
| 1.4.5 Images of Text | Prohibited except the approved wordmark; product names, prices and policies are HTML text. |
| 1.4.10 Reflow | 320px width / 400% zoom equivalent without two-dimensional scrolling, except data tables with a documented affordance. |
| 1.4.11 Non-text Contrast | 3:1 for control boundaries, focus indicators, icons that carry meaning and status shapes. |
| 1.4.12 Text Spacing | No clipping when line-height 1.5, paragraph 2em, letter-spacing .12em, word-spacing .16em. |
| 1.4.13 Content on Hover or Focus | Any tooltip/popover is dismissible, hoverable and persistent; not the only carrier of price, allergen or MOQ. |
| 2.3.1 Three Flashes | No flashing content. |

### 3.4 Operable

| Criterion | Obligation |
| --- | --- |
| 2.1.1 Keyboard | All P0 tasks keyboard-completable. |
| 2.1.2 No Keyboard Trap | Overlays are escapable; focus returns. |
| 2.1.4 Character Key Shortcuts | No single-character shortcuts; any shortcut is remappable or only active on focus. |
| 2.2.1 Timing Adjustable | No countdown on quotes, carts or checkout. Session expiry warns and allows extension where safe. |
| 2.2.2 Pause, Stop, Hide | No auto-rotating carousel, marquee or auto-advancing content. |
| 2.4.7 Focus Visible | 2px visible ring with offset; high contrast on light and dark surfaces. |
| 2.5.1 Pointer Gestures | Swipe/pinch is never the only way; buttons and counters exist. |
| 2.5.2 Pointer Cancellation | Actions fire on up-event or click, not on down; destructive actions are confirmable. |
| 2.5.3 Label in Name | Visible label is contained in the accessible name. |
| 2.5.4 Motion Actuation | No device-motion-triggered actions. |

### 3.5 Understandable

| Criterion | Obligation |
| --- | --- |
| 3.1.1 Language of Page | `lang="en-IN"` at launch. |
| 3.1.2 Language of Parts | Any Hindi/other-language phrase is marked; unresolved until bilingual content exists. |
| 3.2.1 On Focus | No context change on focus. |
| 3.2.2 On Input | No surprise submission or navigation on select/typing; explicit actions. |
| 3.3.1 Error Identification | Errors named in text and linked to the field. |
| 3.3.2 Labels or Instructions | Visible labels, format hints, required markers and MOQ/step instructions. |
| 3.3.3 Error Suggestion | When the fix is known, state it ("Use a 6-digit PIN", "Minimum order is {configured minimum}"). |
| 3.3.4 Error Prevention (Legal, Financial, Data) | Review step, confirmation dialog and reversible cart before payment; order data is not destroyed by a single accidental action. |

## 4. Colour and contrast

Use only the approved pairings in `docs/16` §3.2. Summary of the critical ones:

| Use | Pairing | Ratio | Requirement |
| --- | --- | --- | --- |
| Body on page | navy on ivory | 11.4:1 | Pass |
| Body on surface | navy on white | 12.7:1 | Pass |
| Secondary text | cocoa on ivory / white | 9.1:1 / 10.2:1 | Pass |
| Primary button | white on navy | 12.7:1 | Pass |
| Text on gold | navy on gold | 5.5:1 | Pass |
| Gold text on navy | gold on navy | 5.5:1 | Pass |
| Error text | `#A32020` on `#F7E7E4` | 6.3:1 | Pass |
| Success text | `#1F6B4A` on `#E7F0EA` | 5.5:1 | Pass |
| Warning text | `#7A4E00` on `#F7EFDD` | 6.3:1 | Pass |
| Control boundary | `border-strong #897670` on white | 4.2:1 | Pass non-text |
| Decorative hairline | `border #E4D2BD` on ivory | 1.3:1 | Decorative only; never a control boundary |

Prohibited:

- gold or caramel body text on ivory/white;
- white text on gold;
- status colour as the only signal;
- placeholder text as the only label;
- low-contrast focus rings;
- text baked into images.

Additional rules:

1. Focus ring: 2px navy with 2px offset on light surfaces; gold ring on navy surfaces. The ring must reach 3:1 against both the control and the adjacent background.
2. Disabled text is exempt from contrast but must remain legible; disabled state is also explained in text.
3. Charts/calendars (if introduced) must be readable in greyscale and have a text alternative. No charts are P0.
4. Forced-colours mode must preserve focus, borders, status text and selected state.

## 5. Page structure

### 5.1 Landmarks

| Landmark | Required | Notes |
| --- | --- | --- |
| `<header>` | Yes, public/business | Contains wordmark, nav, utilities. |
| `<nav>` | Yes | One primary nav; additional navs labelled (breadcrumb, pagination, footer groups, account, admin). |
| `<main id="main">` | Yes, exactly one | Skip-link target, `tabIndex={-1}` for focus. |
| `<aside>` | When present | Context/support rail; labelled by its heading. |
| `<footer>` | Yes, public/business | Group links with labelled navs. |
| Admin shell | Yes | Sidebar nav labelled "Admin"; main; page header. |

### 5.2 Headings

- Exactly one `<h1>` per page, matching the page's purpose.
- Section headings descend without skipping levels.
- Cards inside a list do not each need a heading if the list item link carries the name; when they do, use h3 under the section h2.
- Dialog titles use the appropriate heading level for the document outline, usually h2.
- Heading text is not used only to achieve a size; CSS classes control appearance.

### 5.3 Page titles

Pattern: `{Page} — BAKINFY` or `{Specific} — {Section} — BAKINFY`. Error states include the error type. Private records do not include customer names in the title where shoulder-surfing is a risk; use the reference.

## 6. Keyboard model

### 6.1 Global

| Key | Behaviour |
| --- | --- |
| Tab / Shift+Tab | Move through focusable elements in DOM order |
| Enter | Activate link/button; submit form from a text field only through the form's submit button, not implicit surprise |
| Space | Activate button; toggle checkbox; open select |
| Escape | Close overlay/menu; clear search when the overlay is already closed; never discard unsaved work without confirmation |
| Arrow keys | Move within radio groups, tabs, menus, listboxes, date/slot grids, gallery |
| Home/End | First/last item in a composite widget |
| Page Up/Down | Normal scroll; not hijacked |

### 6.2 Component key map

| Component | Keys |
| --- | --- |
| CMP-02 desktop nav / Shop panel | Enter/Space opens; Arrow Down to first item; Arrow Up/Down within; Escape closes and returns focus |
| CMP-03 mobile drawer | Focus trap; Escape closes; Tab cycles; close returns focus to trigger |
| CMP-04 search overlay | Autofocus input; Escape clears then closes; Enter submits |
| CMP-09 gallery | Arrow Left/Right changes image when the gallery has focus; Enter opens lightbox |
| CMP-11 variant radios | Arrow keys change selection; Space selects |
| CMP-13 quantity | Arrow Up/Down on the input; buttons are separate tab stops |
| CMP-14 filter sheet | Focus trap; Apply/Clear; Escape closes without applying |
| CMP-26 date selector | Arrow keys move between dates; Space selects; disabled dates are announced |
| CMP-27 slot selector | Arrow keys move; Space selects |
| CMP-38 accordion | Enter/Space toggles; Arrow Up/Down moves between headers; Home/End first/last |
| CMP-39 lightbox | Arrow keys navigate; Escape closes; focus trap |
| CMP-53 dialog | Focus trap; Escape cancels unless pending; initial focus to title or least-destructive action; focus returns |
| CMP-85 admin sidebar | Tab through items; collapse control; drawer trap below 1024 |
| CMP-91 table | Tab to sort buttons/row actions; no grid-cell arrow navigation unless a true grid is implemented |
| CMP-94 row actions | Enter/Space opens menu; Arrow keys move; Escape closes; focus returns |
| CMP-100 tabs | Arrow Left/Right/Home/End; Enter/Space activates if manual activation is used |
| CMP-101 media reorder | Move up/down buttons; drag is optional |
| CMP-106 order controls | Move up/down buttons; announced position |
| CMP-120 customer drawer | Focus trap; Escape closes; focus returns |
| CMP-126 slot calendar | Text/list view available; arrow keys within the grid; Escape exits |

Rules:

- Do not implement arrow-key navigation on a list of links that is not a composite widget; it breaks expected Tab behaviour.
- Do not make table rows focusable unless the row itself is the action; prefer a link in the row.
- Custom comboboxes must follow the ARIA combobox pattern with `aria-expanded`, `aria-controls`, `aria-activedescendant` and announced result counts.

## 7. Focus management

| Event | Focus target |
| --- | --- |
| Route change | h1 or `<main>` when the h1 is not yet rendered |
| Step change (checkout/application) | New step h2 |
| Dialog/drawer open | Dialog title or first meaningful control; never the scrim |
| Dialog/drawer close | Trigger |
| Error summary after submit | Summary heading/container, then the first invalid field on request |
| Inline error after blur | Stays on the field; error is associated |
| Cart line removed | Next line's remove/quantity control, or the cart heading if empty |
| Filter sheet applied | Results heading or Filters button |
| Pagination | Results heading or the current page link |
| Payment return | Payment status heading |
| Status transition success | New status heading/panel |
| Row action menu close | Row action trigger |
| Lightbox close | The image/thumbnail that opened it |
| Toast | No focus move; announced politely |

Focus must never be moved to an element that is `display:none` or `aria-hidden`. `scroll-padding-top` must account for the sticky header, and `scroll-padding-bottom` for sticky bars, so 2.4.11 is met.

## 8. Forms

### 8.1 Labels and instructions

- Persistent visible `<label for>` for every input, select, textarea and file control. Placeholders are examples only.
- Required fields are marked in text ("Required") and with `required`/`aria-required`; optional fields are not marked with an asterisk alone.
- Format hints appear before the error, associated with `aria-describedby`.
- Groups use `fieldset`/`legend`: address, delivery method, date, slot, variant, payment method, filters.
- Units and currency are in the label or hint ("Quantity (units)", "Price in INR").
- MOQ/step instructions are associated with the quantity input and remain visible.

### 8.2 Errors

1. On submit, an error summary appears at the top of the form, receives focus, names each error and links to the field.
2. Each field has an inline error in text, `aria-invalid="true"` and `aria-describedby`.
3. Errors do not rely on red; an icon and the word "Error" or the specific problem are present.
4. Server errors map to fields where possible; unmapped errors appear in the summary.
5. The form never clears valid input on failure.
6. Validation is not announced on every keystroke; it runs on blur/submit, except positive constraints such as a character counter near its limit.

### 8.3 Redundant entry and authentication

- Checkout does not ask for the same address twice; review reuses step 1.
- Business application reuses signed-in profile data where available.
- Quote request reuses business contact data.
- Sign-in allows paste and password managers; show-password is a button with `aria-pressed`.
- No puzzle CAPTCHA in P0. If bot protection is added, it must have an accessible alternative that does not require image interpretation, and must not block paste or autofill.
- Session expiry warns before loss where a long form is in progress, and preserves safe drafts.

### 8.4 Error prevention

Financial and irreversible actions require:

1. a review of what will happen;
2. an explicit confirm action naming the amount/consequence;
3. protection against double submission;
4. a way back that does not lose entered data before the final commit.

## 9. Images, icons and media

### 9.1 Alt text decision tree

1. **Informative** (product, category, hero, editorial, reference upload): describe the content and purpose, not the file name. Product alt names the product and visible variant; it does not repeat the price.
2. **Decorative** (hairline flourish, background texture): `alt=""`, not a generic "decorative image".
3. **Functional** (logo link, icon-only button): accessible name on the control; the image inside is `alt=""` if the name is already provided.
4. **Complex** (none in P0): would need a short alt plus a longer description.
5. **Text in image**: prohibited except the wordmark; do not put prices, dates or policies in images.

### 9.2 Rules

- Admin requires alt text before publishing an informative image (`CMP-98`, `CMP-101`).
- Alt text is editable by content editors and persists with the media.
- Image failure shows a labelled fallback; it does not remove the product name or price.
- Icons that carry meaning have text or an accessible name; icons that duplicate adjacent text are `aria-hidden`.
- The eggless indicator uses icon + text; it is never icon-only.
- No autoplay video, audio or animated GIF. If video is added later, captions and a transcript are required.

## 10. Tables

- Use real `<table>` with `<caption>`, `<thead>`, `<th scope="col">`/`scope="row"` where applicable.
- Sortable headers use a button and `aria-sort`; the current sort is stated in text.
- The caption names the table's content ("Order items", "Payment attempts").
- Row actions include the row identity in their accessible name.
- Responsive stacked views preserve the label/value relationship, using visible labels or `<dl>`, not CSS `::before` content that screen readers may not announce consistently.
- Empty and error states sit inside the table region with a heading, not as a blank table.
- Horizontal scroll, where permitted, is keyboard-scrollable and has a visible affordance; the identifier column remains visible.

## 11. Dialogs, drawers and sheets

Requirements for CMP-03, CMP-39, CMP-53, CMP-108, CMP-112, CMP-120, CMP-127, CMP-130:

1. `role="dialog"` (or `alertdialog` for destructive/consequential) with `aria-modal="true"`.
2. Accessible name from the visible title via `aria-labelledby`; optional description via `aria-describedby`.
3. Focus moves in on open and is trapped.
4. Escape closes unless a destructive action is in flight; if it cannot close, the reason is announced.
5. A visible close control is always present, 44px.
6. Background content is inert and scroll-locked.
7. On close, focus returns to the trigger or the logical next element.
8. Nested dialogs are prohibited. A confirmation is a replacement, not a child, or is rendered inline.
9. Destructive dialogs state the object, the consequence and the required reason.
10. Mobile sheets keep the close control and heading visible while the body scrolls.

## 12. Dynamic content and status messages

| Change | Announcement | Live region |
| --- | --- | --- |
| Cart count/total | Polite: "Cart updated, 3 items" | `role="status"` |
| Add to cart success | Polite, names product | `role="status"` |
| Quantity invalid | Polite with the valid range | `role="status"` |
| Form error summary | Focus + alert | `role="alert"` or focused summary |
| Field error | Associated text | Described by |
| Save success | Polite | `role="status"` |
| Payment status change | Polite/alert depending on outcome | `role="status"` / `role="alert"` |
| Loading region | Hidden "Loading…" once | `aria-busy` |
| Filter result count | Polite | `role="status"` |
| Copy reference | Polite "Copied" | `role="status"` |
| Session expiry | Alert/dialog | `role="alertdialog"` |

Rules:

- Do not announce every keystroke or every price recalculation repeatedly.
- The same message is not duplicated in a toast, live region and page banner.
- `aria-live` regions exist in the DOM before the update; do not create them only when a message appears.
- Decorative spinners are `aria-hidden`; the region carries the text.

## 13. Motion

- Respect `prefers-reduced-motion: reduce`: remove transforms, parallax, slides, scale and staggered reveals; keep opacity/instant state changes where needed for comprehension.
- No auto-rotating hero, carousel or announcement.
- No flashing above three times per second.
- Motion never delays an action or blocks input; maximum transition 320ms.
- Sticky/scrolling effects are not required for any task.
- Hover/focus effects do not move the target away from the pointer.

## 14. Targets, pointer and input

| Requirement | Value |
| --- | --- |
| Customer target | 44×44px minimum; 48px preferred |
| Admin target | 32px visual minimum wrapped to a 44px hit area, or 8px spacing |
| Absolute minimum | 24×24px (2.5.8) with no overlapping targets |
| Inline links in prose | Exempt from target size but must have clear focus and spacing |
| Pointer cancellation | Activate on up/click; no down-only actions |
| Dragging | Always paired with buttons |
| Gestures | Swipe optional; buttons and counters always present |
| Keyboard | No character-key shortcuts |
| Input | Touch, mouse, keyboard and assistive technology work concurrently |

## 15. Time limits and session

- No countdown for carts, quotes, slots or checkout.
- Quote validity is a date, not a ticking timer.
- Slot validity is revalidated on continue with an explanation; no silent expiry.
- Session expiry warns with a dialog that allows extension where safe; otherwise it explains what was preserved and offers sign-in with a return path.
- Payment provider timeouts return to a state that explains what is known and what to do; no data loss.
- Cross-application navigation is an ordinary link. If sign-in is needed, the user is told before leaving the host; no silent host change or token handoff occurs.

## 16. Consistent help and navigation

- Support/contact is in the same relative position in each shell: header utility or the footer "Help" group; checkout has a visible Help link in its minimal header.
- Admin help is in the account menu/help group consistently.
- Navigation order does not change between pages of the same shell.
- The same action uses the same label everywhere ("Add to cart", "Request a quote", "Save draft", "Update fulfilment status").
- Breadcrumbs, back links and the browser Back button all lead somewhere sensible; no history traps.

## 17. Admin-specific obligations

1. Admin tables are keyboard-operable; filters, sort and pagination are reachable without a mouse.
2. Inline editing is not the only way to edit; a detail form exists.
3. Status is text + chip; colour alone never distinguishes Paid from Failed.
4. Payment status is read-only; accessibility does not justify adding a manual "mark as paid".
5. Reorder uses buttons with announced positions; drag is optional.
6. Toasts do not replace inline errors; failed saves remain visible.
7. Destructive actions name the object and require confirmation/reason.
8. Dense 14px text is permitted in tables (scoped refinement R-03) but inputs remain 16px and targets remain at least 44px.
9. Sidebar collapse does not hide the accessible name; icon-only items have labels on focus/hover and in the accessibility tree.
10. Audit/diff drawers expose before/after as text, not colour-coded blocks only.
11. Admin is usable from 320px: the navigation drawer opens/closes with keyboard and screen reader, forms are single-column, lists become record cards, and any genuinely 2D table scroll region is labelled, focusable and keyboard-scrollable.
12. The primary action and required status text remain visible and unclipped at 320px; sticky save bars do not cover the focused field.

## 18. B2B-specific obligations

1. Business context (business name, "Wholesale prices") is available to screen readers on every business page, not only visually.
2. MOQ and step are associated with quantity inputs and stated in text.
3. Applied price source and any missing-configuration notice are real text, not tooltips. Confirmed precedence is active override > applicable tier > base wholesale with no stacking.
4. Quote documents use headings, table captions and `<time>` for dates.
5. Accept/decline dialogs name the total, validity and consequence.
6. Role-based action restrictions are explained in text without leaking permission internals.
7. Reorder review lists skipped items and reasons; no silent omission.

## 18A. Locations-specific obligations (proposed)

1. The directory finder has a visible label; city/service filters expose their options, current selection and result count to assistive technology.
2. Outlet cards are heading links with readable name, city and type; badges are text, not colour-only.
3. Address and hours use structured text/definition lists; `<time>` is used for dates and hours where appropriate. "Open/closed" is never conveyed by colour alone and is omitted unless hours are verified.
4. The map is complementary: an equivalent text address and directions link remain available if the map is unavailable, blocked or consent is declined.
5. Map/directions dialogs trap and restore focus, have an accessible name, and do not autoplay motion.
6. City pages have one h1, a unique title and landmark regions; they are not duplicate doorway pages.
7. Draft/archived outlets return a safe not-found that does not reveal existence; the error state uses the same heading structure as other public errors.
8. No cart, account, price, delivery or pickup control is present on a Locations page; absence of these controls is intentional, not a hidden feature.
9. Location search/filter changes move focus to the results heading or announce the new count via a live region.
10. Admin location editors expose the publish checklist as text with reasons, not a colour-only gate; publish/archive confirmations name the outlet.

## 19. Testing protocol

### 19.1 Automated (supporting evidence only)

- axe-core on every P0 route and state in CI once a test harness exists.
- HTML validation and duplicate-ID checks.
- Contrast checks for token pairs; automated checks cannot validate imagery or meaning.

Automated results never substitute for manual testing.

### 19.2 Manual keyboard

For every P0 route:

1. Tab from the top; confirm skip link, logical order, visible focus.
2. Complete the primary task without a mouse.
3. Open/close every overlay; confirm focus return.
4. Trigger validation; confirm summary, field association and preserved input.
5. Confirm sticky regions do not obscure focus.
6. Confirm no keyboard trap and no character shortcut conflict.

### 19.3 Screen readers

Minimum matrix before launch:

| Combination | Coverage |
| --- | --- |
| NVDA + Firefox (Windows) | Storefront, checkout, B2B application, admin table/editor |
| NVDA + Chrome (Windows) | Storefront, checkout, payment return |
| VoiceOver + Safari (macOS) | Storefront, B2B quotes, admin |
| VoiceOver + Safari (iOS) | Home, catalogue, PDP, cart, checkout, menu |
| TalkBack + Chrome (Android) | Home, catalogue, cart, menu |

Checks: landmarks, headings, names, states, table semantics, form errors, live announcements, dialog focus, image alt, price/status reading.

### 19.4 Visual and environmental

- 200% text zoom and 400% page zoom.
- 320px reflow, including every P0 admin task at 320px.
- Forced-colours mode.
- Reduced motion.
- High contrast / dark mode if later added.
- Virtual keyboard open on checkout and forms.
- Orientation change mid-form.

### 19.5 Severity and release gate

| Severity | Definition | Release effect |
| --- | --- | --- |
| Blocker | A P0 task cannot be completed by keyboard or AT; payment/order data misread; focus trap | Must fix |
| Critical | Missing name/label, error not announced, contrast failure on primary content, dialog focus not returned | Must fix |
| Major | Inconsistent heading order, unclear announcement, target <24px, redundant entry | Must fix before launch |
| Minor | Cosmetic focus offset, non-critical alt wording | Fix in next pass with a recorded exception |

No P0 route ships with a Blocker, Critical or Major accessibility defect. Exceptions require founder approval, a written alternative and a dated remediation plan.

## 20. Known limitations and dependencies

| Item | Status |
| --- | --- |
| Payment provider accessibility | Razorpay is selected, but its hosted checkout accessibility must be assessed before launch with a keyboard and screen reader. BAKINFY controls the surrounding page only; a failing provider flow is a release blocker. |
| Email templates | Not specified; notifications must use semantic HTML and readable plain text. |
| Hindi/Devanagari | No approved font or content; do not claim bilingual accessibility. |
| Admin on 320px | **CONFIRMED supported**; collapsible nav, single-column forms, record cards and labelled 2D-table scrolling. |
| Uploaded reference images | Alt text is not required for customer reference uploads (they are user content); the upload control and preview are labelled. |
| Third-party analytics/consent UI | Not in P0; if added, must meet the same standard. |
| Accessibility statement | Required before launch; not written in this phase. |

## 21. Traceability

| Area | P0 / test reference |
| --- | --- |
| Keyboard, focus, labels, dialogs, tables, announcements | T-X-01 |
| Responsive and reflow | T-X-02, `docs/20` |
| Checkout/payment accessibility | P0-B2C-03–05, T-X-04 |
| B2B forms and quotes | P0-B2B-02–12 |
| Admin tables/editors | P0-ADM-01–19 |
| Locations finder, outlet detail and publication | P0-LOC-01–04 (proposed), §18A |
| Content alt text and publishing | P0-ADM-13, `docs/22` |

## 22. Related documents

- [04 — UI/UX design specification](04-ui-ux-design-specification.md)
- [11 — Quality assurance and testing](11-quality-assurance-and-testing.md)
- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [19 — Interaction and state specification](19-interaction-and-state-specification.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [22 — Visual assets and content guide](22-visual-assets-and-content-guide.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
