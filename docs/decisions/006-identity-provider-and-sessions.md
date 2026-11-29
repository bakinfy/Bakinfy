# ADR-006 — Identity Provider and Sessions

| Field | Value |
| --- | --- |
| Status | **Accepted — founder-approved 2026-11-27** |
| Date | 2026-11-20 (revised 2026-11-25; approved 2026-11-27) |
| Decision owner | Founder / engineering |
| Approver | Founder (approved 2026-11-27) |
| Related documents | `docs/34`, `docs/27`, `docs/50`, `docs/59`, `docs/61`, `ADR-008` |
| Supersedes | None |
| Superseded by | None |

## Context

Four applications need clear trust boundaries: Corporate (`www.bakinfy.com`) and Locations (`locations.bakinfy.com`) remain anonymous; Commerce (`shop.bakinfy.com`) supports guest checkout, optional customer accounts and approved B2B memberships; Admin (`admin.bakinfy.com`) requires isolated staff authentication with TOTP MFA and no public registration. No blanket `.bakinfy.com` cookie is permitted.

On **2026-11-25**, the founder selected **Supabase Auth** with **Email OTP / Magic Link**, **Google Login**, **Phone OTP**, and **Admin TOTP MFA (`aal2`)** **for review** alongside **Supabase PostgreSQL** (`ADR-008` Accepted with conditions `2026-11-25`). **Formal founder approval of `ADR-006` has NOT been granted**, and **implementation authorization is NOT GRANTED** until `ADR-006` receives formal founder approval and all validation gates pass.

## Selected option for review (Proposed — formal founder approval outstanding)

Adopt **Supabase Auth** (within the single central Supabase project in `ADR-008`, no Auth0/Clerk/Neon split) for identity verification, paired with **BAKINFY-owned host-only session cookies** (`__Host-bakinfy_commerce`, `__Host-bakinfy_admin`) and **NestJS (`services/api`) as the sole authority for business logic, authorization, roles, B2B memberships and permissions** *(Auth0 B2C Essentials, Clerk Pro, and Custom Auth remain non-selected / rejected candidates if `ADR-006` is approved)*:

- **Authentication methods (founder-selected for review):**
  - **Email OTP / Magic Link** (`signInWithOtp`).
  - **Google Login** (`signInWithOAuth` with `provider: 'google'`).
  - **Phone OTP** (required; Twilio native integration or Supabase `Send SMS Hook` to an Indian gateway such as MSG91, subject to TRAI DLT).
  - **Admin TOTP MFA** (required; Supabase MFA `enroll`/`challenge`/`verify` upgrading sessions to **`aal2`**).
- **Host & audience isolation (non-negotiable):**
  - Corporate (`www`) and Locations (`locations`) remain completely anonymous.
  - Commerce and Admin Next.js app servers handle auth callbacks server-side and set **host-only `__Host-` `HttpOnly` `Secure` `SameSite=Lax` cookies** (no `Domain=.bakinfy.com` cookie, no tokens in URLs, no Supabase `localStorage` client session tokens).
  - `services/api` verifies Supabase-issued JWTs via JWKS / asymmetric signing keys (or verified token checks) **and** enforces BAKINFY-owned PostgreSQL staff/business/customer records plus explicit **`aal2` claim enforcement** on every Admin endpoint so a Commerce customer token can never access Admin operations.
  - Guest checkout and single-purpose guest order/quote capability tokens remain supported independently of Supabase Auth.

## Alternatives

| Option | Pros | Cons |
| --- | --- | --- |
| **Supabase Auth (founder-selected for review)** | Consolidated with Supabase PostgreSQL ($25/mo Pro includes 100k MAUs & TOTP MFA); Email OTP/Magic Link, Google OAuth, Phone OTP (via Twilio/`Send SMS Hook`), JWKS verification, identity linking | Single Supabase project shares one Auth issuer across Commerce & Admin — requires strict host-only BFF cookies + NestJS `aal2`/role separation; India SMS carrier + TRAI DLT billed separately |
| Auth0 B2C Essentials ($35/mo+ at 500 MAU) | Dedicated OIDC clients/audiences per app; mature Pro MFA & Organizations | Extra $35/mo+ subscription & separate vendor dashboard on top of Supabase DB; 500 MAU cap before scaling |
| Clerk Pro ($25/mo + $10/satellite) | Polished Next.js UI; passkeys/MFA | Separate vendor; satellite session model needs cross-host cookie scrutiny |
| Custom auth | None | Rejected as unsafe |

## Consequences

- Provider choice consolidates DB (`ADR-008`) and Auth (`ADR-006`) on Supabase Pro (100k MAUs included).
- NestJS (`services/api`) must verify Supabase JWTs locally via JWKS and enforce `aal2` + DB role tables rather than trusting raw `authenticated` JWTs or browser state.
- Commerce and Admin must not rely on browser-side `@supabase/supabase-js` `localStorage` persistence; auth callbacks/sessions run through host-scoped server endpoints setting `__Host-` cookies.

## Security implications

No tokens in URLs or `localStorage`; `__Host-` cookies without `Domain`; CSRF and `SameSite=Lax`; account linking/recovery must prevent email/phone pre-hijacking; Admin routes deny `aal1` tokens and non-staff users server-side; guest capabilities stay independent of login.

## Proposed conditions & pre-implementation validations (7 conditions + 7 tests — pending founder approval)

Proposed for formal founder decision on **2026-11-25** subject to all **7 architectural conditions** (documentation-only; no Supabase project or code authorized):
1. **Single-project strict boundary:** Keep `www.bakinfy.com` and `locations.bakinfy.com` anonymous; run all Supabase Auth flows through server-side Next.js BFFs (`__Host-bakinfy_commerce` and `__Host-bakinfy_admin`, no `.bakinfy.com` cookie, no `localStorage`/`sessionStorage`/URL tokens, no browser-side `@supabase/supabase-js` session persistence).
2. **Admin zero-trust gates:** Enforce `shouldCreateUser: false` on Admin `/login`, mandatory **Admin TOTP MFA (`aal2`)**, active PostgreSQL `staff_roles` verification, and server-side Admin revocation tracking in `services/api` (with per-session BFF refresh locking/mutex to prevent refresh-token rotation race logouts).
3. **Passwordless-only enforcement:** Disable password-based auth grants/UI; support only Email OTP/Magic Link, Google OAuth, and Phone OTP (guest checkout stays independent of Supabase Auth).
4. **Duplicate-account & linking policy:** Define and validate the Phone OTP ↔ Email/Google account-linking/merge flow before T4 so customers are not split across duplicate `auth.users` rows.
5. **Mandatory external delivery & Pro session gate:** Configure Custom SMTP (built-in email is capped at 2 team emails/hr), complete India SMS gateway + TRAI DLT registration, and require **Supabase Pro+** in production for time-boxed/inactivity session controls and non-pausing operation.
6. **Category C & schema closure before T4:** Finalize Admin role matrix, idle/absolute session lifetimes, and Admin MFA recovery SOP (`Category C`), and standardize PostgreSQL auth table naming (`staff_roles` / `business_members`).
7. **Pass all 7 validation tests before T4 implementation:**
   1. Supabase JWT asymmetric JWKS verification & key rotation in NestJS (`.../auth/v1/jwks`).
   2. Separate Commerce and Admin `__Host-` session handling (no `.bakinfy.com` cookie, `shouldCreateUser: false` on Admin, no Commerce→Admin reuse).
   3. BFF refresh-token concurrency locking & immediate Admin server-side revocation drill.
   4. Supabase Auth account linking and duplicate recovery behaviour (Google + Email OTP + Phone OTP edge cases).
   5. Google OAuth consent screen & strict server-side PKCE callback restriction.
   6. India Phone OTP delivery (`Send SMS Hook` / Twilio / MSG91), per-SMS costs and TRAI DLT compliance.
   7. Email OTP / Magic Link delivery (Custom SMTP, link-scanner resilience) and Admin TOTP MFA (`enroll`/`challenge`/`verify` → `aal2` enforcement in NestJS).

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Pending | Founder selected Supabase Auth (Email OTP/Magic Link, Google Login, Phone OTP, Admin TOTP MFA) for review; ADR-006 remains Proposed pending validation |
| 2026-11-25 | Governance audit | **Restored to Proposed** | Audit finding (`2026-11-25`): earlier `Accepted` row lacked a formal explicit founder decision record; Supabase Auth remains **selected for review** (`Proposed`) with 7 conditions, 7 pre-T4 validations, and formal founder approval **outstanding** |
