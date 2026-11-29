# 38 — Storage and Media Architecture

> Status: Phase 03 technical design (aligned 2026-11-25 with `ADR-007` **[Accepted]**). **Cloudflare R2** (`bakinfy-public` via `cdn.bakinfy.com` for public media; `bakinfy-private` reserved with **private B2B documents & customer attachments deferred and disabled at launch**) is approved for documentation only. No bucket, CDN, upload, DNS record or asset has been created.

## 1. Media classes

| Class | Examples | Public? | Storage |
| --- | --- | --- | --- |
| Public product/corporate media | Product images, category images, hero imagery | Yes, approved only | Public CDN-backed object storage |
| Outlet media | Approved outlet exterior/interior | Yes, approved only | Public CDN-backed object storage |
| Custom-cake reference images | Customer-uploaded inspiration *(Deferred — disabled at launch)* | No | Reserved in `bakinfy-private`; **disabled at launch** until compliance/residency/security validations pass (`ADR-007`) |
| Business documents | B2B verification docs *(Deferred — disabled at launch)* | No | Reserved in `bakinfy-private`; **disabled at launch** pending legal residency, retention & security validation (`ADR-007`) |
| Internal exports/reports | Admin-generated files | No | Private storage or transient signed link |

No stock or competitor image may be published as a product/kitchen/outlet asset. Customer reference images are not published.

## 2. Provider evaluation

| Option | Image optimisation | CDN | Upload security | Access control | Cost/lock-in | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Cloudinary | Excellent transformations, responsive delivery | Integrated | Signed uploads, policies | Public/private delivery with signed URLs | Higher lock-in; cost at scale | Strong option if transformation needs justify it |
| S3-compatible object storage + CDN | Requires pipeline/transform service | Explicit CDN | Presigned PUT, size/type limits | Buckets/policies, signed GET | Lower lock-in, predictable cost | **Recommended baseline** |
| Supabase Storage if Supabase selected | Adequate, integrated | CDN via provider | Policies/signed URLs | RLS-like policies | Tied to Supabase | Viable conditional |
| Local filesystem | None | None | Weak | OS-level | Cheap but unsafe | Rejected for production |

Approved provider (`ADR-007`, Accepted 2026-11-25): **Cloudflare R2** (`bakinfy-public` via `cdn.bakinfy.com` for Admin-published public media; `bakinfy-private` reserved with private uploads deferred/disabled at launch); Cloudinary remains deferred unless advanced dynamic transformations justify it later.

## 3. Upload flow

```mermaid
sequenceDiagram
  participant U as Admin/Customer
  participant C as App server
  participant B as Backend
  participant S as Object storage
  U->>C: Select file
  C->>B: Request upload URL (type, size, purpose)
  B->>B: Authorize + validate policy
  B->>S: Create signed short-lived PUT URL
  B-->>C: Upload URL + object key
  C->>S: Direct PUT
  S-->>C: Success
  C->>B: Confirm upload with object key
  B->>S: Verify object metadata/size
  B->>B: Save media record + alt text
  B-->>C: Media DTO
```

Rules:

- Backend authorises the upload intent; browser never receives storage credentials.
- Signed URL expires quickly; exact lifetime TBD.
- Validate actual file type, not client MIME; reject executables.
- Enforce size/format limits per media class.
- Strip unnecessary metadata where supported.
- Malware scanning if available; otherwise document residual risk.
- Private files never use public URLs; signed GET only.

## 4. Media record model

`media_references` / `product_media` / `outlet_media` store: object key, storage provider label, public/private flag, mime type, size, width/height when known, alt text, sort order, primary flag, owner entity, licence/source, uploaded_by, created_at.

Alt text is required for informative images. Decorative images use empty alt with an explicit decorative flag.

## 5. Public delivery

- CDN cache keyed by object version or immutable hashed key.
- `next/image` with explicit `sizes`; priority only for LCP.
- Responsive variants generated on upload or on demand by approved pipeline.
- Public cache invalidated by publishing new version, not by deleting the only copy.
- No private document in a public bucket.

## 6. Deletion workflow

1. Mark media record `pending_delete` with reason and actor.
2. Remove references from published content/product/outlet where required; block deletion if still referenced.
3. Revoke signed URLs.
4. Delete object after retention window.
5. Write audit event.
6. Soft-delete metadata; purge after approved retention.

Customer uploads used for enquiries are retained only for the enquiry lifecycle plus approved retention; they are never used for marketing without explicit consent (not assumed).

## 7. Security controls

- Separate credentials per environment and media class.
- IAM least privilege: PUT only to prefixed keys; GET only where required.
- No wildcard public read for private buckets.
- Signed URLs are short-lived and purpose-bound.
- Object keys are opaque; no personal data in keys.
- Access logs reviewed; no sensitive filenames.

## 8. Related documents

- `docs/22`, `docs/31`, `docs/40`
- `ADR-007`
