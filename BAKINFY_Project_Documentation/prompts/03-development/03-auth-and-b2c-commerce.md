# Task 05 — Authentication, Cart & B2C Commerce

Before coding, identify blocking decisions: guest checkout, address fields, serviceability, delivery/pickup, tax, fees and cancellation policy. Do not invent them.

Implement approved auth/account shell, cart CRUD, server-side price/availability validation, checkout validation, order creation with immutable line snapshots, payment attempts and Razorpay sandbox integration only when credentials/config are present. Verify signatures/webhooks server-side and idempotently.

Never trust client totals or redirect success. Do not expose secrets. Prevent duplicate orders/payments. Do not enable unconfigured delivery slots. If policy missing, show configuration-required state.

Acceptance: pricing, cart, ownership, payment verification and duplicate webhook tests; sandbox E2E if credentials exist; failures recoverable.
