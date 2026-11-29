# 03 — User Journeys

> Status: planned. Steps describe intended behavior; policy values and business rules marked TBD must be confirmed before implementation.

## 1. Journey principles

- Every journey must work on a small touch screen and with a keyboard.
- Never hide required information behind hover-only interactions.
- Show progress, price changes and errors before the user commits.
- Do not invent urgency, scarcity, reviews or delivery promises.
- Preserve user input across recoverable errors.
- Confirm destructive actions and payment actions explicitly.

## 2. B2C discovery journey

**Entry points:** homepage, category link, search result, shared product link, campaign link.

1. User lands on the homepage or a category.
2. User browses categories/products or searches (search TBD).
3. User filters/sorts and opens a product.
4. User reviews images, description, eggless/dietary information, variants and price.
5. User selects a variant/customisation and quantity.
6. User adds the product to the cart.

**Success:** product is in the cart with the correct variant, quantity and price.

**Failure/recovery:** unavailable product, invalid customisation, missing price, or image failure must show a clear message and a safe next action.

**TBD:** filter set, search behavior, product information requirements, availability rules.

## 3. B2C cake customisation journey

1. User opens a customisable cake product.
2. User selects allowed options (for example size, flavour, message, reference image).
3. The UI shows which options affect price and lead time.
4. User validates the selection and adds it to the cart.
5. The cart preserves the customisation for review and checkout.

**Success:** customisation is captured accurately and visible in cart/order review.

**Failure/recovery:** unsupported combination, missing required option, file upload failure, or price unavailable must block add-to-cart with a specific explanation.

**TBD:** option catalogue, pricing rules, required fields, image upload limits, lead time, allergen implications.

## 4. B2C cart journey

1. User reviews line items, variants, customisations and quantities.
2. User changes quantity or removes an item.
3. The cart recalculates totals and delivery eligibility.
4. User proceeds to checkout or continues shopping.

**Success:** cart state is accurate, persistent for the session, and recoverable after refresh.

**Failure/recovery:** price/stock changed, item became unavailable, or cart expired. Show the change and require confirmation before continuing.

**TBD:** cart persistence model, stock reservation, price-change policy, maximum quantities.

## 5. B2C delivery-slot journey

1. User enters or confirms a delivery location.
2. User sees eligible dates/slots and any charges.
3. User selects a slot.
4. The slot is revalidated before payment/order confirmation.

**Success:** a valid slot is attached to the order.

**Failure/recovery:** no slots, slot taken, address outside zone, cut-off passed. Offer the next valid option without losing the cart.

**TBD:** zones, charges, slot windows, capacity, cut-off, lead time, same-day rules, address validation.

## 6. B2C checkout and payment journey

1. User reviews cart and delivery selection.
2. User enters contact and delivery details.
3. User reviews order summary, taxes, charges and total.
4. User chooses an available payment method.
5. User completes payment through the approved provider.
6. The server verifies payment and creates/updates the order.
7. User sees a confirmation with an order reference.

**Success:** payment verified server-side and order recorded exactly once.

**Failure/recovery:** validation error, payment cancelled, payment failed, duplicate submission, network loss, or webhook delay. Preserve the cart/order state; never show "paid" until verified.

**TBD:** payment methods, guest checkout, tax display, invoice requirements, retry policy, refund flow.

**Non-negotiable:** no fake payment success, no client-trusted totals, no service-role keys in the browser.

## 7. B2C order status and support journey

1. User opens the confirmation link or account order history.
2. User sees current status and delivery details.
3. User contacts support with the order reference when needed.

**Success:** status is accurate and access is restricted to the order owner.

**Failure/recovery:** expired link, unauthorised access, status unavailable. Provide a safe support path without leaking order data.

**TBD:** status model, notification channels, account requirement, support hours and channels.

## 8. B2B registration and verification journey

1. Business user lands on `/wholesale`.
2. User reviews wholesale benefits, requirements and verification steps.
3. User creates an account and submits business details/documents.
4. BAKINFY reviews the application.
5. User sees pending/approved/rejected status with next steps.
6. Approved user gains access to wholesale catalogue and pricing.

**Success:** verified business can access wholesale-only data.

**Failure/recovery:** incomplete submission, document upload failure, rejected application, suspended account. Explain the reason and the allowed next action.

**TBD:** required fields/documents, review SLA, rejection reasons, reapplication rules, roles.

## 9. B2B catalogue and bulk ordering journey

1. Verified user opens the wholesale catalogue.
2. User sees wholesale-only products, pack sizes, MOQ and tier pricing.
3. User adds bulk quantities; the UI shows the applicable tier and line total.
4. User reviews the bulk cart and delivery requirements.
5. User places the order or requests a quote when required.

**Success:** order/quote reflects correct wholesale price, MOQ and quantity.

**Failure/recovery:** below MOQ, tier boundary confusion, unavailable stock, price change, credit limitation. Show exact requirements before submission.

**TBD:** MOQ scope, tier rules, pack sizes, stock rules, credit terms, minimum order value.

## 10. B2B quote journey

1. User requests a quote for a custom/large requirement.
2. User provides items, quantities, delivery needs and notes.
3. BAKINFY reviews and responds with a quote.
4. User accepts/declines before expiry.
5. Accepted quote converts to an order through the approved flow.

**Success:** quote and order remain linked and auditable.

**Failure/recovery:** expired quote, changed price/availability, rejected quote. Require revalidation before conversion.

**TBD:** quote fields, validity, approval flow, deposit/payment terms.

## 11. B2B repeat-order journey

1. User opens a previous order.
2. System revalidates products, variants, prices, MOQ and availability.
3. User reviews changes and confirms quantities.
4. User places the new order.

**Success:** repeat order is created only after revalidation.

**Failure/recovery:** discontinued item, changed price, unavailable stock. Show a diff and let the user adjust.

## 12. Admin journeys

### Product onboarding
Create product → assign category/variant → set B2C/B2B visibility → set prices → upload images → set stock → preview → publish.

### Order fulfilment
Review new order → verify payment → prepare → update status → hand off/fulfil → handle exceptions.

### B2B verification
Review application → request missing information → approve/reject → notify → audit.

### Offer and delivery setup
Create offer/zone/slot → validate rules → publish → monitor → expire/disable.

**TBD:** roles, permissions, approvals, audit retention, bulk actions, status names.

## 13. Cross-journey accessibility and resilience

- Visible focus and keyboard operation for every interactive step.
- Labels and error messages tied to inputs.
- Status messages announced to assistive technology.
- Reduced-motion support.
- No loss of entered data on validation failure.
- Retry-safe order/payment submissions.
- Clear offline/network failure messaging.

## 14. Analytics events (TBD)

Candidate events: view_category, view_product, customise_product, add_to_cart, remove_from_cart, begin_checkout, select_delivery_slot, add_payment_info, purchase, quote_requested, quote_accepted, reorder.

Do not instrument or report these until the analytics provider and consent approach are approved.
