# 13 — Open Decisions & Assumptions Register

## Confirmed
BAKINFY; premium 100% eggless; Varanasi launch; one central kitchen; multiple price segments; B2C+B2B from launch; five initial categories (Cakes, Pastries, Tiramisu & speciality desserts, Brownies & dessert bars, Custom & celebration cakes); B2B customer types; fixed wholesale + quantity tiers + negotiated pricing for verified businesses; admin-managed catalogue/prices/visibility; OpenCode; new project.

## Founder decisions still needed

### Brand/content
- Final tagline.
- Final logo/wordmark and assets.
- Font choices/licensing.
- Product photography source/style.
- Approved brand story/claims.
- Social URLs.

### Catalogue
- Actual launch SKUs, names, descriptions.
- Variants/units.
- Retail and wholesale prices.
- MOQ and quantity tier boundaries/prices.
- Ingredients/allergen statements.
- Shelf life/storage instructions.
- Made-to-order vs ready stock.
- Quote-only products.

### B2C
- Guest checkout vs account required.
- Payment methods.
- Minimum order.
- Coupon rules.
- GST/tax treatment.
- Delivery fee.
- Pickup.
- Cancellation/refund policy.
- Notification channels.

### B2B
- Verification fields and whether GSTIN required.
- Document collection.
- Approval service level.
- Payment terms.
- Quote validity/acceptance.
- Price precedence.
- Public vs login-only wholesale catalogue.
- Invoice/tax handling.

### Fulfilment
- Serviceable PIN codes/areas.
- Delivery/pickup.
- Operating hours.
- Slot length/capacity.
- Same-day cutoff.
- Advance notice/product lead time.
- Custom cake lead time.
- Holiday calendar.
- Production capacity.
- Order minimum/maximum.

### Technology
- Supabase project/plan.
- Prisma vs Supabase data access.
- Cloudinary vs Supabase Storage.
- Notification provider.
- Analytics provider.
- Domain/hosting.
- Admin permission matrix.
- Backup retention/incident contact.

## Safe provisional defaults (not live policies)
- Varanasi only.
- Do not enable delivery slots/fees until configured.
- B2B protected pricing unavailable until approval.
- Manual B2B review proposed.
- Sandbox payments until live approval.
- Custom cake enquiry rather than guaranteed instant purchase until capacity/lead-time policy exists.
- Unknown product fields remain blank/unpublished.
- No fake reviews or stock urgency.

## Decision record template
ID, date, decision, status, options, rationale, impacted docs/modules, approver.

When a decision changes, update this file, impacted specs, migrations, tests and acceptance criteria.
