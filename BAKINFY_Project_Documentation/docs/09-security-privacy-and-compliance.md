# 09 — Security, Privacy & Compliance

Engineering checklist, not legal advice. Obtain professional review for applicable Indian consumer, tax, privacy and food-related obligations.

## Identity/access
Secure auth/session settings; server-side authorisation for every protected action; least privilege; business approval check server-side; prevent IDOR; protect recovery/verification; rate-limit login/OTP/forms.

## Application security
Validate inputs; safely render user content; protect against injection/XSS/CSRF; secure headers/CSP; avoid open redirects; restrict CORS; patch dependencies; production-safe errors.

## Secrets
Use environment variables/hosting secret manager. Ignore `.env.local`; `.env.example` contains placeholders only. Service-role/payment/webhook secrets must never enter client bundles. Rotate compromised credentials.

## Payment
Use approved Razorpay flow; never store card number/CVV/bank credentials; verify signatures/webhooks; validate amount/currency/order mapping; idempotency; reconciliation; audited refunds.

## Privacy
Collect only necessary data; publish privacy notice; define purpose/retention/deletion/access; protect address/phone/business details; minimise analytics data; define marketing consent/opt-out; account deletion and breach response. Confirm applicable law with counsel.

## Uploads
Restrict size/type; validate actual content; private storage for sensitive docs; signed short-lived URLs; no executable files; malware scanning if available; retention/deletion policy.

## Food/product claims
100% eggless is confirmed. Ingredients, allergen/cross-contact, nutrition, shelf life, storage and certification statements require business verification. Never claim allergen-free, organic, preservative-free, sugar-free or similar without evidence.

## Admin
Strong admin auth, RBAC, audit price/approval/order/refund/settings changes, confirmation for high-impact actions, no shared accounts where avoidable.

## Resilience
Backups, tested restore, error monitoring, webhook failure alerts, abuse detection and incident response process.
