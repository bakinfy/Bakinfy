# 27 — Cross-Subdomain Identity and Security

> Status: **Proposed identity architecture (`ADR-006` remains `Proposed` — Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations outstanding; `ADR-001`–`005`, `007`–`009` Accepted with conditions).** Documentation only. Implementation authorization is NOT GRANTED; no identity provider, cookie, Worker, DNS record, secret or security control is implemented.

>
> This document defines how identity, sessions and trust boundaries work across the four UDE applications. It deliberately rejects a blanket `.bakinfy.com` session cookie.

## 0. Decision classification

### Founder-approved boundaries (`ADR-001`–`ADR-005`, `ADR-007`–`ADR-009`)

Four independent applications on the exact approved hosts; dedicated Admin with root-level routes; dedicated Locations for company-owned and franchise-operated outlets; no franchise/partner subdomains at launch; NestJS + `FastifyAdapter` backend (`ADR-003`, pre-T3 spike pending); Prisma ORM + PostgreSQL (`ADR-004`).

### Proposed identity architecture (`ADR-006` — selected for review; formal founder approval outstanding)

**One central Supabase Auth project** (`ADR-006` `Proposed`: Email OTP / Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`, no password-based login), **BAKINFY-controlled server-side BFF sessions** with host-only `__Host-bakinfy_commerce` and `__Host-bakinfy_admin` cookies (and refresh concurrency locking), no blanket parent-domain `.bakinfy.com` cookie, no tokens in URLs or `localStorage`, **NestJS JWT/JWKS verification**, PostgreSQL-based staff roles/customer authorization/B2B memberships (`staff_roles`, `business_members`), purpose-built guest capabilities, exact-origin CORS, per-app CSP and host-header validation. Corporate and Locations remain anonymous.

### Unresolved

Formal founder approval of `ADR-006`, completion of the 7 pre-T4 auth validations (`docs/50`), `ADR-008` open validation gates (including Cloudflare Worker `api.bakinfy.com` origin-auth/anti-bypass/TLS/CORS/Host/`rawBody` webhook checks, Cloud Run runtime, Supavisor/Prisma, restore drill, Vercel `bom1`), session/token lifetimes, Admin role matrix & MFA recovery SOP, Phone↔Email/Google account-merge UX, India SMS provider + TRAI DLT + Custom SMTP selection, retention/deletion periods, and map consent provider.

### Future expansion

Additional identity audiences for future applications or account features, after a documented approval. No shared cross-subdomain session is introduced for future apps by default.

## 1. Trust boundaries

| Boundary | Trust level | Rule |
| --- | --- | --- |
| Public browser on `www` | Anonymous | No Commerce/Admin session; content and contact only |
| Public browser on `locations` | Anonymous | No customer session required; published location data only |
| Commerce browser | Customer/business or guest | Host-scoped session and purpose-built guest capabilities |
| Admin browser | Staff | Separate staff identity, separate cookie, no public registration |
| Application server | Trusted with its own credentials | Calls backend with service identity and user context; never exposes secrets |
| Backend | Authoritative | Enforces business rules and permissions on every request |
| Database | Private | Reachable by the backend service and its in-process jobs only; RLS remains defence in depth |
| Provider callbacks | Untrusted until verified | Razorpay signature, amount, currency, order and replay checks |
| Shared packages | Code, not trust | Cannot grant authority; permissions remain server-side |

Subdomains are not automatically trusted because they share a registrable domain. Host, origin, audience and permission are checked separately.

## 2. Central identity provider and host/role separation (`ADR-006` Proposed — selected for review)

Under `ADR-006` (**Proposed** with 7 proposed conditions), one central **Supabase Auth** project handles authentication (Email OTP / Magic Link, Google Login, Phone OTP, and Admin TOTP MFA `aal2`; no password-based login). **NestJS (`services/api`)** verifies Supabase-issued JWTs via JWKS (`SUPABASE_JWKS_URL`) and remains the sole authority for customer authorization, approved B2B memberships, and staff roles in **PostgreSQL** (`profiles`, `business_members`, `staff_roles`).

Because a single Supabase project shares one Auth issuer, **there are no separate per-app OIDC clients**: Commerce (`shop.bakinfy.com`) and Admin (`admin.bakinfy.com`) run independent server-side BFF sessions (`__Host-bakinfy_commerce` and `__Host-bakinfy_admin`), while Corporate and Locations remain completely anonymous:

| Surface / Flow | Host | Authentication | Host session & backend authorization |
| --- | --- | --- | --- |
| Corporate | `www.bakinfy.com` | None at launch (anonymous) | None |
| Locations | `locations.bakinfy.com` | None (anonymous) | None |
| Commerce B2C | `shop.bakinfy.com` | Optional customer account (Email OTP / Magic Link, Google Login, Phone OTP); guest checkout otherwise | `__Host-bakinfy_commerce` BFF cookie; NestJS JWKS verify + customer `profiles` scope |
| Commerce B2B | `shop.bakinfy.com` | Same Supabase Auth login via Commerce BFF + B2B application/approval | `__Host-bakinfy_commerce` BFF cookie; NestJS checks `businesses` (`approved`) + active `business_members` on every request |
| Admin | `admin.bakinfy.com` | Staff login (`shouldCreateUser: false` on `/login`) via Admin BFF + **mandatory Admin TOTP MFA (`aal2`)**; no public registration | `__Host-bakinfy_admin` BFF cookie; NestJS enforces JWKS verify + active `staff_roles` + **`aal === 'aal2'`** + server-side revocation check on every Admin request |
| Guest order access | `shop.bakinfy.com` | Opaque owner-issued capability token + verified contact channel (no Supabase Auth needed) | Capability token only, not a login session |
| Guest quote access | `shop.bakinfy.com` | Opaque revocable token + recipient verification (no Supabase Auth needed) | Capability token only, not a login session |

A session on `shop.bakinfy.com` (`__Host-bakinfy_commerce`) is never accepted on `admin.bakinfy.com`, and a valid Supabase customer JWT (`sub`) without an active PostgreSQL `staff_roles` row and `aal2` claim is always denied (`401`/`403`) on Admin endpoints. A staff identity is never created through public registration.

## 3. Session matrix

| Application | Cookie/session | Scope | Created by | Notes |
| --- | --- | --- | --- | --- |
| Corporate | No auth cookie at launch | — | — | Contact form uses CSRF protection, not an account |
| Locations | No auth cookie | — | — | Optional preferences are local, not identity |
| Commerce (B2C + B2B) | `__Host-bakinfy_commerce` | `shop.bakinfy.com` only | Commerce BFF server after Supabase Auth verification + NestJS check | Optional accounts; guest checkout does not require it; B2B membership rechecked per request in PostgreSQL |
| Admin | `__Host-bakinfy_admin` | `admin.bakinfy.com` only | Admin BFF server after Supabase Auth + TOTP `aal2` + NestJS `staff_roles` check | Strictly isolated staff session; no public registration; no cross-use with Commerce |
| Guest order/quote | No session cookie required | — | Owner-issued capability | Token is single-purpose, hashed at rest, revocable and never in logs |

The `__Host-` cookie names match `ADR-006` (**Proposed**). The **properties** are mandatory:

- `Secure`, `HttpOnly`, `SameSite=Lax` unless a documented flow requires stricter handling.
- `Path=/` with `__Host-` prefix; **no `Domain` attribute**.
- **No `Domain=.bakinfy.com` cookie.**
- **No session or Supabase access/refresh token in `localStorage`, `sessionStorage`, a URL query string/fragment, or analytics** (do not use browser-side `@supabase/supabase-js` or client `sb-*` cookie persistence).
- Rotation after sign-in, MFA step-up, and privilege change; revocation on logout, suspension, and credential/recovery actions (plus per-session BFF refresh locking to avoid refresh-token rotation races).
- Short idle and absolute lifetimes appropriate to the surface; Admin stricter than Commerce (exact TTLs TBD).
- Session records and Admin revocation checks are enforced server-side alongside `aal2` and `staff_roles` verification.

## 4. Why there is no blanket parent-domain cookie

A `.bakinfy.com` cookie would be sent to `www`, `shop`, `admin`, `locations` and any future subdomain. That creates:

- a larger blast radius for XSS or a compromised marketing page;
- accidental Admin session exposure to public application requests;
- difficulty separating customer, business and staff audiences;
- weaker incident containment and logout guarantees;
- a single cookie policy that cannot fit anonymous Corporate/Locations and privileged Admin;
- temptation to trust any subdomain because it shares the parent domain.

The chosen model is **central identity verification, local host-only BFF sessions**: one central Supabase Auth project (`ADR-006` Proposed — selected for review), separate BAKINFY host-only session cookies (`__Host-bakinfy_commerce` and `__Host-bakinfy_admin`), and NestJS JWT/JWKS + PostgreSQL authorization. Each authenticated host completes its own server-side auth flow; ordinary cross-app links never carry a session or token.

## 5. Sign-in and cross-application handoff

### Standard flow (Supabase Auth + server-side BFF)

1. User initiates sign-in on the host that requires a session (`shop.bakinfy.com` via Email OTP/Magic Link, Google Login, or Phone OTP; or `admin.bakinfy.com` via staff login + TOTP MFA). Corporate and Locations do not initiate sign-in at launch.
2. For Google OAuth, the app server initiates OAuth authorization code + **PKCE** with Supabase Auth using an exact host-matched callback URI (`AUTH_CALLBACK_URL`), `state`, and PKCE code challenge; for Email OTP / Magic Link or Phone OTP, the app BFF handles verification requests server-side without browser `localStorage` persistence.
3. Supabase Auth returns the short-lived PKCE authorization code or verified auth result to the host's server-side callback handler (never via URL fragment tokens).
4. The app server / `services/api` exchanges the PKCE code or verifies the Supabase JWT over a back channel via `SUPABASE_JWKS_URL`, checking issuer, signature, expiry, host context, and PostgreSQL authorization (`profiles`, `business_members`, or active `staff_roles` + **`aal === 'aal2'`** for Admin).
5. The app BFF sets its host-only cookie (`__Host-bakinfy_commerce` on `shop.bakinfy.com` or `__Host-bakinfy_admin` on `admin.bakinfy.com`) and redirects to a validated internal return path.
6. No access or refresh token is placed in the URL, `localStorage`, `sessionStorage`, or a shared `.bakinfy.com` cookie.

### Cross-application scenario

If a visitor moves from Corporate (`www.bakinfy.com`) or Locations (`locations.bakinfy.com`) to Commerce (`shop.bakinfy.com`) and chooses to sign in:

- Corporate and Locations remain anonymous and never mint or forward a session.
- Commerce runs its own sign-in flow through the Commerce BFF on `shop.bakinfy.com`.
- Even if a central identity exists, `shop.bakinfy.com` establishes only its own host-only `__Host-bakinfy_commerce` cookie, and `admin.bakinfy.com` requires an independent Admin sign-in + TOTP `aal2` MFA to establish `__Host-bakinfy_admin`.
- If a future Corporate account were ever approved via a separate ADR, it would receive its own host-scoped cookie on `www.bakinfy.com` rather than sharing Commerce's cookie.

### Admin

- Admin sign-in runs exclusively on `admin.bakinfy.com` (`/login`) through the Admin BFF with `shouldCreateUser: false` and `__Host-bakinfy_admin` isolation (`ADR-006` Proposed).
- Staff accounts and `staff_roles` assignments are managed through protected administrative controls in PostgreSQL, never through public sign-up.
- **Admin TOTP MFA (`aal2`) is required** (`ADR-006` Proposed) and verified by NestJS on every Admin API call (`aal === 'aal2'` + active `staff_roles` record + server-side revocation check).
- A Commerce customer or B2B account cannot be escalated to staff through any parameter, browser-supplied claim, or shared cookie — Commerce JWT/session contexts fail Admin host and `staff_roles`/`aal2` verification in `services/api`.
- Admin optionally restricts access by network allowlist or VPN after `ADR-008` validation gates pass and implementation is authorized.

## 6. Guest order and quote capabilities

Guest access is a capability, not a session.

| Capability | Issuer | Storage | Verification | Revocation |
| --- | --- | --- | --- | --- |
| Guest order access | Commerce backend | Opaque token, hashed at rest, delivered to the verified contact channel/owner flow | Token + verification of the contact channel used on the order | Revoke token; expire after approved lifetime; never derive from order number |
| Guest custom-cake/B2B quote | Quotes module | Opaque token, hashed at rest, no PII | Recipient verification against the quote contact channel before details/actions | Revoke on quote closure, expiry, reissue, abuse or admin action |

Rules:

- An order number or quote reference alone never authorises access.
- The token identifies the record but is not the only authorisation factor where recipient verification is required.
- Token values are never logged, indexed, placed in analytics or used as public IDs.
- Tokens are single-purpose and audience-bound; an order token cannot open a quote and vice versa.
- Private pages are `noindex`, excluded from sitemaps, and return a non-enumerating denial.
- Rate-limit verification attempts and alert on abuse patterns.

## 7. Authorisation model

- Every protected read and write is authorised server-side by the owning module.
- Frontend visibility is UX, not security. Hiding a button does not grant or deny access.
- Admin routes call the Admin facade, which checks staff identity, permission and scope before calling domain modules.
- B2B requests resolve the active business membership and tenant scope for every request, including direct quote/order IDs.
- Customer account requests scope by the authenticated customer; direct IDs are never sufficient.
- Guest capabilities scope to the token's record and verification state.
- Service-to-service calls use workload identity/credentials plus a signed or authenticated user context; they do not impersonate a browser cookie.
- The exact role matrix remains TBD, but `super_admin`, `catalogue_manager`, `order_manager` and `support` are proposed only.

## 8. CSRF, CORS, CSP and host security

### CSRF

- State-changing requests require an anti-CSRF mechanism appropriate to the session model.
- `SameSite` is a defence, not the only control.
- Origin/Referer validation is applied to browser mutations.
- Server Actions and API mutations reject missing or mismatched CSRF tokens.
- Cross-site GET requests must not mutate state.

### CORS

- Exact-origin allowlists per environment: `https://www.bakinfy.com`, `https://shop.bakinfy.com`, `https://admin.bakinfy.com`, `https://locations.bakinfy.com`.
- No wildcard with credentials. No subdomain wildcard trust.
- Preview origins are explicit and temporary.
- Browser requests to private endpoints are not enabled merely because the subdomain is same-site.

### CSP and headers

- Each application emits its own Content Security Policy.
- Admin uses the strictest policy: no unnecessary third-party scripts, no framing, no inline script without nonce/hash.
- Public apps may allow approved analytics/media providers only after consent and review.
- `frame-ancestors 'none'` for Admin, account, checkout and private documents.
- HSTS on HTTPS hosts after the domain model is approved.
- `X-Content-Type-Options: nosniff`, a referrer policy that does not leak private paths, and a permissions policy limited to required features.
- Host-header validation prevents domain-fronting and cache poisoning.
- Open redirects are blocked by allowing only relative internal paths or registered absolute hosts.

### Email, links and previews

- Transactional links use the canonical owning host, never a preview host.
- Link scanners must not be able to consume one-time verification or capability tokens; verification is a deliberate user action where practical.
- Metadata previews for private routes must not include customer, order, quote, business or location-contact data.
- Do not put PII in subject lines, URLs, referrers or social previews.

## 9. Secrets and data protection

| Secret/data | Storage | Exposure rule |
| --- | --- | --- |
| Database credentials | Secret manager/environment of backend service including in-process jobs | Never in frontend builds or browser |
| Razorpay key secret/webhook secret | Backend secret store | Server-side only; rotation and per-environment separation |
| Identity keys & secrets | `SUPABASE_JWKS_URL` (public key verification), `SUPABASE_SERVICE_ROLE_KEY` (backend only), BFF session sealing secrets (`AUTH_*_SESSION_SECRET`), SMTP/SMS credentials | Backend (`services/api`) and server-only BFF config per `docs/40`; **never expose `SUPABASE_SERVICE_ROLE_KEY` to any frontend or browser bundle** |
| Object-storage credentials | Backend/upload service | Signed uploads only; no admin key in browser |
| Notification provider keys | Backend service and in-process jobs | Server-side only |
| Customer/business PII | Database with access controls and minimisation | Least privilege, redaction, retention policy |
| Payment payloads | Restricted payment records | Store only what is needed; never full card data |
| Capability tokens | Hashed at rest | Never log raw token; revoke and reissue on suspicion |
| Audit records | Append-only store | Read-only access; no secrets or full provider payloads |

No service-role key is exposed to any client. No public application environment variable may contain backend database credentials or provider secrets.

## 10. Threat scenarios and required controls

| Scenario | Required control |
| --- | --- |
| XSS on a public page tries to read Admin session | No shared parent-domain cookie; Admin cookie host-scoped and `HttpOnly`; strict CSP |
| Attacker with a Commerce session calls Admin API | Host-only `__Host-bakinfy_commerce` rejected by Admin host; NestJS requires verified JWKS token + active PostgreSQL `staff_roles` + TOTP `aal === 'aal2'` |
| Malicious subdomain or preview host | Host allowlist, no shared cookie, exact CORS, no wildcard TLS trust assumptions |
| CSRF on checkout or admin mutation | CSRF token + SameSite + Origin validation |
| Order-number enumeration | Non-guessable references; capability + recipient verification; rate limits; non-enumerating denial |
| Quote link forwarded | Revocable token + recipient verification; no PII in URL; audit access |
| Replayed Razorpay webhook | Signature verification, event ID uniqueness, idempotent state machine |
| Failed payment retry overwrites success | Attempt history immutable; transition guards; reconciliation |
| Stolen admin credential | Short session, revocation, **mandatory Admin TOTP MFA (`aal2`)**, audit and alerting |
| Malicious file upload | Type/size validation, signed upload, malware scanning if approved, private storage |
| Prompt injection or malicious content in admin notes | Treat as data, escape output, no tool execution; see agent security rules |
| Sensitive data in logs/analytics | Redaction, allowlisted event properties, consent, no PII in URLs |

## 11. Privacy and retention

- Collect only what the journey needs; guest checkout must not force an account.
- Business documents and verification evidence are private and access-controlled.
- Location records contain business contact details, not staff personal data.
- Define retention for orders, quotes, applications, audit, logs and capability tokens before launch.
- Honour deletion/correction requests where legally applicable while preserving mandatory transaction/audit records.
- Consent is explicit for marketing; analytics and third-party maps load only under the approved consent model.
- Data residency, processor agreements and legal basis require professional review; this document is not legal advice.

## 12. Security verification

Before any production release:

- Cross-host session tests: no cookie is sent to an unrelated host; `__Host-bakinfy_admin` and `__Host-bakinfy_commerce` cannot be substituted; zero tokens in `localStorage` or URLs.
- Authorization & `aal2` tests: customer/B2B Supabase user cannot call Admin (`aal2` and `staff_roles` enforced in NestJS); staff cannot access customer/B2B flows without explicit support permissions; business membership is rechecked per request.
- CSRF, CORS, CSP, host-header and open-redirect tests.
- Guest order/quote capability tests, including revoked, expired, replayed, wrong-record and enumeration attempts.
- Payment webhook signature, replay, amount mismatch and failed-retry tests.
- Secret scanning and build-artifact inspection for backend/provider secrets.
- Admin 320px and permission-denial tests.
- Log/analytics redaction and private-route indexation tests.
- Backup/restore and key-rotation drills.

## 13. Open decisions

| Decision | Effect | Owner |
| --- | --- | --- |
| Identity provider (`ADR-006` Proposed — selected for review) | Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validations incl. India SMS/DLT, Custom SMTP & Phone↔Email/Google merge policy outstanding | Founder/engineering |
| Session/token lifetimes | UX and security balance | Engineering/security |
| Admin TOTP MFA (`aal2`) policy & network restriction | Mandatory `aal2` enforcement, TTLs, and optional IP allowlist | Founder/security |
| Customer account launch decision | Commerce session scope | Founder |
| Role/permission matrix | Admin authorisation | Founder |
| Retention/deletion periods | Privacy operations | Founder/legal |
| Map/location provider and consent | Locations privacy | Founder/engineering |
| API ingress and hosting model | Network boundary | Founder/engineering |

## 14. Related documents

- [09 — Security, privacy and compliance](09-security-privacy-and-compliance.md)
- [12 — Deployment and environments](12-deployment-and-environments.md)
- [13 — Open decisions and assumptions](13-open-decisions-and-assumptions.md)
- [24 — Unified digital ecosystem architecture](24-unified-digital-ecosystem-architecture.md)
- [25 — Application boundaries and deployment](25-application-boundaries-and-deployment.md)
- [26 — Shared services and API architecture](26-shared-services-and-api-architecture.md)
- [28 — Ecosystem implementation roadmap](28-ecosystem-implementation-roadmap.md)
- [40 — Environment and configuration management](40-environment-and-secrets-management.md)
- [50 — Identity provider and session decision](50-identity-provider-and-session-decision.md) (`ADR-006` Proposed)
