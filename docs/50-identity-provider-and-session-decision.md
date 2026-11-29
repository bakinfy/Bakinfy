# 50 — Identity Provider and Session Decision

> Status: Phase 03.1.1 decision record for ADR-006 (revised 2026-11-25; **`ADR-006` remains `Proposed`** — Supabase Auth selected for review; formal founder approval, 7 proposed conditions & 7 mandatory pre-T4 validation tests outstanding; implementation not authorized).

> **Governance note (2026-11-25 — Audit Sync):** **`ADR-006` remains `Proposed`** awaiting formal founder approval. Founder-selected provider for review: **Supabase Auth** (with **Email OTP / Magic Link**, **Google Login**, **Phone OTP**, and **Admin TOTP MFA `aal2`**, no password-based login), paired with proposed host-only `__Host-` BFF cookies (refresh concurrency locking, no `@supabase/ssr` browser token storage), Admin `shouldCreateUser: false` + server-side revocation, NestJS JWKS + PostgreSQL authorization (`staff_roles`, `business_members`), Custom SMTP + TRAI DLT + Supabase Pro+ in production, and all 7 mandatory pre-T4 validations.

## 1. Selected option for review (`ADR-006`, `Proposed` — formal founder approval outstanding)

Adopt **Supabase Auth** (inside the single central Supabase project alongside Supabase Pro PostgreSQL in `ADR-008` [Accepted with conditions 2026-11-25]) as BAKINFY's identity provider, paired with **BAKINFY-owned host-only BFF session cookies** (`__Host-bakinfy_commerce` and `__Host-bakinfy_admin`) and **NestJS (`services/api`) as the sole authority for authorization, roles, B2B memberships and permissions**:

- **Email authentication:** **Email OTP / Magic Link** (`signInWithOtp`, custom SMTP recommended for production deliverability/rate limits).
- **Google Login:** **Required** (`signInWithOAuth` with `provider: 'google'`).
- **Phone OTP:** **Required** (Twilio native integration or Supabase `Send SMS Hook` to an Indian gateway such as MSG91; external carrier fees & TRAI DLT compliance apply).
- **Admin TOTP MFA:** **Required** (Supabase MFA `enroll`/`challenge`/`verify` upgrading staff sessions to **`aal2`**, enforced server-side on every Admin request).
- **Anonymous apps preserved:** Corporate (`www.bakinfy.com`) and Locations (`locations.bakinfy.com`) remain anonymous.
- **Guest checkout preserved:** B2C guest checkout and single-purpose guest order/quote capabilities remain supported without Supabase Auth login.

*Historical comparison note:* Auth0 B2C Essentials ($35/mo+ at 500 MAU) and Clerk Pro ($25/mo+ + $10/satellite) were previously evaluated; consolidating Auth + PostgreSQL onto **Supabase Pro ($25/mo, 100k MAUs included)** eliminates a separate $35/mo Auth0 subscription while still requiring strict host-only session wrapping in BAKINFY's Next.js servers and NestJS.

## 2. Supabase Auth feature & plan verification (accessed 2026-11-25)

| Capability | Supabase Free ($0) | Supabase Pro ($25/mo) | BAKINFY implementation requirement |
| --- | --- | --- | --- |
| Monthly Active Users (MAU) | 50,000 included | **100,000 included** | Guest checkouts do not consume MAUs |
| Email OTP / Magic Link | Included (built-in email strictly rate-limited) | Included (**custom SMTP required for prod**) | Configure custom SMTP & verify OTP/Magic Link expiry |
| Google OAuth | Included | Included | Restrict redirect URIs strictly to approved Commerce callback |
| Phone OTP (India) | Native Twilio or `Send SMS Hook` (MSG91 etc.) | Same — **SMS carrier cost billed separately** | Validate India delivery, per-SMS cost & **TRAI DLT** registration |
| Admin TOTP MFA (`aal2`) | Included | Included | Enforce **`aal2`** (`amr` / `aal` claim) in NestJS for all Admin routes |
| JWT verification | JWKS / asymmetric signing keys + legacy secret | Same | NestJS verifies Supabase JWT locally via JWKS (`.../auth/v1/jwks`) |
| Account linking & recovery | Native identity linking (`auth.users` / `identities`) | Same | Validate Google + Email OTP + Phone OTP linking against takeover |
| Project pausing & backups | **Pauses after 7d inactivity; NO backups** | **Never pauses; daily backups (7d)** | **Free tier unacceptable for production; Pro minimum** |

Sources: `https://supabase.com/pricing`, `https://supabase.com/docs/guides/auth/auth-mfa/totp`, `https://supabase.com/docs/guides/auth/signing-keys`, `https://supabase.com/docs/guides/auth/auth-hooks/send-sms-hook`, `https://supabase.com/docs/guides/auth/auth-identity-linking`.

## 3. Required security architecture (preserved with Supabase Auth)

```mermaid
flowchart TB
  Auth[Supabase Auth - Email OTP / Google / Phone OTP / TOTP] -->|Server-side exchange / verify| Commerce[Commerce BFF shop.bakinfy.com]
  Auth -->|Server-side exchange / verify + TOTP aal2| Admin[Admin BFF admin.bakinfy.com]
  Commerce --> CSession[__Host-bakinfy_commerce HttpOnly]
  Admin --> ASession[__Host-bakinfy_admin HttpOnly]
  Commerce -->|JWT + commerce context| Backend[NestJS services/api]
  Admin -->|JWT aal2 + admin-staff context| Backend
  Backend -->|JWKS verify + role/membership DB check| DB[(Supabase PostgreSQL)]
```

### 3.1 Critical separation rules (single Supabase project → separate app boundaries)

Because a single Supabase project shares one Auth issuer (`https://<project-ref>.supabase.co/auth/v1`), **BAKINFY must enforce separation in its own servers and backend**:

| Application | App host | Session cookie | Backend authorization rule |
| --- | --- | --- | --- |
| Commerce (B2C + B2B) | `shop.bakinfy.com` | `__Host-bakinfy_commerce` | Verified Supabase JWT (`sub`) + optional `profiles` / approved `businesses` + active `business_members` lookup in NestJS |
| Admin | `admin.bakinfy.com` | `__Host-bakinfy_admin` | `shouldCreateUser: false` on `/login` + verified Supabase JWT (`sub`) + **`aal === 'aal2'` (TOTP MFA)** + active `staff_roles` record + server-side revocation check in NestJS |
| Corporate | `www.bakinfy.com` | None | Anonymous public reads only |
| Locations | `locations.bakinfy.com` | None | Anonymous published outlet reads only |

### 3.2 Cookie and token invariants

- **No blanket `.bakinfy.com` cookie:** Cookies use `__Host-` prefix, `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, and **no `Domain` attribute**.
- **No tokens in URLs or `localStorage`:** Do **not** rely on browser-side Supabase `sb-*-auth-token` persistence in `localStorage`. Auth redirects, OAuth PKCE callbacks, OTP verifications, and refreshes pass through each app's server routes to mint/refresh the host-only `__Host-` cookie.
- **No `SUPABASE_SERVICE_ROLE_KEY` in frontends:** Privileged Supabase keys remain exclusively in `services/api` (never in Next.js client bundles or `NEXT_PUBLIC_*` env vars).
- **NestJS is the authorization authority:** Supabase Auth verifies *who* the user is (identity + `aal2` MFA status); NestJS owns *what* they can do (RBAC roles, B2B verification state, tenant isolation, order ownership).

### 3.3 Guest checkout & capability tokens

Guest checkout and `shop /quotes/[secureToken]` remain completely independent of Supabase Auth:
- Single-purpose capability tokens hashed at rest, expiring, and revocable.
- Verified against recipient contact channel; order numbers never expose order data.

## 4. Mandatory pre-implementation validations

Before Phase 04 implementation begins, validate:
1. **Supabase JWT verification in NestJS:** Local JWKS verification (`.../auth/v1/jwks`), key rotation, expiry, and rejection of tampered/revoked tokens.
2. **Separate Commerce & Admin session handling:** Confirm `__Host-bakinfy_commerce` and `__Host-bakinfy_admin` cannot cross hosts, Commerce tokens are rejected on Admin APIs (`401`/`403`), and no tokens appear in URLs/`localStorage`.
3. **Account linking & recovery:** Validate safe linking across Email OTP/Magic Link, Google OAuth, and Phone OTP without overwriting unverified emails/phones or enabling pre-hijacking.
4. **Google OAuth configuration:** Verified OAuth client, consent screen, and strict per-app callback URLs.
5. **India Phone OTP delivery, SMS costs & TRAI DLT:** Test Twilio vs `Send SMS Hook` (MSG91), confirm per-SMS INR/USD rates, and complete Indian TRAI DLT registration.
6. **Email OTP / Magic Link delivery & expiry:** Custom SMTP provider deliverability, expiry windows, and anti-abuse rate limits.
7. **Admin TOTP MFA:** Mandatory enrollment flow and backend enforcement of `aal2` for all Admin sessions.
8. **Category C inputs & schema closure before T4:** Exact Admin role/permission matrix, Admin vs customer session lifetimes, Admin lost-TOTP recovery SOP, OTP resend cooldowns, Phone ↔ Email/Google account-merge UX, and canonical Prisma table names (`staff_roles`, `business_members`).

**`ADR-006` remains `Proposed` (Supabase Auth selected for review; formal founder approval, the 7 proposed conditions, and the validations above remain outstanding; implementation remains not authorized).**
