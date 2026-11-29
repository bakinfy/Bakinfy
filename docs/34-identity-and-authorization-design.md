# 34 — Identity and Authorization Design

> Status: Phase 03 technical design (aligned 2026-11-25 with `ADR-006` **[Proposed — Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 pre-T4 validation tests outstanding]**). **Supabase Auth** is proposed for review subject to mandatory host-scoped `__Host-` BFF session cookies, NestJS JWKS & PostgreSQL authorization (`staff_roles`, `business_members`), `aal2` MFA, and pre-implementation validations; no identity provider, cookie or permission has been implemented.

## 1. Required distinctions

| Audience | Examples | Authority |
| --- | --- | --- |
| Public visitor | Corporate/Commerce/Locations browsers | Public reads and forms only |
| B2C customer | Account holder or guest | Own orders/quotes; no Admin |
| B2B applicant | Submitted application | Own status only |
| Approved B2B user | Active business member | Own business catalogue, prices, orders, quotes |
| Admin staff | Internal operators | Admin facade permissions only |
| Future franchise/partner | Not launched | No current identity or route |

Admin access is separate from customer/business authority. A Commerce session never authorises Admin; a staff session never grants customer data without explicit Admin support permission.

## 2. Identity-provider evaluation

| Option | Security | Next.js compatibility | Cross-subdomain | Sessions/MFA | Lock-in | Ops cost | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Supabase Auth (within central Supabase project, `ADR-006` **Proposed**) | Good, JWKS/asymmetric signing keys | Good with server-side BFF `__Host-` cookies | Single project issuer; requires strict server/API separation | TOTP MFA (`aal2`), Email OTP/Magic Link, Google OAuth, Phone OTP (India SMS/DLT via Twilio or `Send SMS Hook`) | Medium (auth metadata; authorization stays in NestJS/PostgreSQL) | $0 extra on Supabase Pro (100k MAUs & Pro session controls) | **Selected for review (`ADR-006` Proposed)** |
| Managed OIDC provider (Auth0/Clerk/equivalent) | Strong, audited | Good via OIDC/OAuth | Independent clients per host | Built-in MFA/recovery | Medium-high | Higher ($25–$35+/mo extra) | Evaluated alternative (not selected) |
| Self-hosted OIDC (Keycloak/Authentik) | Strong if operated correctly | Good but more integration work | Full control | Full control | Low | High | Not recommended at launch |
| Custom auth | High risk | Full control | Full control | Must build everything | None | Very high | Rejected |

Proposed direction (`ADR-006` **[Proposed — formal founder approval & 7 conditions/validations outstanding]**, `docs/50`): use **Supabase Auth** (Email OTP / Magic Link, Google Login, Phone OTP, Admin TOTP MFA `aal2`; no password login) paired with **BAKINFY-owned host-only `__Host-` BFF session cookies** (refresh mutex + Admin `shouldCreateUser: false` + server-side revocation) and **NestJS (`services/api`) as the sole authority for roles, B2B memberships, and permissions**. Formal founder decision and all 7 pre-T4 validation tests remain mandatory before implementation.

## 3. Session and cookie architecture

### 3.1 Decision

- Supabase Auth verifies user identity (`sub`, verified contact, and TOTP `aal2` status); each authenticated app (`shop.bakinfy.com` and `admin.bakinfy.com`) exchanges/verifies auth callbacks server-side via its BFF routes for its own host-only session — never storing tokens in browser `localStorage` or URLs.
- Cookies are **host-only**, `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, with `__Host-` prefix (`__Host-bakinfy_commerce` and `__Host-bakinfy_admin`).
- No `Domain=.bakinfy.com` cookie.
- Session cookies: Commerce customer/business and Admin staff only. Corporate/Locations are anonymous at launch.
- Capability tokens are separate, single-purpose and never stored as browser sessions.

```mermaid
sequenceDiagram
  participant U as User
  participant C as Commerce BFF (shop.bakinfy.com)
  participant I as Supabase Auth
  participant B as Backend API (services/api)
  U->>C: GET /account or initiate login
  C->>U: Redirect / initiate Email OTP, Google OAuth, or Phone OTP
  U->>I: Authenticate with Supabase Auth
  I-->>C: Server-side PKCE code / OTP verification callback
  C->>I: Back-channel token exchange / verification
  I->>C: Signed Supabase JWT (verified server-side)
  C->>B: Server-side call with verified user context
  B->>C: Scoped DTO (after JWKS verify + customer/B2B DB check)
  C->>U: Set host-only __Host-bakinfy_commerce session + page
```

### 3.2 Cookie matrix

| Host | Cookie | Audience / Separation | Purpose |
| --- | --- | --- | --- |
| `shop.bakinfy.com` | `__Host-bakinfy_commerce` | Commerce B2C customer / approved B2B membership checked in NestJS | B2C/B2B session |
| `admin.bakinfy.com` | `__Host-bakinfy_admin` | Admin staff (`staff_roles` + `aal === 'aal2'` TOTP MFA checked in NestJS) | Staff session |
| `www.bakinfy.com` | None at launch | — | Anonymous |
| `locations.bakinfy.com` | None | — | Anonymous |

Cross-app sign-in is not shared automatically: Commerce and Admin sign in independently through their own host-scoped server callbacks and never pass tokens in a query string, hash, `localStorage`, or shared cookie.

### 3.3 Revocation and rotation

- Rotate session identifier on sign-in and privilege change.
- Server-side session records permit immediate revocation.
- Admin sessions require stricter idle/absolute lifetimes and step-up re-auth for sensitive actions (exact values TBD).
- Logout revokes the current host session and issuer refresh token where applicable; other host sessions are not silently assumed.

## 4. Capability tokens

| Capability | Use | Verification | Storage |
| --- | --- | --- | --- |
| Guest order | `/order/confirmation/[reference]` access | Token + verified contact channel used on the order | Token hash, expiry, revocation |
| Guest quote | `/quotes/[secureToken]` | Token + recipient verification | Token hash, expiry, revocation |
| Admin preview | DRAFT preview only | Staff permission + signed short-lived preview | No public token |
| Public media | Signed CDN URL where needed | Expiry + object policy | No sensitive document exposure |

An order number or quote reference alone never authorises disclosure. Capability verification is rate-limited and non-enumerating.

## 5. Permission model

Permissions are stable keys such as `catalogue.read`, `catalogue.publish`, `pricing.manage`, `order.read`, `order.transition`, `business.verify`, `quote.respond`, `quote.convert`, `content.publish`, `location.publish`, `audit.read`, `settings.manage`.

Proposed roles (exact matrix TBD):

| Role | Scope |
| --- | --- |
| `super_admin` | All Admin permissions including settings and role assignment |
| `catalogue_manager` | Products, categories, variants, media, publication |
| `pricing_manager` | Prices, tiers, overrides; no order/payment authority |
| `order_manager` | Orders and fulfilment transitions; no price configuration |
| `support` | Read-only customer/order lookup with minimised PII; no mutation |

Every route and API mutation checks permission server-side. Frontend hiding is UX only. 403 responses are safe and do not reveal whether a record exists.

### 5.1 Permission decision table

| Action | Visitor | Customer | Approved B2B | Staff with permission |
| --- | --- | --- | --- | --- |
| Read published catalogue | Yes | Yes | Yes | Yes |
| Read B2B prices | No | No | Yes, active membership | Via Admin only |
| Read own order | Capability + verification | Yes, own | Yes, own business | `order.read` |
| Accept quote | Capability + verification | Authorised customer | Yes, own business | `quote.respond` |
| Publish product | No | No | No | `catalogue.publish` |
| Mark order paid | No | No | No | Never; provider truth only |
| Publish outlet | No | No | No | `location.publish` |

## 6. CORS and origin policy

| Origin | Allowed to call |
| --- | --- |
| `https://www.bakinfy.com` | Public content/catalogue overview reads only |
| `https://shop.bakinfy.com` | Public catalogue, cart/checkout/order/account/business/quote APIs |
| `https://admin.bakinfy.com` | Admin facade only, with staff audience |
| `https://locations.bakinfy.com` | Public location reads only |
| Preview hosts | Same scoped APIs, synthetic data, `noindex`; no production credentials |

No wildcard with credentials. Backend validates `Origin`, host headers and audience on every browser-originated mutation.

## 7. CSRF, CSP and headers

- Server Actions and cookie-authenticated mutations require CSRF tokens plus `SameSite=Lax` and Origin checks.
- Per-app CSP; Admin strictest with `frame-ancestors 'none'`.
- HSTS, `X-Content-Type-Options: nosniff`, referrer policy that omits private paths, minimal permissions policy.
- Redirects allow relative internal paths or registered hosts only.
- Private routes are `noindex` and excluded from sitemaps.

## 8. Verification requirements

- No cookie is sent to an unrelated host.
- Commerce session denied by Admin; staff session cannot authorise customer flows as a customer.
- Direct ID access scoped by owner/business/staff permission.
- Capability revoked/expired/replayed tests pass.
- Role escalation and IDOR tests pass.
- Session revocation effective within approved window.

## 9. Related documents

- `docs/09`, `docs/27`, `docs/33`, `docs/50`
- `ADR-006` (**Proposed** — Supabase Auth selected for review; formal founder approval, 7 conditions & 7 pre-T4 validations outstanding)
