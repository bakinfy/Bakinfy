# 09 — Security, Privacy & Compliance

> Engineering checklist, not legal advice. Obtain professional review for applicable Indian consumer, tax, privacy and food-related obligations.

## 1. Security principles

- Least privilege and default deny.
- Server-side authorisation for every protected read/write; never trust browser roles, approval flags or prices.
- Defence in depth: server checks plus PostgreSQL RLS/constraints as a second layer.
- Validate untrusted input at every boundary; output safe errors.
- Minimise personal data and retention; log safely.
- Payment and order state changes are idempotent and auditable.
- No secrets, service-role keys or card data in client bundles.
- Four application hosts are separate security boundaries: host-scoped sessions, audience-bound authority, exact-origin CORS and no blanket `.bakinfy.com` cookie.
- No application receives database credentials; the backend is the only persistence authority.
- The full identity/threat model is `docs/27`; this document is the implementation checklist.

## 2. Identity and access

- One central identity issuer; each application that needs a session uses a host-scoped, audience-bound cookie. No `Domain=.bakinfy.com` session cookie is approved.
- Corporate and Locations are anonymous at launch. Commerce has optional customer/business sessions. Admin has a separate staff session at `admin.bakinfy.com`; no public admin registration.
- A Commerce customer/business session is never accepted by Admin. Hiding an Admin link is not access control; the Admin facade checks staff identity, permission and scope server-side.
- Secure, HTTP-only, secure cookies with appropriate SameSite and `__Host-`/`__Secure-` prefixes where practical. State-changing requests use CSRF protection in addition to SameSite.
- Session rotation after sign-in/privilege change, revocation on logout, suspension and credential reset, and server-side verification for Admin sessions.
- Business approval and membership checked server-side on every B2B request, including direct quote-detail access.
- Prevent IDOR: customer/order/quote/business resources are scoped to the authenticated owner or authorised staff.
- Protect recovery/verification flows; rate-limit login/OTP/forms.
- Proposed roles: `super_admin`, `catalogue_manager`, `order_manager`, `support`; exact matrix and MFA policy TBD.
- Guest checkout is allowed and customer accounts are optional. A guest order is accessible only through a secure owner-issued token plus verification of the order contact channel; an order number alone never authorises data.
- Quote links use secure, unguessable, revocable tokens. The token identifies the quote but does not authorise details or acceptance; verify recipient identity against the quote contact channel first. No personal information belongs in the URL.
- B2B quote details require approved business membership. Customer quote details require account authorisation or guest recipient verification.
- Private quote, order-access, account, business and admin pages are `noindex`, excluded from sitemaps and never publicly cached.
- Logout/session expiry, MFA for admins, exact recipient-verification challenge and recovery policy are TBD.

## 3. Application security

- Validate inputs with schemas (Zod planned) on client and server.
- Protect against injection, XSS, CSRF, open redirects, unsafe file upload and unsafe deserialisation.
- Sanitise/escape user content; never render untrusted HTML.
- Set secure headers/CSP per application; Admin uses the strictest policy and `frame-ancestors 'none'`. Restrict CORS to exact approved origins; no wildcard with credentials or subdomain wildcard trust.
- Validate Host headers and redirect/callback URLs; reject unknown hosts and open redirects.
- Patch dependencies; run secret/dependency scanning when CI exists.
- Production-safe errors; no stack traces, SQL, secrets or internal IDs.
- Rate-limit public forms, search, auth, order-access, quote-token verification and contact endpoints.
- Quote and order-access endpoints must resist enumeration: do not reveal whether a reference/token exists, do not vary timing/status content unnecessarily, and return a safe non-enumerating denial.
- Never put tokens or personal information in referral links, analytics, logs or error messages. Store token hashes only.
- Protect against automated application/quote spam; exact provider TBD.
- No application imports another application's server modules or trust another subdomain merely because it shares the parent domain.

## 4. Secrets and configuration

- Use environment variables or a hosting secret manager.
- `.env.local` is ignored; `.env.example` contains placeholders only.
- Database credentials, provider service-role/admin keys (if such a provider is approved), Razorpay secret, webhook secret, identity signing keys and notification credentials are backend-service-only, including in-process job code.
- No public application receives database credentials or provider secrets; no backend secret is placed in a frontend build.
- Never put secrets in `NEXT_PUBLIC_*`, source control, prompts, logs or analytics.
- Rotate compromised credentials and document the rotation path; use separate per-application and per-environment credentials.
- Separate local, preview/staging and production credentials.

## 5. Payment security

- Use the approved Razorpay flow; never store card number, CVV or bank credentials.
- Server creates the provider order from server-calculated amount/currency.
- Verify payment signature and webhook signature against the raw body.
- Validate amount/currency/order mapping; reject mismatches.
- Persist `payment_attempts`, provider event IDs and idempotency keys; process events idempotently.
- Record `authorized` separately from `paid`; authorisation does not confirm an order.
- Handle repeats and out-of-order webhooks; a client callback alone never marks paid.
- A failed retry must not overwrite an earlier successful attempt or a `paid` order.
- Reconcile payments; audited refunds only after policy approval.
- Do not log full payment payloads or secrets.
- No live payments before Razorpay account approval, end-to-end sandbox testing and separate production configuration verification.

## 6. Privacy and data protection

- Collect only necessary data: contact, fulfilment, order, business application and support data.
- Publish a privacy notice; define purpose, retention, deletion, access and correction.
- Protect addresses, phone numbers, business details and uploaded documents.
- Quote/order access tokens, recipient-verification challenges and token hashes are sensitive; don't expose them in URLs beyond the required opaque path segment, logs or analytics.
- Minimise analytics data; never send addresses, phone numbers, order/quote tokens or sensitive business data to analytics.
- Define marketing consent/opt-out; do not send promotional messages without approval.
- Define account deletion and breach response with counsel; both remain TBD.
- Admin/support access to personal data is role-limited and audited.
- Backups containing personal data follow the same retention/deletion rules.
- Location records contain business contact details only; do not publish franchisee/staff personal data or private documents. Public outlet contact details must be approved for publication.
- Map/directions providers may receive an address or interaction event; load only under the approved consent/privacy model and never include customer/order data.

Applicable law and exact retention periods require professional review.

## 7. Uploads

If enabled:

- Restrict size and allowed types.
- Validate actual content, not just client MIME.
- Store sensitive business documents privately; use signed short-lived URLs.
- Never allow executable uploads.
- Scan for malware if available.
- Strip unnecessary metadata.
- Define purpose, retention and deletion before collecting sensitive documents.
- Do not enable custom-cake reference images or business documents until the storage/privacy path is approved.

## 8. Food and product claims

- 100% eggless is confirmed.
- Ingredients, allergen/cross-contact, nutrition, shelf life, storage and certification statements require business verification.
- Never claim allergen-free, organic, preservative-free, sugar-free or similar without evidence.
- Do not invent “freshly baked daily”, awards, reviews or locality claims.
- Product images must represent the actual product honestly; use licensed/original assets.
- Policy content (delivery, cancellation/refund, terms) requires founder/legal approval before publishing.

## 9. Admin and operations

- Admin is a separate application at `admin.bakinfy.com`, with a separate `admin-staff` audience and host-scoped session.
- Strong admin authentication; RBAC; audit price/approval/order/refund/content/location/settings changes.
- Confirmation for high-impact actions; reason where appropriate.
- No shared accounts where avoidable.
- Separate admin navigation and server-enforced route protection; no public registration, public link, sitemap entry or indexable response.
- Admin does not reuse a customer/business cookie and cannot be reached through a public host rewrite or alias.
- Audit logs must not contain secrets or full payment payloads.
- Staff offboarding removes access promptly; session revocation is tested.
- Location publication/archival is audited and subject to the same permission checks as other publishing.

## 10. Resilience and incident response

- Backups with tested restore; retention TBD.
- Error monitoring and alerting for payment/webhook/order failures.
- Webhook failure replay path; idempotency protects against duplicates.
- Abuse detection and rate limits.
- Incident response owner, contact and breach process TBD.
- Never “fix” a payment/order record by deleting it; use an audited compensating action.

## 11. Security verification

Test anonymous, customer, applicant, approved business, suspended business, support, catalogue manager, order manager and super admin personas. Verify allowed and denied access for every private resource, including direct URL/API access. Test IDOR, CSRF, rate limits, webhook replay, signature failure, amount mismatch, upload rejection and secret exposure. No P0 release with an unresolved critical/high security finding.

## 12. Host and session isolation verification

Required before any cross-application release:

- Cookies set on one host are not sent to another; no `Domain=.bakinfy.com` session cookie exists.
- Commerce customer/business session cannot access Admin; Admin staff session cannot authorise Commerce or Locations data beyond public reads.
- Admin is unavailable on `www`, `shop` and `locations`, including alternate host aliases/rewrites.
- Exact-origin CORS rejects unapproved origins; preview hosts are `noindex` and cannot use production credentials.
- Host-header validation and open-redirect tests pass.
- Guest order/quote capabilities cannot be substituted, replayed, enumerated or used after revocation.
- Location public reads expose only published records; draft/archived records return safe not-found.
- Logs/analytics contain no tokens, PII or full payment payloads; private routes are excluded from indexing.

## 13. Related documents

- [24 — Unified digital ecosystem architecture](24-unified-digital-ecosystem-architecture.md)
- [25 — Application boundaries and deployment](25-application-boundaries-and-deployment.md)
- [26 — Shared services and API architecture](26-shared-services-and-api-architecture.md)
- [27 — Cross-subdomain identity and security](27-cross-subdomain-identity-and-security.md)
