# 19 — Interaction and State Specification

> Status: Phase 02.1 specification extended by the UDE amendment. No interaction, endpoint or state machine is implemented. This document defines the required behaviour for later build phases. Domain states and transitions are quoted from `docs/06` and are **CONFIRMED** where marked; unresolved commercial values and policies remain TBD. The baseline defines 35 interactions (`IX-01`–`IX-35`); the UDE amendment adds `IX-36`–`IX-39`, for a target of 39.

## 1. Purpose and scope

This document specifies how the interfaces in `docs/17` behave over time: what triggers an interaction, what the user sees while it runs, what success and failure look like, when controls are disabled, how retry works, and where authority for the result lives.

It covers:

- public navigation, search, discovery and product selection;
- cart, checkout, delivery selection and payment handoff;
- custom-cake enquiry and quote response;
- secure guest/account/B2B quote access and recipient verification;
- optional account actions and guest order access;
- B2B application, verification, bulk ordering, quotes and reorder;
- admin catalogue, pricing, orders, applications, quotes, content, delivery configuration and outlet publication;
- Locations discovery, outlet detail, directions and publication propagation;
- cross-cutting session, permission, unsaved-change, offline and notification behaviour.

It does not define API shapes (`docs/07`), database constraints (`docs/06`), visual tokens (`docs/16`) or acceptance evidence (`docs/23`).

## 2. Interaction principles

1. **The server is the authority.** Price, MOQ, tier application, override, delivery validity, slot availability, payment status, fulfilment status, quote totals and permissions are confirmed by the server. The client may preview but never decide.
2. **No optimistic success.** A success message appears only after server acknowledgement. Optimistic updates are allowed only for reversible, non-financial controls (quantity, visibility toggles) and must revert visibly on failure.
3. **One primary outcome per interaction.** Secondary actions never compete visually or in the tab order with the primary action.
4. **Explain every disabled control.** A disabled primary action has a visible, programmatically associated reason and, where possible, a route to resolve it.
5. **Preserve work on failure.** A failed submit keeps every field, selection and uploaded file that is still valid. Nothing is silently cleared.
6. **Never substitute.** An unavailable date, slot, price or product is shown as unavailable with a reason. The system does not pick a "next best" value.
7. **Never imply a commitment.** Wording such as "reserved", "confirmed", "paid" or "order placed" is used only after the corresponding server state exists.
8. **Idempotency at the boundary.** Submit, pay, accept, decline, convert, publish and status transitions are safe to retry. Double activation is blocked while pending and deduplicated server-side.
9. **Focus follows the result.** Navigation, step change, dialog, error summary and successful status change move focus to the new heading or message.
10. **Motion is feedback, not decoration.** Reduced-motion users receive the same information without transforms, parallax or delayed reveals.

## 3. State vocabulary

### 3.1 Interface states

| State | Meaning | Required UI |
| --- | --- | --- |
| `idle` | Nothing in progress | Normal controls |
| `dirty` | Local changes not saved | Save bar / unsaved guard |
| `validating` | Client or server validation running | Inline progress, controls remain readable |
| `pending` | Submission accepted, result unknown | `aria-busy`, disabled duplicate action, explicit "Saving…/Sending…/Paying…" |
| `success` | Server confirmed | Success message with next step |
| `partial` | Some items or fields succeeded | Per-item status; no blanket success |
| `empty` | Request succeeded with no results | Empty state, distinct from error |
| `error` | Request failed or was rejected | What failed, what was preserved, retry |
| `blocked` | A precondition is not met | Reason + resolution route |
| `stale` | Data changed elsewhere or expired | Refresh / revalidate, never silent overwrite |
| `expired` | Time-bound artefact is past validity | Read-only state + next action |
| `unauthorised` | Authenticated but not permitted | Access-denied state, no data leak |
| `unauthenticated` | No valid session | Sign-in with return path, or guest path |
| `offline` | Network unavailable | Persistent banner; retry when online |

### 3.2 Domain states referenced by interactions

| Domain | States | Authority |
| --- | --- | --- |
| Order | `pending_payment`, `confirmed`, `cancelled`, `completed` | `docs/06` §5 — **CONFIRMED** |
| Payment | `not_started`, `pending`, `authorized`, `paid`, `failed`, `cancelled`, `refund_pending`, `partially_refunded`, `refunded` | `docs/06` §5 — **CONFIRMED** |
| Fulfilment | `not_started`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `picked_up`, `cancelled` | `docs/06` §5 — **CONFIRMED** |
| Business application | `submitted`, `under_review`, `approved`, `rejected`, `needs_information` | `docs/06` §2 |
| Business access | approved + active membership; suspended/rejected removes protected access | `docs/06` §2 — **CONFIRMED** |
| Product | `draft`, `published`, `archived` | `docs/06` §3 |
| Quote | `submitted`, `under_review`, `needs_information`, `quoted`, `accepted`, `declined`, `expired`, `withdrawn`, `converted_to_order` | `docs/06` §8 — **CONFIRMED** |
| Order line/price | Snapshot at placement; never recalculated | `docs/06` §4–5 |

Order, payment and fulfilment are always displayed and changed separately. No interaction may derive one from the other. Quote acceptance is not payment confirmation.

## 4. Feedback, timing and announcement rules

| Event | Visual feedback | Announcement | Timing |
| --- | --- | --- | --- |
| Button activation | Pressed state, then spinner + label change | `aria-busy` on the region; label includes progress | Immediately; no fake progress bar |
| Inline save | Field/row pending | Polite status | Until server responds |
| Page navigation | Link pending only if slow | Route change announces the new h1 | Focus to h1 or main |
| Validation error | Error summary + field errors | Error summary focused | On submit or blur |
| Success | Inline panel or page state | Polite status, or heading focus on new page | After server confirmation |
| Destructive result | Dialog closes, list/detail updates | Result announced | After server confirmation |
| Copy | "Copied" for 2s | Polite | 2s |
| Toast | Non-blocking, max 1 visible | Polite | 4s; errors persist until dismissed |
| Loading skeleton | Matches final layout | Parent `aria-busy` + hidden "Loading" | Only if load exceeds 200ms |
| Offline | Persistent banner | Polite once | Until online |

Rules:

- An error that changes what the user can do is an inline alert, not only a toast.
- A toast never contains the only copy of a reference, total or required action.
- Repeated identical errors are not re-announced on every keystroke.
- `role="alert"` is reserved for failures that need immediate attention; routine success uses `role="status"`.
- A spinner is never the only indicator; the accessible name changes ("Pay ₹…" → "Opening payment…").

## 5. Public and B2C interactions

### IX-01 — Primary navigation and Shop disclosure
**Pages:** PG-PUB-01–13 · **Components:** CMP-01, CMP-02 · **P0:** P0-SF-01, P0-SF-10

| Aspect | Specification |
| --- | --- |
| Precondition | Navigation items are published and permitted for the current channel. |
| Trigger | Click, Enter or Space on a nav item; Shop opens a disclosure panel. |
| Sequence | 1) Activate item. 2) If it is a link, navigate. 3) If it is Shop, open the panel and move focus to its first link. 4) Escape, outside click or route change closes. |
| Pending | None; navigation is immediate. A slow route shows the global route progress indicator. |
| Success | Destination page loads with focus on its h1. Current item receives `aria-current="page"`. |
| Empty | A category with no visible children is not rendered in the panel. |
| Failure / retry | Route error boundary shows "This page didn't load" + Try again + Home. Panel data failure shows "Categories unavailable" + View all + Close; never an empty panel. |
| Disabled | Items for unpublished routes are absent, not disabled. |
| Data authority | Server-rendered navigation from visible categories and approved content. No client filtering of hidden categories. |
| A11y / focus | Disclosure button has `aria-expanded`; Escape returns focus to trigger; arrow keys move within the panel; no hover-only opening. |
| Prohibited | Mega-menu with promotional imagery that hides the category list; auto-opening on hover. |

### IX-02 — Mobile menu
**Pages:** all public/business pages below 1024px · **Components:** CMP-03 · **P0:** P0-SF-10

| Aspect | Specification |
| --- | --- |
| Precondition | Viewport <1024px. |
| Trigger | Menu button. |
| Sequence | 1) Open drawer, lock body scroll, focus Close. 2) Expand Shop in place. 3) Follow a link → drawer closes immediately and route changes. 4) Escape/scrim/Close dismisses. |
| Pending | None. |
| Success | Drawer closes; focus returns to the trigger if the route did not change. |
| Empty | No visible categories → Shop group omitted; primary links remain. |
| Failure / retry | Navigation failure follows the global route error boundary. |
| Disabled | Not applicable. |
| Data authority | Same server navigation as desktop. |
| A11y / focus | `role="dialog"`, `aria-modal`, focus trap, 44px rows, hidden from AT when closed, safe-area padding. |
| Prohibited | Nested drawers; closing animation that delays navigation. |

### IX-03 — Search
**Pages:** PG-PUB-04, header on all public pages · **Components:** CMP-04, CMP-36, CMP-37 · **P0:** P0-SF-05, P0-B2C-02

| Aspect | Specification |
| --- | --- |
| Precondition | Search is available; query is non-empty after trim. |
| Trigger | Submit from header overlay or search page. |
| Sequence | 1) Trim query. 2) Navigate to `/search?q=…`. 3) Server returns visible, channel-eligible products. 4) Results heading and count announced. |
| Pending | Submit button pending; input remains editable; duplicate submission blocked. |
| Success | Results grid with query echoed and count from server. |
| Empty | "No results for '{query}'" + visible category suggestions + Browse all. No invented "did you mean". |
| Failure / retry | "Search is unavailable" + Try again + Browse categories; query preserved. Rate limit states the wait window from the server. |
| Disabled | Submit disabled for empty query; no disabled state for a valid query. |
| Data authority | Server search. B2B-only and unpublished products never appear for anonymous/B2C users. |
| A11y / focus | Search page h1 focused after navigation; results count in a polite region; Escape clears the overlay then closes it. |
| Prohibited | Client-side filtering of a full catalogue; fake suggestions; search history without disclosure. |

### IX-04 — Browse, filter, sort and paginate
**Pages:** PG-PUB-02/03/04 · **Components:** CMP-08, CMP-14–17, CMP-36, CMP-90 · **P0:** P0-SF-02, P0-SF-03, P0-B2C-01, P0-B2C-02

| Aspect | Specification |
| --- | --- |
| Precondition | Catalogue is published and channel-visible. |
| Trigger | Select/deselect a filter, change sort, change page, remove a chip, or clear all. |
| Sequence | 1) Update URL. 2) Keep the grid dimensions stable. 3) Request server results. 4) Replace grid, count and pagination. 5) Announce count. |
| Pending | Grid `aria-busy`; previous results remain at reduced emphasis until replaced, or skeleton rows matching the grid. Sort/controls disabled only while a request is in flight. |
| Success | Results and URL agree; applied chips reflect every active filter; back/forward restores state. |
| Empty | "No products match these filters" + Clear all + relevant category links. Preserve the user's filters in the message. |
| Failure / retry | "We couldn't load these products" + Retry (same filters) + Clear filters. Do not show stale results as current without a stale marker. |
| Disabled | A filter with zero matching results may be disabled only if the facet count is real and explained; otherwise it remains selectable and produces the empty state. |
| Data authority | Server facets and counts. No client-side count guesses. |
| A11y / focus | Filter groups are labelled fieldsets; mobile filters are a modal sheet with Apply/Clear; focus returns to the Filters button; pagination keeps focus on the results heading or current page link. |
| Prohibited | Infinite scroll for indexable catalogue; hidden "load more" as the only path; filters that silently reset on page change. |

### IX-05 — Product option selection
**Pages:** PG-PUB-05, PG-B2B-05 · **Components:** CMP-09, CMP-11, CMP-12, CMP-19 · **P0:** P0-SF-04, P0-B2C-03, P0-B2B-05

| Aspect | Specification |
| --- | --- |
| Precondition | Product is published, visible in the channel and has selectable options. |
| Trigger | Select a size/flavour/pack; change quantity. |
| Sequence | 1) Validate the combination client-side for immediate feedback. 2) Update selected state. 3) Request/confirm server price and availability for that exact combination. 4) Announce price and availability. |
| Pending | Price skeleton with reserved width; add-to-cart disabled with "Checking availability…". |
| Success | Price, availability and add-to-cart reflect the selected variant from the server. |
| Empty | No options configured → single implicit variant; no selector rendered. |
| Failure / retry | Price/availability error: "We couldn't confirm this option" + Retry. Add remains disabled. Do not retain the previous variant's price. |
| Disabled | Unavailable combination disabled with a visible reason; never auto-substituted. |
| Data authority | Server variant, price and availability. Client never computes a delta beyond display formatting. |
| A11y / focus | Radio group with legend; selection announced; price change in a polite live region; unavailable reason linked. |
| Prohibited | Selecting the first variant silently when it is unavailable; showing a price before the variant is resolved. |

### IX-06 — Add to cart (B2C)
**Pages:** PG-PUB-05, PG-B2C-01 · **Components:** CMP-20, CMP-21, CMP-22 · **P0:** P0-B2C-03, P0-B2C-05

| Aspect | Specification |
| --- | --- |
| Precondition | Product and variant are purchasable; quantity satisfies server rules; not quote-only. |
| Trigger | "Add to cart". |
| Sequence | 1) Submit product, variant, quantity and idempotency key. 2) Server validates price/availability and writes the cart. 3) Return updated cart count and line. 4) Show confirmation with View cart. |
| Pending | Button `aria-busy`, label "Adding…", duplicate clicks ignored, quantity/options locked. |
| Success | Cart count updates; confirmation names the product and quantity; View cart link available; focus stays on the button unless a drawer opens. |
| Empty | Not applicable. |
| Failure / retry | Inline error on the purchase panel: out of stock, price changed, cart limit, session error. Preserve selection; offer Retry or Remove. Do not increment the cart badge. |
| Disabled | Missing variant, unavailable product, unresolved price, quote-only item or invalid quantity — each with a reason. |
| Data authority | Server cart and price. Client badge is a projection only. |
| A11y / focus | Success announced politely; if a cart drawer opens, focus moves into it and returns on close; error linked to the button. |
| Prohibited | "Buy now", deposits, fake scarcity, cart count increments before confirmation. |

### IX-07 — Cart quantity, removal and price changes
**Pages:** PG-B2C-01 · **Components:** CMP-13, CMP-21, CMP-22, CMP-60 · **P0:** P0-B2C-03, P0-B2C-05

| Aspect | Specification |
| --- | --- |
| Precondition | Cart exists and the line belongs to the current cart. |
| Trigger | Change quantity, remove line, undo remove, acknowledge price change. |
| Sequence | 1) Apply optimistic quantity or mark line pending. 2) Submit to server. 3) Reconcile line, totals and any warnings. 4) On failure, revert and explain. |
| Pending | Row pending; totals marked "Updating…"; checkout disabled while reconciliation is unresolved. |
| Success | Server totals replace optimistic values; if the price changed, show old → new and require "Update cart" before checkout. |
| Empty | Removing the last line replaces the cart with the empty state; summary disappears; no ₹0 total. |
| Failure / retry | Revert optimistic change; banner "We couldn't update your cart" + Retry; line remains editable. Unavailable line: freeze quantity, offer Remove. Session ended: explain and offer restore/shop. |
| Disabled | Checkout disabled while any line is unavailable, price-changed, or pending. |
| Data authority | Server cart, price and availability. |
| A11y / focus | Quantity label includes the product; removal announces the new count and total; no focus loss when a row is removed. |
| Prohibited | Recalculating line totals in the browser as the source of truth; hiding a price increase inside the total only. |

### IX-08 — Checkout step 1: contact and delivery method
**Pages:** PG-B2C-02 · **Components:** CMP-23, CMP-24, CMP-29, CMP-60, CMP-62 · **P0:** P0-B2C-04, P0-B2C-10

| Aspect | Specification |
| --- | --- |
| Precondition | Cart is non-empty and reconciled; checkout is enabled. |
| Trigger | Continue from step 1. |
| Sequence | 1) Validate contact and delivery method. 2) Check serviceability when delivery is selected. 3) Persist the step server-side or in the checkout session. 4) Advance to Date & time. |
| Pending | Continue pending; fields locked; duplicate submission blocked. |
| Success | Step 2 heading focused; stepper updates; contact/address summary available for review. |
| Empty | Not applicable. |
| Failure / retry | Field errors + summary; server failure preserves all values and shows Retry. Not serviceable: explain and offer pickup if enabled or contact; do not advance. |
| Disabled | Continue disabled only while pending or while a required method is unavailable; disabled reason visible. |
| Data authority | Server validates serviceability, method availability and field rules. No fee is invented client-side. |
| A11y / focus | Error summary receives focus; `autocomplete` tokens; address fields grouped; "not serviceable" announced. |
| Prohibited | Requiring an account; silently defaulting to delivery when pickup-only; auto-detecting location without consent. |

### IX-09 — Address serviceability check
**Pages:** PG-B2C-02, PG-B2B-07 · **Components:** CMP-24, CMP-60 · **P0:** P0-B2C-04, P0-B2C-10

| Aspect | Specification |
| --- | --- |
| Precondition | Delivery is selected; PIN and required address fields are present. |
| Trigger | PIN blur, address change, or Continue. |
| Sequence | 1) Submit PIN/area to the server. 2) Return serviceable/not serviceable with the configured zone name. 3) Invalidate any previously selected date/slot if the zone changed. |
| Pending | Inline "Checking delivery area…" on the address group; Continue disabled. |
| Success | "Delivery available to {area}" from server; slot step can load. |
| Empty | No configured zone for the PIN → "We don't currently deliver to this PIN" + pickup option if enabled + contact. |
| Failure / retry | "We couldn't check this PIN" + Retry; checkout cannot advance until resolved. |
| Disabled | Address fields that cannot be edited while checking; Continue with reason. |
| Data authority | Server zones and rules. No client-side PIN list. |
| A11y / focus | Result announced; error/notice associated with the PIN field and the group. |
| Prohibited | Guessing serviceability; retaining a slot from a different zone; showing a fee before it is configured. |

### IX-10 — Delivery date selection
**Pages:** PG-B2C-03 · **Components:** CMP-26, CMP-60 · **P0:** P0-B2C-10

| Aspect | Specification |
| --- | --- |
| Precondition | Address is serviceable (delivery) or pickup is selected; server returns configured dates. |
| Trigger | Select a date tile. |
| Sequence | 1) Select date. 2) Request slots for that date/zone/method. 3) Clear any slot that is not valid for the new date. 4) Enable Continue only when a date and slot are selected. |
| Pending | Date tile selected immediately; slot region loading; Continue disabled. |
| Success | Slots render for the exact date; selection announced. |
| Empty | "No delivery dates are available" + contact/pickup alternative; no calendar with invented dates. |
| Failure / retry | "We couldn't load dates" + Retry; if dates expire while open, refresh with a notice and clear invalid selection. |
| Disabled | Dates disabled with a reason where the server provides one (holiday, cutoff, no slots); not merely greyed out. |
| Data authority | Server-configured dates only. No date arithmetic in the client beyond display. |
| A11y / focus | Radio group; accessible name includes weekday, day and month; disabled reason associated; no date-picker-only interaction. |
| Prohibited | Showing a full month calendar with fabricated availability; auto-selecting the first date; hiding all dates without explanation. |

### IX-11 — Delivery slot selection and expiry
**Pages:** PG-B2C-03 · **Components:** CMP-27, CMP-60 · **P0:** P0-B2C-10

| Aspect | Specification |
| --- | --- |
| Precondition | A valid date is selected and slots are configured. |
| Trigger | Select a slot; Continue; slot becomes invalid while the page is open. |
| Sequence | 1) Select slot. 2) On Continue, revalidate slot/date/zone/price. 3) If valid, advance to Review. 4) If invalid, return to Date & time with the exact reason. |
| Pending | Continue pending; slot rows locked; no duplicate submission. |
| Success | Review step shows the exact date and window; stepper updates. |
| Empty | "No time slots for this date" + choose another date; no substitution. |
| Failure / retry | Expired/full slot: "That slot is no longer available" + refreshed list; selection cleared; retry by choosing again. Network failure: Retry revalidates, never assumes. |
| Disabled | Unavailable slots disabled with reason; Continue disabled without a valid slot. |
| Data authority | Server. Capacity is not implied unless the capacity model is approved. |
| A11y / focus | Error summary/alert on return; focus to the slot group; selection and invalidation announced. |
| Prohibited | Keeping an expired slot on review; showing "only 2 left" without real capacity; auto-moving to another slot. |

### IX-12 — Review and payment handoff
**Pages:** PG-B2C-02 (step 3), PG-B2B-07 · **Components:** CMP-22, CMP-28, CMP-30, CMP-61 · **P0:** P0-B2C-04, P0-B2C-05, P0-B2C-06

| Aspect | Specification |
| --- | --- |
| Precondition | Contact, method, address, date and slot are valid; cart is reconciled; terms consent is required and unticked. |
| Trigger | "Pay securely" / "Place order and pay". |
| Sequence | 1) Validate review and consent. 2) Create/reuse an idempotent order draft and payment attempt server-side. 3) Redirect to the provider or open the approved handoff. 4) On return, show "Confirming payment" until server verification. |
| Pending | Button "Opening payment…", disabled; order creation pending; no second attempt created by double click. |
| Success | Only after verified server state `paid`: confirmation page with order reference and separate order/payment/fulfilment statuses. The order moves `pending_payment → confirmed` only on verified paid. |
| Empty | Not applicable. |
| Failure / retry | Provider failure: return to review with `payment_status=failed`, amount and order reference preserved; Retry creates a new attempt for the same order and must not overwrite an earlier success. Cancelled: `cancelled`, retry allowed. Amount mismatch/signature failure: generic failure + support reference; never mark paid. An `authorized` result is shown as authorised, not paid. |
| Disabled | Pay disabled when review invalid, terms unchecked, total unresolved, provider unavailable, or a payment is pending. |
| Data authority | Server creates provider order and amount; client-submitted amount is ignored. Webhook/verification is the only proof of payment. |
| A11y / focus | Amount and provider in text; on return, focus to the payment status heading; pending `aria-busy`; failure alert with recovery action. |
| Prohibited | Collecting card data in BAKINFY UI; showing success on redirect alone; treating `authorized` as `paid`; "mark as paid"; combining order/payment/fulfilment. |

### IX-13 — Payment return and verification
**Pages:** PG-B2C-04, PG-B2C-07 · **Components:** CMP-46, CMP-63, CMP-64 · **P0:** P0-B2C-06, P0-B2C-07, P0-B2C-08

| Aspect | Specification |
| --- | --- |
| Precondition | User returns from the provider with an order reference (and provider parameters). |
| Trigger | Return URL load; webhook may arrive before or after. |
| Sequence | 1) Load order by opaque reference and authorised access. 2) If verification is pending, poll/revalidate a bounded number of times with a visible state. 3) Render the server status when resolved. 4) If still pending, explain and offer refresh/support; never guess. |
| Pending | "Confirming your payment" with order reference; page remains usable; no confetti. |
| Success | `payment_status=paid` + order reference + order status and fulfilment status (separate) + next steps. |
| Empty | Order not found or access denied → generic not-found; never reveal whether another customer's order exists. |
| Failure / retry | `failed`/`cancelled`: explain, show Retry payment (new attempt) and support. Verification timeout: keep pending state, offer Refresh and support; do not say failed without server evidence. |
| Disabled | Payment retry disabled while an attempt is pending. |
| Data authority | Server order and payment status only. Query-string status is never trusted. |
| A11y / focus | Status heading focused on load; changes announced; error uses alert; reference copy available. |
| Prohibited | Celebratory copy before verified payment; exposing provider payload; refreshing automatically forever. |

### IX-14 — Order confirmation access and print
**Pages:** PG-B2C-04/07 · **Components:** CMP-48, CMP-63, CMP-64, CMP-65 · **P0:** P0-B2C-07, P0-B2C-08

| Aspect | Specification |
| --- | --- |
| Precondition | Order exists and the viewer is the owner session, a guest with a valid secure token and verified order contact channel, an authorised business member or permitted staff. An order number/reference alone never authorises access. |
| Trigger | Confirmation load, order detail open, Print/Save. |
| Sequence | 1) Authorise access. 2) Render immutable snapshot. 3) Print uses the print stylesheet with navigation/actions hidden. |
| Pending | Skeleton document; no partial totals presented as final. |
| Success | Complete order document with order, payment and fulfilment statuses separately labelled. |
| Empty | Missing optional data renders "Not recorded", never blank or invented. |
| Failure / retry | Load error: Retry + support + reference. Access denied/unverified: verification gate for a guest or generic safe not-found; no order data or existence leak. |
| Disabled | Print disabled only while the document is incomplete/loading. |
| Data authority | Immutable order snapshot; no live re-pricing. |
| A11y / focus | Document headings; table captions; `<time>`; print preserves status, reference and totals. |
| Prohibited | Showing internal notes to customers; recalculating historical totals. |

### IX-15 — Custom-cake enquiry and reference upload
**Pages:** PG-PUB-06 · **Components:** CMP-41–45, CMP-60 · **P0:** P0-B2B-10

| Aspect | Specification |
| --- | --- |
| Precondition | Enquiries are open; required fields are known; upload rules are configured. |
| Trigger | Submit enquiry; add/remove reference image. |
| Sequence | 1) Validate fields, consent and file. 2) Upload to signed storage if present. 3) Submit enquiry with an idempotency key. 4) Redirect to the enquiry-received state with a reference. |
| Pending | Submit "Sending…", disabled; upload progress per file; fields preserved. |
| Success | Enquiry received page with reference, submitted summary, next steps, secure quote-status link when available. |
| Empty | Not applicable. |
| Failure / retry | Field errors + summary; upload rejection names type/size from configuration; server failure preserves fields and file where possible; retry does not duplicate the enquiry. Rate limit states the wait window. |
| Disabled | Submit disabled while pending or when enquiries are closed; closed state explains and offers contact. |
| Data authority | Server validates and stores the enquiry; no price, deposit, lead time or acceptance is promised. |
| A11y / focus | Error summary focused; file input keyboard-operable; counter associated; success heading focused. |
| Prohibited | Instant price; "we'll call within 24 hours" unless approved; required GSTIN or account. |

### IX-16 — Guest custom-cake quote acceptance or decline
**Pages:** PG-PUB-08 · **Components:** CMP-46, CMP-50–53 · **P0:** P0-B2B-10

| Aspect | Specification |
| --- | --- |
| Precondition | Quote is `quoted`, within validity, and the visitor has completed secure-link access and recipient verification through IX-35. The quote is not already accepted/declined/withdrawn/expired/converted. |
| Trigger | Accept or Decline after the verification gate is satisfied. |
| Sequence | 1) Open confirmation naming the total, validity and consequence. 2) Require explicit confirm; decline reason optional per policy. 3) Submit idempotently with the verified access context. 4) Render the new state in place. |
| Pending | Confirm pending; dialog cannot be dismissed into a success state; duplicate blocked. |
| Success | Accepted: status `accepted`, acceptance timestamp and immutable terms snapshot, next step. Declined: status `declined` and optional reason confirmation. Neither creates a paid order. |
| Empty | No quote yet: after verification, "Your enquiry is being reviewed" with the enquiry summary and `submitted`/`under_review`/`needs_information` state. |
| Failure / retry | Expired: document remains readable, Accept disabled, "Expired on {date}" + request new. Conflict/already actioned: refresh state. Network: preserve, Retry. Unverified/unauthorised: no details or actions, safe verification gate. |
| Disabled | Accept disabled when expired, withdrawn, converted, unverified or pending; reason visible. |
| Data authority | Server validates token, verification, validity and state. Acceptance records terms; conversion preserves quoted terms and is idempotent. |
| A11y / focus | Alertdialog names amount/consequence; focus to heading on success; status text. |
| Prohibited | Revealing details before verification; countdown timers; accepting on behalf of another person; implying payment. |

## 6. Account interactions (conditional)

### IX-17 — Sign-in, session expiry and return
**Pages:** PG-B2C-08, PG-B2C-09, PG-B2C-05–07 · **Components:** CMP-66, CMP-70–72 · **P0:** P0-B2C-08, P0-B2C-09 (conditional)

| Aspect | Specification |
| --- | --- |
| Precondition | Account model is approved and enabled. If deferred, all account routes are absent and this interaction does not ship. |
| Trigger | Sign in, sign out, access a protected route, session expiry. |
| Sequence | 1) Validate credentials server-side. 2) Create session. 3) Redirect only to a validated internal return path. 4) Expired session prompts with return path; safe drafts preserved only where specified. |
| Pending | Submit pending; duplicate blocked; no credential echo. |
| Success | Return to the intended page or account overview; focus to h1. |
| Empty | Not applicable. |
| Failure / retry | Generic invalid credentials; rate limit with wait; locked account with support; network Retry. No account enumeration. |
| Disabled | Submit disabled while pending; fields remain editable after failure. |
| Data authority | Server session and permissions. |
| A11y / focus | Error summary; `autocomplete`; show-password toggle; session dialog focus. |
| Prohibited | Open redirects; social login not approved; revealing whether an email exists. |

## 7. B2B interactions

### IX-18 — Business application
**Pages:** PG-B2B-02 · **Components:** CMP-25, CMP-62, CMP-71, CMP-75 · **P0:** P0-B2B-02

| Aspect | Specification |
| --- | --- |
| Precondition | Application intake is open; account mode is known. |
| Trigger | Continue/Submit application. |
| Sequence | 1) Validate current step. 2) Advance to review. 3) Submit idempotently. 4) Create application in `submitted`. 5) Show reference and status route. |
| Pending | Submit pending; duplicate blocked; data preserved. |
| Success | `submitted` status hero, reference, timeline, next steps. |
| Empty | Not applicable. |
| Failure / retry | Field errors; duplicate application explains existing status and offers sign-in/status; rate limit; server failure preserves all fields. |
| Disabled | Submit disabled when required fields/consent missing; no disabled state for a valid application. |
| Data authority | Server creates the application; no account is approved automatically. |
| A11y / focus | Step change focuses h2; error summary; consent not pre-ticked. |
| Prohibited | Requiring GSTIN/documents by default; promising approval or timing. |

### IX-19 — Application status and requested information
**Pages:** PG-B2B-03 · **Components:** CMP-46, CMP-69, CMP-76 · **P0:** P0-B2B-03

| Aspect | Specification |
| --- | --- |
| Precondition | Applicant has a secure status link or signed-in access. |
| Trigger | Load status; submit requested information. |
| Sequence | 1) Load application by opaque reference. 2) Render exact status and timeline. 3) If `needs_information`, show requested fields/reason. 4) Submit response; status returns to `under_review`. |
| Pending | Response submit pending; fields preserved. |
| Success | Updated status and timeline; confirmation announced. |
| Empty | No application found → generic not-found + start application + contact. |
| Failure / retry | Load Retry; submit failure preserves input; expired request explains and offers contact. |
| Disabled | Response form unavailable if status is not `needs_information`; reason shown. |
| Data authority | Server status. Internal reviewer notes are never exposed. |
| A11y / focus | Timeline readable as a list; success heading focus; alert not over-announced. |
| Prohibited | Exposing reviewer identity/notes; promising a decision date. |

### IX-20 — B2B catalogue and bulk add (MOQ/step)
**Pages:** PG-B2B-04/05/06 · **Components:** CMP-20b, CMP-21b, CMP-73b, CMP-77–79 · **P0:** P0-B2B-04, P0-B2B-05, P0-B2B-06, P0-B2B-07, P0-B2B-08

| Aspect | Specification |
| --- | --- |
| Precondition | Business is approved with active membership; product is B2B-visible and has a resolved or base price. |
| Trigger | Set quantity; Add to cart. |
| Sequence | 1) Validate numeric input against MOQ/step supplied by server. 2) Request server price for the exact quantity. 3) Add idempotently. 4) Update cart line and totals. |
| Pending | Quantity/price "Checking…"; Add disabled; duplicate blocked. |
| Success | Added quantity and applied price source (only when precedence is approved) or base price + pending notice. |
| Empty | No B2B products → "Wholesale catalogue is being prepared" + contact; never B2C fallback. |
| Failure / retry | Below MOQ: "Minimum order is {n}" + next valid quantity. Step invalid: nearest valid quantities. Price missing: add disabled + Request a quote. Network: Retry. |
| Disabled | Add disabled for below-MOQ, invalid step, unavailable, must-quote, unresolved price without base. |
| Data authority | Server resolves price/tier/override; client never claims "best price". |
| A11y / focus | MOQ/step hint associated with quantity; violation announced; price source text. |
| Prohibited | Applying an unapproved precedence; silently rounding quantity; showing B2C price as a fallback. |

### IX-21 — B2B quote request
**Pages:** PG-B2B-11 · **Components:** CMP-80, CMP-83 · **P0:** P0-B2B-10

| Aspect | Specification |
| --- | --- |
| Precondition | Approved business; quote requests open. |
| Trigger | "Request a quote" from catalogue, product or quotes page. |
| Sequence | 1) Add product/variant and requested quantity. 2) Validate availability and request rules. 3) Submit request. 4) Return to the quotes list with the new `submitted` request. |
| Pending | Submit pending; items preserved; duplicate blocked. |
| Success | Request appears with state `submitted` and reference; the user may open `/business/quotes/[quoteId]`. |
| Empty | No lines yet → "Add a product to request a quote"; no empty submit. |
| Failure / retry | Unavailable product flagged with remove/replace; validation errors; server failure preserves lines; Retry. |
| Disabled | Submit disabled with no lines, missing required date/location per rules, or pending. |
| Data authority | Server creates the request; no price is shown or promised. |
| A11y / focus | Combobox pattern for product search; error summary; new request heading focus. |
| Prohibited | Showing an estimated total; creating an order; implying instant response. |

### IX-22 — B2B quote acceptance or decline
**Pages:** PG-B2B-12 · **Components:** CMP-50–53, CMP-82 · **P0:** P0-B2B-10

| Aspect | Specification |
| --- | --- |
| Precondition | Approved business with an active membership and tenant scope, authorisation to accept, quote `quoted`, within validity. `quoteId` is not an access credential. |
| Trigger | Accept/Decline. |
| Sequence | 1) Confirmation names total, validity and consequence. 2) Submit idempotently. 3) Update status in place. 4) If accepted, show conversion/order state when it exists. |
| Pending | Pending; duplicate blocked; no navigation into a false success. |
| Success | `accepted` with timestamp and immutable terms snapshot; converted order link only when the server has created it. Acceptance is not payment. |
| Empty | Unknown, unauthorised or other-tenant quote → safe not-found; no blank document or existence leak. |
| Failure / retry | Expired, declined, converted, unauthorised role, conflict, network — each explicit; never imply success. |
| Disabled | Accept disabled with reason for expired/converted/unauthorised/pending. |
| Data authority | Server validates state, role and validity; conversion preserves quote terms. |
| A11y / focus | Dialog focus; status heading on result; error alert. |
| Prohibited | Countdown; editing quoted prices in the customer view; converting before acceptance. |

### IX-23 — B2B reorder
**Pages:** PG-B2B-09/10 · **Components:** CMP-81 · **P0:** P0-B2B-11

| Aspect | Specification |
| --- | --- |
| Precondition | Prior order belongs to the business; user has reorder permission. |
| Trigger | Reorder. |
| Sequence | 1) Revalidate every line for publication, B2B visibility, price, MOQ/step and availability. 2) Show a review of changes. 3) On confirm, add available lines to the cart. 4) Report skipped lines. |
| Pending | "Checking availability…"; confirm disabled. |
| Success | Cart contains only confirmed-available lines; skipped lines listed with reasons; cart count updated. |
| Empty | No lines can be reordered → "None of these items are currently available" + browse + quote request. |
| Failure / retry | Revalidation failure: no cart changes; Retry. Add failure: partial state explained with per-line status; retry only failed lines. |
| Disabled | Confirm disabled until review is complete; reorder absent for unauthorised users. |
| Data authority | Server revalidates live price/eligibility; no historical price applied silently. |
| A11y / focus | Review table; changes as text; confirmation names consequences; focus to result. |
| Prohibited | Direct order placement; assuming old prices; adding unavailable lines silently. |

## 8. Admin interactions

### IX-24 — Admin sign-in and session
**Pages:** `/login` (PG-ADM-17) · **Components:** CMP-70–72 · **P0:** P0-ADM-01

| Aspect | Specification |
| --- | --- |
| Precondition | Staff account exists with an active role. |
| Trigger | Sign in; session expiry; unauthorised route. |
| Sequence | 1) Authenticate server-side. 2) Apply role/permission. 3) Redirect to validated internal path. 4) Expired session prompts; unsaved safe drafts only where specified. |
| Pending | Pending; duplicate blocked. |
| Success | Admin shell with h1 focus; current nav item. |
| Empty | Not applicable. |
| Failure / retry | Generic invalid credentials; rate limit; locked account; network Retry. 403: shell preserved + "You don't have access" + back. |
| Disabled | Submit disabled while pending only. |
| Data authority | Server session, role and permission. No client-only role checks. |
| A11y / focus | Error summary; no credential echo; session dialog focus. |
| Prohibited | Public admin registration; shared customer/admin sessions; showing which permission exists to an unauthorised user beyond a safe explanation; open redirect. |

### IX-25 — Product create, publish and archive
**Pages:** PG-ADM-03/04 · **Components:** CMP-95–99, CMP-103/104 · **P0:** P0-ADM-02, P0-ADM-03

| Aspect | Specification |
| --- | --- |
| Precondition | User has catalogue permission; category exists. |
| Trigger | Save draft, Publish, Archive, Restore. |
| Sequence | 1) Validate the active tab and checklist. 2) Save with version/optimistic concurrency. 3) Publish only when required items pass; confirm. 4) Invalidate public cache tags; audit. |
| Pending | Save/publish pending; navigation guarded; duplicate blocked. |
| Success | Saved/published/archived state with timestamp and actor; public page reflects within the documented cache window. |
| Empty | New product has no media/variants yet → checklist shows failures with links. |
| Failure / retry | Field errors focus the tab/field; conflict "Updated elsewhere — review"; server failure preserves draft; Retry. Publish blocked lists exact failures. |
| Disabled | Publish disabled with checklist reasons; archive disabled when already archived; price fields disabled without permission. |
| Data authority | Server validates slugs, prices, channel rules and checklist. |
| A11y / focus | Tab error summary; first invalid field focused; save status announced. |
| Prohibited | Publishing without required price/media/SEO per checklist; auto-publish; deleting referenced products. |

### IX-26 — Price, quantity tier and override editing
**Pages:** PG-ADM-04/09 · **Components:** CMP-73b, CMP-102, CMP-115 · **P0:** P0-ADM-06, P0-B2B-07

| Aspect | Specification |
| --- | --- |
| Precondition | User has pricing permission; variant exists; business approved for overrides. |
| Trigger | Edit B2C/B2B price, add/edit tier, add/expire override. |
| Sequence | 1) Validate amount in INR/paise, ranges and overlap. 2) Save with reason. 3) Audit. 4) Revalidate affected product/cart prices; show impact preview where available. |
| Pending | Row/panel pending; duplicate blocked. |
| Success | Persisted values and audit entry; public/B2B pages reflect after cache invalidation. |
| Empty | No tiers → "No quantity tiers" + Add tier. No overrides → "No negotiated prices". |
| Failure / retry | Invalid amount, overlapping range, duplicate active price, past validity, conflict — field-level errors; preserve input; Retry. |
| Disabled | Save disabled when validity/range/scope is invalid or an active overlap would create ambiguous pricing; values remain TBD until founder-supplied. |
| Data authority | Server validates ranges, scope and confirmed precedence (active override > applicable tier > base wholesale, no stacking); client never computes applied price. |
| A11y / focus | Table inputs labelled by range; error summary; currency context in text. |
| Prohibited | Stacking sources; treating precedence as unresolved; negative/zero price unless explicitly allowed; "best price" claims. |

### IX-27 — Order fulfilment transition
**Pages:** PG-ADM-07 · **Components:** CMP-64, CMP-106, CMP-110, CMP-112 · **P0:** P0-ADM-10, P0-ADM-11, P0-ADM-12

| Aspect | Specification |
| --- | --- |
| Precondition | Staff has order permission; order exists; requested transition is allowed by the confirmed tables in §10. |
| Trigger | "Update fulfilment status". |
| Sequence | 1) Show current → next and allowed options. 2) Require reason where audited. 3) Confirm. 4) Server revalidates and writes history. 5) Refresh status and timeline. |
| Pending | Dialog confirm pending; duplicate blocked. |
| Success | New fulfilment status with actor/time; order and payment statuses remain separate. If `delivered` or `picked_up` is reached, the order may move to `completed` under the confirmed rules. |
| Empty | No status history → "No status changes recorded". |
| Failure / retry | Invalid transition, stale order, permission, network — dialog error; no change; Retry/refresh. |
| Disabled | Disallowed transitions absent or disabled with reason; payment controls absent; refund absent until policy approved. |
| Data authority | Server transition table and audit. |
| A11y / focus | Alertdialog; focus to status heading after; status text in table. |
| Prohibited | "Mark as paid"; mutating payment from this dialog; bulk status changes in P0. |

### IX-28 — Business application decision
**Pages:** PG-ADM-08/09 · **Components:** CMP-113–115 · **P0:** P0-ADM-13

| Aspect | Specification |
| --- | --- |
| Precondition | Application exists; reviewer has permission; status is actionable. |
| Trigger | Approve, Reject, Request information, Suspend, Reactivate. |
| Sequence | 1) Open decision dialog. 2) Require reason for reject/suspend/request-info. 3) Confirm. 4) Server updates application and business access. 5) Audit and notify (if notifications exist). |
| Pending | Pending; duplicate blocked. |
| Success | Exact new status; timeline entry; access changes take effect on next request. |
| Empty | No applications → empty state + filter reset. |
| Failure / retry | Conflict/already decided → refresh; validation error; permission; network Retry. |
| Disabled | Decision unavailable for final states without an allowed transition; reason shown. |
| Data authority | Server. Approval requires the approved status + active membership rule. |
| A11y / focus | Dialog labelled; reason field; result announced. |
| Prohibited | Bulk decisions in P0; exposing internal notes to the applicant; auto-approval. |

### IX-29 — Quote build, send and convert
**Pages:** PG-ADM-10/11 · **Components:** CMP-50/51, CMP-116–119 · **P0:** P0-ADM-14, P0-B2B-10

| Aspect | Specification |
| --- | --- |
| Precondition | Quote request exists; staff has quote permission. |
| Trigger | Start review, Request information, Save draft, Send quote, Record decline/expiry/withdrawal, Convert to order. |
| Sequence | 1) Validate at least one line, total, terms and future validity. 2) Send with confirmation; snapshot terms/totals and issue a revocable secure link where applicable. 3) Move the quote through confirmed states. 4) On `accepted`, allow a single idempotent conversion preserving quoted terms. |
| Pending | Send/convert pending; duplicate blocked. |
| Success | Sent state with timestamp; converted order link only when created; audit. |
| Empty | No lines → "Add the first line"; no send. |
| Failure / retry | Invalid line/validity blocks send; send failure preserves draft; conversion failure explains and creates no partial order; expired cannot convert. |
| Disabled | Send disabled without lines/terms/validity; convert disabled unless `accepted`; invalid transitions absent or disabled; terminal states cannot reopen; actions disabled for unauthorised roles. |
| Data authority | Server totals and state. Quote prices are not live price lists. |
| A11y / focus | Error summary; totals announced; preview labelled; status heading after send. |
| Prohibited | Sending without validity; converting before acceptance; creating a direct-purchase product from a custom cake. |

### IX-30 — Homepage/content publish and reorder
**Pages:** PG-ADM-13 · **Components:** CMP-121–124 · **P0:** P0-ADM-15, P0-SF-11

| Aspect | Specification |
| --- | --- |
| Precondition | Staff has content permission; referenced categories/products exist and are visible. |
| Trigger | Reorder, activate/deactivate, save draft, publish. |
| Sequence | 1) Validate references, alt text, CTA targets and active window. 2) Save draft. 3) Preview. 4) Publish with confirmation. 5) Invalidate cache; audit. |
| Pending | Reorder pending with rollback; publish pending. |
| Success | Published state and timestamp; storefront reflects; invalid references blocked. |
| Empty | No sections → "Add the first section" + templates if approved. |
| Failure / retry | Invalid reference/alt/CTA errors; conflict; network Retry; publish blocked with exact reasons. |
| Disabled | Publish disabled when checklist fails; inactive sections remain editable. |
| Data authority | Server validates references and publish state. |
| A11y / focus | Reorder buttons announce position; drawer focus; publish result announced. |
| Prohibited | Raw HTML; hidden category in a featured slot; publishing placeholder claims. |

### IX-31 — Delivery zone, slot and settings configuration
**Pages:** PG-ADM-14 · **Components:** CMP-125–128 · **P0:** P0-B2C-10; supporting admin scope with no dedicated P0-ADM ID

| Aspect | Specification |
| --- | --- |
| Precondition | Staff has delivery permission; timezone is Asia/Kolkata. |
| Trigger | Add/edit zone, add/edit slot, change settings, toggle active. |
| Sequence | 1) Validate fee/rules (values may be blank = not configured), date/time order, overlaps and past dates. 2) Save. 3) Audit. 4) Checkout reads the new configuration on next load. |
| Pending | Save pending; duplicate blocked. |
| Success | Persisted configuration with updated timestamp; no silent defaults. |
| Empty | No zones/slots → "No delivery areas configured" / "No slots for this date" + Add. |
| Failure / retry | Overlap, invalid time, past date, reference conflict; preserve input; Retry. |
| Disabled | Slot editor unavailable without a zone; settings save disabled on invalid values. |
| Data authority | Server. Checkout only shows configured valid values. |
| A11y / focus | Calendar/list alternative; labelled time inputs; error summary; timezone stated. |
| Prohibited | Auto-generating a plausible week of slots; defaulting a fee; saving a cutoff that was never entered. |

## 9. Cross-cutting interactions

### IX-32 — Unsaved changes guard
**Pages:** admin editors, settings, enquiry drafts only if drafts are approved · **Components:** CMP-53, CMP-99

| Aspect | Specification |
| --- | --- |
| Precondition | Form is dirty. |
| Trigger | Navigate away, close drawer, change tab/section, reload. |
| Sequence | 1) Intercept. 2) Dialog: Stay / Discard. 3) Stay returns focus to the editor; Discard proceeds. |
| Pending | Not applicable. |
| Success | Navigation proceeds only on explicit discard. |
| Empty | Not applicable. |
| Failure / retry | Not applicable. |
| Disabled | Not applicable. |
| Data authority | Local dirty state; server never receives partial saves unless Save is pressed. |
| A11y / focus | Dialog labelled; Escape = Stay; focus returns. |
| Prohibited | Silent loss of edits; "Don't ask again" that disables safety permanently. |

### IX-33 — Session expiry, 403, 404 and 5xx
**Pages:** all · **Components:** CMP-36, CMP-46, CMP-60

| Aspect | Specification |
| --- | --- |
| Precondition | A request fails with auth/permission/not-found/server error. |
| Trigger | Page load or action. |
| Sequence | 1) Preserve shell where safe. 2) Show one clear message. 3) Offer the safe next action. 4) For session expiry, offer sign-in with validated return path. |
| Pending | Not applicable. |
| Success | Recovery returns the user to the intended task. |
| Empty | 404 does not reveal whether a private record exists. |
| Failure / retry | 5xx: Retry + support + request/reference if available. Offline: banner + Retry when online. |
| Disabled | Actions that cannot succeed are hidden/disabled with reason. |
| Data authority | Server status codes; no client guess. |
| A11y / focus | h1 focused; alert only for actionable failure. |
| Prohibited | Raw stack traces, database errors, provider payloads or permission matrices. |

### IX-34 — Notifications and toasts
**Pages:** all · **Components:** CMP-60, CMP-93

| Aspect | Specification |
| --- | --- |
| Precondition | A non-blocking result occurs. |
| Trigger | Save, copy, add-to-cart, background failure. |
| Sequence | 1) Show one toast/inline message. 2) Auto-dismiss success after 4s. 3) Keep errors until dismissed or resolved. |
| Pending | Not applicable. |
| Success | Message names the result and next step where useful. |
| Empty | Not applicable. |
| Failure / retry | Error toast includes Retry only when retry is safe; otherwise a link to the affected item. |
| Disabled | Not applicable. |
| Data authority | Result from server response. |
| A11y / focus | `role="status"`; no focus steal; pause on hover/focus is not required for 4s, but errors persist. |
| Prohibited | Toast as the only record of a reference, total or destructive result; stacking more than one. |

### IX-35 — Secure quote access and recipient verification
**Pages:** PG-PUB-08, PG-B2C-10, PG-B2B-12 · **Components:** CMP-46, CMP-50–53, CMP-60, CMP-66, CMP-70 · **P0:** P0-B2B-10, P0-B2C-08, P0-B2C-09

| Aspect | Specification |
| --- | --- |
| Precondition | A quote exists and one access path is used: `/quotes/[secureToken]` for a guest, `/account/quotes/[quoteId]` for an authorised customer, or `/business/quotes/[quoteId]` for an approved business member. Quote pages are private, `noindex` and excluded from the sitemap. |
| Trigger | Opening a secure quote link, account quote link or B2B quote detail; accepting/declining from those routes. |
| Sequence | 1) Resolve the token/quote and membership without revealing existence. 2) For a guest, verify the recipient against the quote contact channel before any details or actions. 3) For an account or business, require authorisation on every request. 4) Render the document once access is established. 5) Acceptance/decline uses the same verified context. |
| Pending | Verification pending; document and action bar remain hidden; no detail skeleton that implies a quote exists. |
| Success | Verified recipient or authorised member sees the quote document and permitted actions. A B2B guest link hands off to `/business/quotes/[quoteId]` after membership sign-in. |
| Empty | No quote yet: after guest verification only, show enquiry review state; otherwise an equivalent authorised empty state. |
| Failure / retry | Invalid, expired or revoked token: non-enumerating "link not available" with a new enquiry/support path. Verification failure: safe retry with rate-limit messaging. Unauthorised/unknown quote: identical safe not-found. No token or PII is echoed. |
| Disabled | Accept/decline remain disabled until verification/authorisation, `quoted` state and unexpired validity are all confirmed. |
| Data authority | Server: token hash, revocation, recipient verification, membership/tenant scope, quote state. Token identifies the quote but never authorises disclosure or acceptance. |
| A11y / focus | Verification challenge has visible label, instructions and error summary; focus moves to the document heading after success and the status heading after an action. |
| Prohibited | Personal information in URLs/logs/analytics; leaking existence via status/timing; accepting before verification; indexing private quotes; treating a quote reference as a credential. |

## 9A. Locations interactions (proposed)

### IX-36 — Location search and filter
**Pages:** PG-LOC-01, PG-LOC-02, PG-LOC-04 · **Components:** CMP-131, CMP-132, CMP-134 · **P0:** P0-LOC-01, P0-LOC-02 (proposed)

| Aspect | Specification |
| --- | --- |
| Precondition | At least one published outlet exists; city/service options come from published records and approved configuration. |
| Trigger | Enter city/area, choose a configured service, submit or clear filters, or follow a city link. |
| Sequence | 1) Validate allow-listed filters. 2) Show pending result count. 3) Server returns published-only matches. 4) Update cards and shareable query parameters. 5) Move focus to the results heading. |
| Pending | Skeleton cards; filters disabled only while pending; previous results replaced by loading state, not stale mixed results. |
| Success | Correct result count and published outlet cards; empty state is distinct from error. |
| Empty | "No published outlets match" with Clear filters and Corporate contact; never widen to drafts or invent an outlet. |
| Failure / retry | Retry preserves query; map failure keeps list/address usable. |
| Disabled | Unconfigured service filters are absent or disabled with a reason; no delivery serviceability filter is offered. |
| Data authority | Server: published outlet records, approved city/service fields, query allow-list. Client does not decide eligibility. |
| A11y / focus | Labelled combobox/listbox, live result count, keyboard-clearable chips, visible focus, no hover-only filters. |
| Prohibited | Promise delivery/pickup; expose unpublished records; generate city pages from arbitrary queries; pass session tokens in URLs. |

### IX-37 — Outlet detail and directions handoff
**Pages:** PG-LOC-02, PG-LOC-03, PG-LOC-04 · **Components:** CMP-133, CMP-134, CMP-132 · **P0:** P0-LOC-03 (proposed)

| Aspect | Specification |
| --- | --- |
| Precondition | A published outlet is selected from directory, featured card, city page or search result. |
| Trigger | Open outlet, request directions, call where approved, copy address, or browse products on Commerce. |
| Sequence | 1) Resolve published record. 2) Render verified details; omit or label unconfigured fields. 3) On directions, respect consent/provider configuration. 4) Hand off to an approved map/directions destination or text fallback. |
| Pending | Detail skeleton; map shell with address visible; directions action shows pending state. |
| Success | Truthful detail page and working directions/copy/contact actions. Cross-app product link opens Commerce without state or token. |
| Empty | Optional fields absent show "Not published" or are omitted; no inferred hours/services/accessibility. |
| Failure / retry | Map/provider failure keeps the address and external-map fallback; data failure returns retry or safe not-found. |
| Disabled | Directions disabled only when no address/provider exists, with text fallback visible. |
| Data authority | Server: published outlet record; provider/map configuration and consent. No customer/order data is sent to a map provider. |
| A11y / focus | Structured address/hours, labelled external links, dialog focus management, text equivalent for map, no colour-only open/closed state. |
| Prohibited | Invent facilities, hours or service areas; imply Commerce delivery availability; load tracking/analytics before consent. |

### IX-38 — Admin location create, edit, publish and archive
**Pages:** PG-ADM-18, PG-ADM-19 · **Components:** CMP-135, CMP-132, CMP-134, CMP-60, CMP-130 · **P0:** P0-LOC-04, P0-ADM-02 (proposed)

| Aspect | Specification |
| --- | --- |
| Precondition | Staff is authenticated with location edit permission; publish/archive requires the additional permission defined in the TBD role matrix. |
| Trigger | New outlet, edit draft, preview, publish, archive, reorder or view audit. |
| Sequence | 1) Load record and permissions. 2) Validate fields and slug uniqueness. 3) Save draft. 4) Publish only when the checklist passes. 5) Confirm destructive archive. 6) Write audit with actor/time/reason. |
| Pending | Save/publish/archive action pending; duplicate activation blocked; input preserved. |
| Success | Draft saved or record published/archived, with status and propagation state shown. |
| Empty | New record has labelled empty fields and checklist; no values inferred from other outlets or Commerce. |
| Failure / retry | Field errors, slug conflict, failed publish gate, media rejection or save conflict; no partial publish; input preserved. |
| Disabled | Publish disabled while checklist incomplete or permission absent, with each blocking reason listed. |
| Data authority | Backend Locations module: validation, unique slug, publication state, audit, cache-invalidation job. |
| A11y / focus | Fieldsets, associated errors, aria-live save/publish status, dialog focus trap/return, unsaved-changes guard. |
| Prohibited | Anonymous draft preview; fake stock/contact/hours; publishing without audit; archiving without confirmation. |

### IX-39 — Location publication propagation and public refresh
**Pages:** PG-ADM-18, PG-ADM-19, PG-LOC-01–04 · **Components:** CMP-135, CMP-107, CMP-130, CMP-132 · **P0:** P0-LOC-04 (proposed)

| Aspect | Specification |
| --- | --- |
| Precondition | An outlet or city page was published, archived or reordered in Admin. |
| Trigger | Successful publish/archive, cache-invalidation event, or public page navigation after propagation. |
| Sequence | 1) Backend commits publication state and audit. 2) Enqueue idempotent cache invalidation for Locations only. 3) Admin shows propagation status (pending/done/failed). 4) Public pages resolve fresh state; archived outlets/cities return not-found. |
| Pending | Public pages may serve a briefly stale cached record; no half-published detail is shown. Admin labels propagation as pending. |
| Success | Public directory/detail/city pages reflect the committed state; cross-links resolve; no Corporate/Commerce catalogue cache flush. |
| Empty | Empty city page removed from navigation when its last outlet is archived. |
| Failure / retry | Failed invalidation is surfaced as a pending operational task and safely retried; UI never claims "live" until confirmed. |
| Disabled | Not applicable. |
| Data authority | Backend Locations module and its in-process job capability; app caches are derived state, not the source of truth. |
| A11y / focus | Propagation status is text + icon with `aria-live`; audit drawer focus managed; no colour-only state. |
| Prohibited | Treating cache invalidation as a transaction; flushing unrelated app caches; false success before confirmation. |

## 10. Transition tables (confirmed)

### 10.1 Payment — CONFIRMED

| From | Allowed to | Trigger | Notes |
| --- | --- | --- | --- |
| `not_started` | `pending` | Payment attempt created | Server only |
| `pending` | `authorized` | Provider authorisation event | Does not confirm the order |
| `pending` | `paid` | Verified webhook/status | Never from redirect alone |
| `pending` | `failed` / `cancelled` | Provider failure or user cancellation | Retry allowed |
| `authorized` | `paid` | Verified capture | Confirmation only after verified `paid` |
| `authorized` | `cancelled` | Void/authorisation expiry | Safe retry allowed |
| `paid` | `refund_pending` | Approved refund workflow | Policy/refund phase |
| `refund_pending` | `partially_refunded` / `refunded` | Provider confirmation | Policy TBD |
| `failed` / `cancelled` | `pending` | New attempt | Same order, distinct attempt |

Razorpay is the provider; sandbox first and production configuration verified separately. Store provider event IDs and idempotency keys. A failed retry must never overwrite an earlier successful attempt or a `paid` order. No admin manual transition to `paid`.

### 10.2 Fulfilment — CONFIRMED

| From | Allowed to |
| --- | --- |
| `not_started` | `preparing`, `cancelled` |
| `preparing` | `ready`, `cancelled` |
| `ready` | `out_for_delivery` (delivery), `picked_up` (pickup), `cancelled` |
| `out_for_delivery` | `delivered` |
| `delivered` | terminal |
| `picked_up` | terminal |
| `cancelled` | terminal |

Delivery path: `ready → out_for_delivery → delivered`. Pickup path: `ready → picked_up`. Cancellation from a non-terminal state follows approved cancellation rules; windows and eligibility remain TBD (`docs/13`).

### 10.3 Order — CONFIRMED

| From | Allowed to | Trigger | Notes |
| --- | --- | --- | --- |
| `pending_payment` | `confirmed` | Verified paid payment | Never from redirect or `authorized` alone |
| `pending_payment` | `cancelled` | Approved cancellation | Policy TBD |
| `confirmed` | `completed` | Fulfilment `delivered` or `picked_up` | Not before fulfilment completes |
| `confirmed` | `cancelled` | Approved cancellation | Policy TBD |
| `completed` | terminal | — | Cannot reopen |
| `cancelled` | terminal | — | Cannot reopen |

Order status is separate from payment and fulfilment status.

### 10.4 Business application (UI mapping)

| From | Action | To |
| --- | --- | --- |
| `submitted` | Begin review | `under_review` |
| `under_review` | Approve | `approved` |
| `under_review` | Reject (reason) | `rejected` |
| `under_review` | Request information (reason) | `needs_information` |
| `needs_information` | Applicant responds | `under_review` |
| `approved` | Suspend (reason) | business suspended; application history retained |
| suspended | Reactivate | `approved` |

Suspension is a business-access state, not a new application status.

### 10.5 Quote — CONFIRMED

| From | Action | To |
| --- | --- | --- |
| `submitted` | Admin starts review | `under_review` |
| `submitted` | Customer/staff withdraws | `withdrawn` |
| `under_review` | Admin requests information | `needs_information` |
| `under_review` | Admin sends quote | `quoted` |
| `under_review` | Staff declines / customer withdraws | `declined` / `withdrawn` |
| `needs_information` | Customer responds | `under_review` |
| `needs_information` | Withdrawn | `withdrawn` |
| `quoted` | Verified recipient/authorised member accepts | `accepted` |
| `quoted` | Declines / withdraws / validity passes / staff expires | `declined` / `withdrawn` / `expired` |
| `accepted` | Admin converts | `converted_to_order` |

Terminal states: `declined`, `expired`, `withdrawn`, `converted_to_order`. Acceptance records an immutable terms snapshot and does not create payment. Conversion is idempotent and preserves quoted prices/terms. Quote validity, deposits and negotiation policy remain TBD.

### 10.6 Location publication (PROPOSED)

| From | Action | To | Notes |
| --- | --- | --- | --- |
| `draft` | Publish after checklist | `published` | Audited; invalidates Locations cache |
| `draft` | Archive | `archived` | Audited; never publicly visible |
| `published` | Unpublish | `draft` | Audited; public page returns not-found |
| `published` | Archive | `archived` | Audited; remove from navigation |
| `archived` | Reopen/publish after checklist | `published` | Audited; verify fields before republishing |

Publication state is separate from product/order state. A published outlet is not a delivery or pickup promise. City pages exist only while they have a published outlet.

## 11. Traceability

| Interaction | Pages | P0 |
| --- | --- | --- |
| IX-01–02 | all public/business pages | P0-SF-10 |
| IX-03–04 | PG-PUB-02–04 | P0-SF-02, P0-SF-03, P0-SF-05, P0-B2C-01, P0-B2C-02 |
| IX-05–06 | PG-PUB-05, PG-B2C-01 | P0-SF-04, P0-B2C-03 |
| IX-07–14 | PG-B2C-01–07 | P0-B2C-03–08 |
| IX-15–16 | PG-PUB-06/07/08 | P0-B2B-10 |
| IX-17 | PG-B2C-05–10 | P0-B2C-08, P0-B2C-09 (conditional) |
| IX-18–19 | PG-B2B-02/03 | P0-B2B-02, P0-B2B-03 |
| IX-20–23 | PG-B2B-04–12 | P0-B2B-04–11 |
| IX-24–31 | PG-ADM-03–17 | P0-ADM-01–15, P0-B2C-10 |
| IX-32–34 | all | cross-cutting |
| IX-35 | PG-PUB-08, PG-B2C-10, PG-B2B-12 | P0-B2B-10, P0-B2C-08, P0-B2C-09 |
| IX-36–37 | PG-LOC-01–04 | P0-LOC-01–03 (proposed) |
| IX-38–39 | PG-ADM-18/19, PG-LOC-01–04 | P0-LOC-04 (proposed), SC-15 |

**Interaction coverage:** baseline 35/35 interactions (`IX-01`–`IX-35`) are referenced by page specs and acceptance criteria. After the UDE amendment, all 39 (`IX-01`–`IX-39`) are referenced. No existing ID was renumbered.

## 12. Prohibited patterns

1. A success state driven by a URL parameter, toast timer or client-only flag.
2. A disabled action without a visible reason.
3. Clearing a form on failure.
4. Replacing an unavailable slot/date/product with another without consent.
5. Showing payment and fulfilment as one combined status.
6. Admin editing payment status to `paid`.
7. Stacking B2B price sources, treating confirmed precedence as unresolved, or computing applied prices client-side.
8. Presenting a quote as an order, or an enquiry as a quote.
9. Using urgency, scarcity or countdown devices not backed by real data.
10. Blocking keyboard or screen-reader users with drag-only reorder, custom date pickers or hover menus.
11. Showing unpublished outlets, inferring outlet facts, or promising delivery/pickup from a Locations page.
12. Reporting a location publication as live before cache propagation is confirmed.

## 13. Open decisions affecting interactions

| Decision | Effect | Owner |
| --- | --- | --- |
| Guest order/quote token lifetime and verification challenge | Implementation of IX-14 and IX-35 | Engineering; security review |
| Cart/session implementation | Guest cart and checkout recovery | Engineering |
| Cancellation windows and refund eligibility | Admin order actions and customer messaging | Founder |
| Quote validity, deposits and negotiation rules | Quote messaging and conversion timing | Founder |
| Delivery cutoff/advance rules | Date/slot availability | Founder |
| Upload limits/types | Enquiry interaction | Founder |
| Admin role matrix | Exact admin action visibility | Founder |
| Razorpay production payment methods/instruments | Handoff configuration | Founder / engineering |

**No longer open:** guest checkout/optional accounts, B2B membership access, B2B price precedence, Razorpay selection, and the order/payment/fulfilment/quote state sets are confirmed in `docs/13`. Unknown commercial values render as unavailable or unconfigured; they are never invented.

## 14. Related documents

- [06 — Database and data model](06-database-and-data-model.md)
- [07 — API and integration contracts](07-api-and-integration-contracts.md)
- [13 — Open decisions and assumptions](13-open-decisions-and-assumptions.md)
- [15 — UI/UX strategy](15-ui-ux-strategy.md)
- [16 — Design system](16-design-system.md)
- [17 — Page wireframes](17-page-wireframes.md)
- [18 — Component specifications](18-component-specifications.md)
- [20 — Responsive design specification](20-responsive-design-specification.md)
- [21 — Accessibility specification](21-accessibility-specification.md)
- [23 — UI/UX acceptance criteria](23-ui-ux-acceptance-criteria.md)
