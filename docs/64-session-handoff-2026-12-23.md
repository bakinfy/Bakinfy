# BAKINFY Session Handoff — 2026-12-23

Live storefront: `https://www.bakinfy.com` (`origin/main` through `4d0c206`, plus pending cart persistence commit).

## Shipped & Live on `origin/main`

| Commit | Change |
|---|---|
| `68e11e2` | Hallmark anti-slop polish across 22 files: global `:focus-visible` & `prefers-reduced-motion`, de-boxed `Order Your Way`, flavor-specific `craftStory` (plus `hydrateStore()` migration), compositor-only `scaleX` bag progress bar, sentence-case nav/footer/buttons. |
| `0419643` | Performance pass: routed `https://*.supabase.co/storage/v1/object/public/**` through `next/image` AVIF/WebP (`isUnoptimizedMediaUrl()`), fixed `/delivery/options` cold-start hydration mismatch in `engine.ts`, added cached `GET /api/catalogue` for lazy `SearchModal`, split `StorefrontUiContext` vs `StorefrontDataContext`, trimmed eager homepage cards (8 -> 2) & unused `cormorant-garamond` 700 weights, stopped invisible mobile search prompt interval, rAF-throttled carousel scroll handlers. |
| `5ecbfe8` | Razorpay webhook auto-reconciliation in `checkout.service.ts` (`payment.captured` / `order.paid` / `payment.failed`) with HMAC-SHA256 verification, INR amount & currency checks, event ID deduplication, and paid-order overwrite protection. Tested live with a real ₹39 transaction on Razorpay Live Mode. |
| `d773487` | Removed visible breadcrumb bar in `components/breadcrumbs.tsx` while preserving `BreadcrumbList` JSON-LD for SEO. |
| `38c8a68` | Upgraded homepage category rails (`home-rail-controls.tsx`, `home-product-rail.tsx`, `home-discovery-bands.tsx`) with `41.5vw` mobile 3rd-card peek, `2px` `scaleX` scroll progress hairline, desktop `<`/`>` buttons, end-of-rail `View All` card, and tactile `View All` pill links with prefetch. |
| `75ae1a2` | Added warm shimmer skeleton screens (`.bakinfy-skeleton` in `globals.css`) across `/`, `/shop`, `/categories/[slug]`, `/products/[slug]`, `/checkout`, `/search`, `/account`, and `/order/confirmation/[reference]`. |
| `14bea10` | Replaced homepage central kitchen split with **Partner With BAKINFY** (`/partners` + `/partners/login`) and removed duplicate lower strip; made the full navy floating cart bar open the Cart Drawer while the gold `Checkout ->` button goes straight to `/checkout`. |
| `1596eee` | Fixed background scroll behind open overlays (`OverlayPortal` locks `html` + `body` with `scrollY` restore), added `overscroll-contain` + iOS safe-area padding to `BagDrawer`, and hid `FloatingCheckoutBar` while any drawer/modal is open. |
| `f8afe08` | Streamlined `/checkout` from 3 steps to **2 steps (`01 Details -> 02 Payment`)**, added inline per-field validation, unlocked `Permissions-Policy: geolocation=(self)` for **`Use my location`**, updated copy & summary thumbnails. |
| `97150ec` | Moved primary checkout buttons inline inside the card on mobile & desktop (removed fixed bottom bar overlapping footer). |
| `a707b95` | Made `Email (optional)` always visible, upgraded `Have an account? Sign in` to an outlined pill with gliding arrow, replaced plain locality `<select>` with custom locality cards, and set default date to **Today**. |
| `5c3cd4e` | Updated delivery slots to founder-confirmed **10 AM – 10 PM** hours at **₹0 extra** (`Morning 10 AM – 2 PM`, `Afternoon 2 PM – 6 PM`, `Evening 6 PM – 10 PM`) in a compact 3-column grid (kept `"standard"` ID for compatibility). |
| `45503bb` | Collapsed multi-locality cards after selection into the green `Delivering to <Locality> · FREE delivery` pill with a `Change` toggle. |
| `4d0c206` | Highlighted green **WhatsApp Kitchen Help** card (with subtle pulse & pre-filled order details) + **Call** button on `/order/confirmation/[reference]`. |
| *pending* | Persist cart (`bakinfy_bag_v1`) in `localStorage` so items survive closing the browser tab/window (with one-time fallback read from `sessionStorage`). |

## Founder Decisions Locked In
- **Do NOT replace or overwrite the 52 uploaded catalogue product photos** on `www.bakinfy.com`.
- **Keep `aspect-[4/5]`** on cake cards and PDP gallery.
- **Location selection only on `/checkout`** (and public `/locations`).
- **Checkout:** 2-step flow, native COD + Razorpay Live Mode, **10 AM – 10 PM** free slots, default **Today**, email optional & visible, collapsible locality cards, inline CTAs.
- **Phone OTP:** deferred until founder configures MSG91 + TRAI DLT + Supabase Send SMS Hook (`NEXT_PUBLIC_ENABLE_PHONE_OTP=true`).

## Remaining Manual / External Items
1. **Vercel Logs check:** Confirm `POST /api/checkout/webhooks/razorpay` shows **`201`** for live payments (and optionally trim Razorpay webhook from 25 events down to `payment.captured`, `order.paid`, `payment.failed`).
2. **Admin sanity check:** Verify `/admin/coupons` has no unwanted test coupons and `/admin/delivery` has final live pincodes/fees.
3. **₹39 live test order:** Confirm it shows **Paid / Confirmed** in `/admin/orders` (refund in Razorpay Dashboard if desired).
4. **Zomato & Swiggy URLs:** Update fallback links in `apps/corporate/lib/corporate-data.ts` once real listing URLs are ready.
5. **Phone OTP (later):** Configure MSG91 + TRAI DLT + Supabase Send SMS Hook, then set `NEXT_PUBLIC_ENABLE_PHONE_OTP=true`.
