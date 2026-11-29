# 52 — Storage and Media Provider Decision

> Status: Phase 03.1.1 decision record for ADR-007 (revised and **Accepted** 2026-11-25 with conditions and deferred private uploads; implementation not authorized).

> **Decision note (2026-11-25 — Founder Approved):** **Cloudflare R2** is **Accepted** as BAKINFY's storage provider (`ADR-007`), preserving the two-bucket model (`bakinfy-public` for approved public media via **`cdn.bakinfy.com`**, and `bakinfy-private` reserved with **private B2B/customer uploads deferred and disabled at launch**). Both **`cdn.bakinfy.com`** and **`api.bakinfy.com`** are approved as **infrastructure-only hostname exceptions to `ADR-001`** (no additional applications). All upload, access-control, CORS, lifecycle, residency and private-download validation requirements remain mandatory, and **no buckets, DNS records, accounts or implementation are authorized**.

## 1. Approved decision (`ADR-007`, Accepted 2026-11-25)

Adopt **Cloudflare R2** with two isolated buckets (`bakinfy-public` active public media scope via **`cdn.bakinfy.com`**, and `bakinfy-private` reserved for future use with private uploads disabled at launch), **short-lived presigned `PUT` URLs** + `services/api` `HeadObject` and magic-byte verification for uploads, and **backend-mediated streaming** for any future private downloads once compliance/residency/security validations pass.

AWS S3 + CloudFront, Supabase Storage, and **Cloudinary** (`$89/mo` annual / `$99/mo` monthly Plus) are not selected / remain deferred.

## 2. Storage classes & access models

| Class | Examples | Bucket | Access model |
| --- | --- | --- | --- |
| **Public media** *(Approved launch scope)* | Product photos, category images, corporate visuals, approved outlet photos | `bakinfy-public` | Cloudflare CDN custom domain (`cdn.bakinfy.com`; never `r2.dev` in production); visible only after Admin publication |
| **Private media** *(Deferred — disabled at launch)* | Custom-cake reference photos, B2B verification documents, customer attachments, confidential files | `bakinfy-private` | **Reserved; private uploads remain disabled at launch.** Zero public access / zero custom domain. When enabled after legal residency, retention & security validation: backend authorisation mandatory + backend-mediated download streaming |

## 3. Provider comparison (verified 2026-11-25)

| Criterion | Cloudflare R2 | AWS S3 + CloudFront | Supabase Storage | Cloudinary |
| --- | --- | --- | --- | --- |
| S3 API compatibility | Yes (v4 presigning) | Native | Partial/S3-compatible | No |
| Egress fee | **$0 (Free)** | Metered | Included quota then $0.09/GB | Credit-based |
| Standard storage (official) | $0.015/GB-mo (10 GB free) | ~$0.023–$0.025/GB-mo | Pro quota then $0.0213/GB | Credit-based |
| Operations pricing | 1M Class A ($4.50/1M beyond), 10M Class B ($0.36/1M beyond) free | Per-request fees | Quota | Credit-based |
| Presigned `POST` policies | **Not supported** (uses presigned `PUT`/`GET`) | **Native** | Signed URLs | Signed uploads |
| Image transforms | Separate pipeline later | Separate pipeline | $5/1,000 origins | Native ($89–$99+/mo Plus) |

Sources: `https://developers.cloudflare.com/r2/pricing/`, `https://cloudinary.com/pricing`.

## 4. Verified Cloudflare R2 security properties & limitations (2026-11-25)

Verified directly against Cloudflare R2 documentation (`https://developers.cloudflare.com/r2/api/s3/presigned-urls/`, `https://developers.cloudflare.com/r2/platform/limits/`, `https://developers.cloudflare.com/r2/buckets/cors/`):

| Property | Verified R2 behaviour | Security & design implication |
| --- | --- | --- |
| **Expiry range** | **1 second to 7 days (604,800 seconds)** | Keep upload/download presigned TTLs strictly short (**60–300 seconds**). |
| **Custom-domain restriction** | Presigned URLs work **only on `<ACCOUNT_ID>.r2.cloudflarestorage.com`**, **not** on custom domains or Cloudflare CDN | Public assets serve via `cdn.bakinfy.com`; presigned uploads/downloads always target the S3 API endpoint. |
| **SDK requirement** | Workers R2 binding cannot generate presigned URLs | Backend (`services/api`) generates signatures via AWS S3 SDK v3 using server-only R2 `Access Key ID` / `Secret Access Key`. |
| **CORS** | Browser direct `PUT` fails unless R2 bucket CORS (`PutBucketCORS`) allows app origin + `PUT` + signed headers (`Content-Type`, `Content-Length`) | Configure strict CORS per environment; expired presigned URLs return `403` (CORS headers needed so errors are readable). |
| **Upload validation** | Signed `PUT` binds `Content-Type` and exact `Content-Length`; mismatches return `403 SignatureDoesNotMatch`. **AWS S3 Presigned `POST` range policies are not supported.** | Validate MIME type and exact byte size in backend upload-intent endpoint before signing `PUT`; verify object via `HeadObject` (size, magic bytes/headers) before activating record. |
| **URL reuse & revocation** | Presigned URLs are **stateless, reusable until expiry, and CANNOT be individually revoked** | **Critical:** Never treat a presigned `GET` URL as a revocable capability link. To stop access early, you must delete/rename the object or rotate the signing R2 API token (which invalidates all URLs signed by it). |
| **Max object / upload limits** | Single `PUT` up to 5 GiB; multipart up to 4.995 TiB; object key ≤ 1,024 bytes | Enforce small app-level file caps (e.g., 5–10 MB per image/doc, Category C configurable). |

## 5. Recommended access pattern matrix

| Operation | Recommended pattern | Why |
| --- | --- | --- |
| Serving published product/outlet/corporate images | **Public CDN delivery** (`cdn.bakinfy.com`) | Zero egress, edge-cached, fast LCP, no backend hop |
| Uploading product/outlet images or custom-cake/B2B files | **Direct short-lived presigned `PUT`** (60–300s) + post-upload `HeadObject` confirm | Avoids buffering binary streams through Cloud Run while enforcing `Content-Type`, `Content-Length`, and unique UUID keys |
| Viewing/downloading B2B verification docs or sensitive attachments *(Deferred — disabled at launch)* | **Backend-mediated streaming** when ever enabled (`GET /v1/admin/.../file` or `/v1/.../attachment` -> backend reads R2 with IAM credentials -> streams to authorised session) | Private uploads remain disabled at launch; prevents leaking reusable, unrevocable R2 S3 URLs and enforces strict RBAC/audit once enabled |
| Viewing low-sensitivity customer custom-cake previews *(Deferred — disabled at launch)* | **Backend-mediated streaming** (preferred) when ever enabled | Private uploads remain disabled at launch pending compliance, residency & security validation |

**Mandatory invariant:** Private objects **never** enter the public bucket, custom CDN domain, or frontend client bundles. No R2 credentials ever leave `services/api`.

## 6. Media metadata and lifecycle

- Store object key (`UUID` prefix, never user-supplied filename), bucket class (`public`/`private`), mime, byte size, dimensions, alt text, owner, licence, `uploaded_by`, and status (`pending_confirm` → `confirmed` → `published` / `archived`).
- Orphaned `pending_confirm` uploads are cleaned up via scheduled job.
- Retention windows for customer/business uploads remain Category C.

## 7. Retained validation requirements & authorization note

- **`ADR-007` is Accepted (2026-11-25)** for documentation only; **no buckets, accounts, DNS records, or code are authorized**.
- **Category D pre-implementation validation (retained):** `bakinfy-private` public denial (`403`), `PutBucketCORS` browser `PUT` test, `403 SignatureDoesNotMatch` rejection on mismatched `Content-Type`/`Content-Length`, `403` expiry test, R2 Object Lifecycle cleanup + versioning check, India data-residency legal review (`docs/13`), and (before enabling private uploads later) backend-mediated private download authorization checks.
