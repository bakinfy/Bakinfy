# ADR-007 — Storage and Media Provider

| Field | Value |
| --- | --- |
| Status | Accepted — founder-approved 2026-11-25 (conditions & deferred private uploads apply) |
| Date | 2026-11-20 (revised 2026-11-25 in Phase 03.1.1; accepted 2026-11-25) |
| Decision owner | Founder / engineering |
| Approver | Founder |
| Related documents | `docs/38`, `docs/52`, `docs/59`, `ADR-001`, `ADR-008` |
| Supersedes | None |
| Superseded by | None |

## Context

Product, category, corporate and approved outlet images need CDN delivery; future custom-cake references, B2B verification documents and customer attachments will require strictly private storage if enabled later. Phase 03.1.1 verified Cloudflare R2 presigned URL rules, custom-domain constraints, CORS requirements, and revocation/reuse limits.

## Decision (Accepted 2026-11-25)

Adopt **Cloudflare R2** as BAKINFY's storage and media provider with **two isolated buckets**, subject to recorded conditions and deferred private-upload scope:

1. **`bakinfy-public` (approved public media scope):** Public bucket served via **`cdn.bakinfy.com`** (Cloudflare CDN custom domain; never `r2.dev` in production) for Admin-published product, category, corporate and outlet images only.
2. **`bakinfy-private` (reserved for future use; private uploads deferred):** Private bucket (zero public access, zero custom-domain CDN exposure) reserved for future custom-cake references, B2B verification documents and customer attachments. **Do NOT enable private-upload functionality at launch; private B2B documents and customer attachments remain deferred until compliance, residency, retention and security requirements are validated.**

Infrastructure-only hostname exceptions to `ADR-001`:
- Approve **`cdn.bakinfy.com`** (public media delivery) and **`api.bakinfy.com`** (backend API ingress) as **infrastructure-only hostname exceptions to `ADR-001`**. They do not create additional applications or alter the four-application rule.

Mandatory conditions & retained validation requirements:
- **Uploads:** Backend (`services/api`) authorises upload intent and issues short-lived **presigned `PUT` URLs** (60–300s expiry) on `<ACCOUNT_ID>.r2.cloudflarestorage.com` with signed `Content-Type` and exact `Content-Length` bounds, strict bucket CORS (`PutBucketCORS`), opaque server-generated `UUID` object keys, and mandatory post-upload backend `HeadObject` + magic-byte verification (plus orphan cleanup jobs and R2 abort-incomplete-multipart lifecycle rule) before saving media records.
- **Private downloads (when ever enabled later):** Must use **backend-mediated streaming/proxy** via authorised `services/api` endpoints (never long-lived or reusable presigned `GET` URLs), because R2 presigned URLs are **reusable and cannot be individually revoked before expiry**.
- **Compliance, residency & policy gate before enabling private uploads:** Complete India data-residency legal review (`docs/13`; R2 `apac` is a latency hint, not an India-only residency lock — route private documents to AWS S3 Mumbai `ap-south-1` if strict Indian residency is legally required), define Category C file size/MIME/retention/deletion policies, and enforce malware/header controls before enabling any private upload flow.
- **Category D pre-implementation validation:** Pass private-bucket public denial (`403`), `PutBucketCORS` browser `PUT` test, `403 SignatureDoesNotMatch` mismatch test, expired presigned URL `403` test, R2 Object Lifecycle + versioning verification, and (before any private download activation) backend-mediated download authorization tests.
- **Rejected / deferred alternatives:** AWS S3 + CloudFront (higher baseline ops/egress cost for public media), Supabase Storage ($0.0213/GB overage and $5/1,000 origin transform pricing), and Cloudinary (Plus from $89/mo annual / $99/mo monthly, deferred unless advanced dynamic transformations are justified later) are not selected.
- **Authorization boundary (Documentation-only):** This decision records the accepted architecture only. **No buckets, DNS records, Cloudflare accounts, API infrastructure, code, or deployments are authorized by this decision.**

## Alternatives

| Option | Pros | Cons |
| --- | --- | --- |
| Cloudflare R2 (recommended) | S3 API compatible, $0 egress, 10 GB + 1M Class A + 10M Class B free tier, $0.015/GB-mo | No native S3 Presigned `POST` policy conditions; presigned URLs work only on S3 endpoint (not custom domains) and are unrevocable until expiry; no built-in image transforms |
| AWS S3 + CloudFront | Native Presigned `POST` policies and mature IAM | Egress fees and CloudFront config overhead |
| Supabase Storage | Integrated if using Supabase stack | $0.0213/GB overage, transform fees ($5/1,000 origins) |
| Cloudinary | Best-in-class transformations | Paid Plus plan $89–$99/mo + credit lock-in |

## Consequences

- Backend owns upload intent, signed URL issuance, `HeadObject` verification and object metadata (`docs/38`).
- Private objects **never** enter public buckets, custom CDN domains or frontend client bundles.
- Bucket CORS must explicitly permit `PUT` and signed `Content-Type`/`Content-Length` headers from allowed app origins only.

## Security implications

- Presigned URLs on R2 support expiry from **1 second to 7 days (604,800s)**, are **stateless**, **not single-use**, and **cannot be individually revoked** prior to expiry (only deleting/renaming the object or rotating the parent R2 API token stops reuse). Therefore, keep expiry short (60–300s) and never treat a presigned URL as a long-lived capability link.
- No R2 `Access Key ID` / `Secret Access Key` in browser bundles.

## Phase 03.1.1 evidence (2026-11-25)

Verified via official Cloudflare R2 docs (`https://developers.cloudflare.com/r2/api/s3/presigned-urls/`, `https://developers.cloudflare.com/r2/platform/limits/`, `https://developers.cloudflare.com/r2/pricing/`, `https://developers.cloudflare.com/r2/buckets/cors/`): presigned URLs work only on `<ACCOUNT_ID>.r2.cloudflarestorage.com` (not custom domains), expire 1s–7d, require S3 SDK credentials (not Workers R2 binding), support signed `Content-Type`/`Content-Length` enforcement (rejecting mismatches with `403 SignatureDoesNotMatch`), lack AWS S3 HTML Presigned `POST` policy ranges, and cannot be individually revoked. **Accepted by the founder on 2026-11-25** with conditions (`bakinfy-public` via `cdn.bakinfy.com`, `bakinfy-private` reserved with private uploads deferred/disabled at launch, `api.bakinfy.com` infra-only exception approved, validations retained, implementation not authorized).

## Approval record

| Date | Approver | Decision | Notes |
| --- | --- | --- | --- |
| 2026-11-20 | Founder | Pending | |
| 2026-11-25 | Founder | Pending | Revised in Phase 03.1.1 (R2 presigned URL custom-domain, CORS, reuse, revocation and backend-mediated private access rules); awaiting founder decision |
| 2026-11-25 | Founder | Accepted | Cloudflare R2 approved (`bakinfy-public` active scope; `bakinfy-private` reserved with private uploads deferred/disabled at launch); `cdn.bakinfy.com` & `api.bakinfy.com` approved as infrastructure-only hostname exceptions to `ADR-001`; upload/access-control/CORS/lifecycle/residency/private-download validations retained; AWS S3, Supabase Storage, and Cloudinary rejected/deferred; documentation-only approval (no implementation authorized) |
