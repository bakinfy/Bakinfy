# BAKINFY Session Handoff — 2026-12-22

**Repo:** `c:\Users\x\Desktop\bakinfy1`
**Branch:** `main` (pushed through `07a4b8e`, working tree clean except untracked `docs/62-thf-parity-recreation-plan.md` and this handoff file)
**Live Site:** `https://www.bakinfy.com`
**Local Test Env (gitignored):** `apps/corporate/.env.local` holds Razorpay Test Mode keys (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`). Do NOT commit `.env.local`.

---

## Completed & Pushed Commits (`main`)

| Commit | Summary |
|---|---|
| `6141444` | Added 3 bespoke 16:9 100% eggless hero banners (`hero-slide-cakes.jpg`, `hero-slide-cheesecakes.jpg`, `hero-slide-pastries.jpg`) in `apps/corporate/public/images/`, updated `hero-carousel.tsx`, `live-catalogue.ts`, `admin/content/page.tsx`, `catalogue.store.ts`, and `admin.service.ts` (`hydrateStore()` upgrades legacy stock hero URLs without touching custom uploads). |
| `9a85570` | Compacted mobile footer height in `corporate-shell.tsx` and `footer-legal-meta.tsx` while keeping desktop layout unchanged. |
| `7a776f4` | Added Bakingo-inspired homepage upgrades: `HomeCategoryStrip` + `HomePromiseBand` (`home-discovery-bands.tsx`) and returning-shopper `RecentlyViewedStrip` on `/`. |
| `92a9a55` | Fixed `/shop` RSC prefetch storm (`product-prefetch-link.tsx`), deferred secondary card carousel slides until hover/touch/swipe (`product-card-media.tsx`), fixed mobile header/filter/card footer overlaps and wrapping (`app/shop/page.tsx`, `location-availability-bar.tsx`, `shop-filter-bar.tsx`, `menu-sections-grid.tsx`, `product-card.tsx`, `product-card-quick-add.tsx`). |
| `6d9be4e` | Hardened Razorpay Standard Web Checkout error handling (`401`/`500` upstream mapping in `checkout.service.ts`, deduplicated `checkout.js` loader, `payment.failed` event listener, `try/catch` around `/api/checkout/verify` in `checkout-client.tsx`). |
| `e646452` | **UI/UX Phase 1:** `CartClearanceSpacer` inside footer + hide WhatsApp FAB when cart has items (`floating-checkout-bar.tsx`, `floating-whatsapp-dongle.tsx`, `corporate-shell.tsx`); live DB single-serve cart upsells (`bag-drawer-server.tsx`, `bag-drawer.tsx`); `/checkout` skeleton Suspense fallback, sticky desktop `Order Summary`, `1 item`/`N items` grammar, duplicate `Landmark` placeholder fix, dynamic Supabase thumbnail support (`app/checkout/page.tsx`, `checkout-client.tsx`); `/our-kitchen` placeholder & retired `shop.bakinfy.com` cleanup + `priority`; footer duplicate city (`Varanasi, Varanasi`) dedup; `/track-order` breadcrumb; hid `Single-Serve (₹39–₹79)` modal filter on Whole Cakes/Cheesecakes; shortened `/locations` placeholder. |
| `1ac7871` | Fixed stuck `"Waiting for Razorpay…"` dialog: added `pageshow` bfcache reset, tap-to-reset link, `"Back to Checkout / Edit Order"` button, and automatic Test Mode hint (`success@razorpay` / `4111 1111 1111 1111`) that disappears in live mode. |
| `029cdd7` | Streamlined `/login` so users aren't frustrated: **Continue with Google** on top, **Email OTP** default, **Phone OTP** tab gated behind `NEXT_PUBLIC_ENABLE_PHONE_OTP=true`. |
| `abcfc47` | Made **Sign In** visible on mobile top header, added `"Sign In"` label on desktop header, and added/renamed `Sign In / My Orders` in mobile menu & footer. |
| `8cb603a` | **UI/UX Phase 2:** Enabled `formats: ["image/avif", "image/webp"]` and capped `deviceSizes: [390, 640, 768, 1080, 1280, 1536]` in `next.config.ts`; added `priority` & tight `sizes` on `/about` and `/` kitchen photo; live `generateMetadata` + 8-card Suspense skeleton on `/categories/[slug]`. |
| `2595f77` | **UI/UX Phase 3:** Replaced frosted glassmorphism / white inset glows in `globals.css` with crisp opaque matte surfaces (`#182D71` navy, `#FFFFFF` panels, hairline `border-border`); removed glow/blur from `floating-checkout-bar.tsx` and `product-card.tsx`; replaced translucent `border-white/60|70` across 6 components; added single-line metadata row on single-variant cards (`product-card-quick-add.tsx`) for flush horizontal card alignment. |
| `07a4b8e` | **UI/UX Phase 4 + Menu Price Update:** PDP compact horizontal weight pills (`grid-cols-3` / `2` / `1`), moved `Delivery Location` below primary CTA, removed internal `sampleSku` pill, passed resolved primary media URL to `addToBag()`, fixed mobile gallery thumbnail strip (`product-gallery.tsx`), added thumbnail to Checkout upsell card (`checkout-client.tsx`). Updated prices (prices only, zero name/description/image changes) across `catalogue.store.ts`, `catalogue-data.ts`, `admin.service.ts` (`hydrateStore()` safe migration matching exact previous seed prices), and `m5-checkout.test.ts`. |

---

## Verified Menu Prices (`07a4b8e` — All 52 / 52 Matched)

- **Classic Cakes (Tier A — 3):** Black Forest, Pineapple, Butterscotch → `₹199 / ₹379 / ₹749` *(was ₹249 / ₹499 / ₹699)*
- **Classic Cakes (Tier B — 3):** Strawberry, Fresh Fruit, Chocolate Truffle → `₹219 / ₹399 / ₹799` *(was ₹249 / ₹499 / ₹699)*
- **Signature Cakes (6):** Oreo, Choco Chips, KitKat, Belgian Chocolate, Red Velvet, Lotus Biscoff → `₹239 / ₹449 / ₹899` *(was ₹249 / ₹499 / ₹999)*
- **Premium / Exotic Cakes (6):** unchanged (`₹249 / ₹499 / ₹999`)
- **Classic Pastries (6):** unchanged (`₹39` for Black Forest/Pineapple/Butterscotch; `₹49` for Strawberry/Fresh Fruit/Chocolate Truffle)
- **Signature Pastries (6):** Belgian Chocolate, Red Velvet, Lotus Biscoff → `₹59` *(was ₹69)*; Oreo, Choco Chips, KitKat unchanged (`₹59`)
- **Premium / Exotic Pastries (6):** Pistachio, Ferrero Rocher, Kesar Falooda → `₹69` *(was ₹79)*; Malai Kulfi, Rasmalai, Mango Delight unchanged (`₹69`)
- **Whole Cheesecakes (8):** unchanged (`₹249 / ₹499 / ₹999`)
- **Cheesecake Slices (8):** unchanged (`₹79`)

---

## Latest Verification Results (at `07a4b8e`)

- `pnpm.cmd --filter @bakinfy/backend test`: **13 / 13 passed** across 4 suites (`0` failed, `0` skipped)
- ESLint + `tsc --noEmit` in `apps/corporate`: exited `0` on modified files

---

## Manual Founder Steps Still Pending

1. **Razorpay Live Mode + Webhook (when ready for real orders):**
   - Swap `RAZORPAY_KEY_ID` (`rzp_live_...`) and `RAZORPAY_KEY_SECRET` (server-only, no `NEXT_PUBLIC_`) in **Vercel → Environment Variables** and redeploy.
   - Add `RAZORPAY_WEBHOOK_SECRET` in Vercel and configure Razorpay Dashboard webhook → `https://www.bakinfy.com/api/checkout/webhooks/razorpay`.
2. **Email OTP (already working/verified by founder):** Note Supabase `Magic Link` & `Confirm signup` templates should display `{{ .Token }}` (done/noted).
3. **Phone SMS OTP (India — optional when ready):**
   - Complete TRAI DLT registration (Jio DLT / Airtel DLT) + create **MSG91** account (`MSG91_AUTH_KEY`, approved `MSG91_TEMPLATE_ID`).
   - Ask the next chat to wire the signed Supabase **Send SMS Hook** Edge Function for MSG91, enable Phone provider in Supabase, then set `NEXT_PUBLIC_ENABLE_PHONE_OTP=true` in Vercel and redeploy.
4. **Optional Security/Store Check:** Verify `/admin/coupons` has no accidental steep promo code active (backend already enforces server-authoritative pricing, `HMAC-SHA256` verification, and `Math.max(100, ...)` minimum ₹1.00 — nobody can hack ₹0 orders).

---

## Remaining Minor Backlog (Optional Next Chat)

- Run a fresh live mobile + desktop visual spot-check on `www.bakinfy.com` after `07a4b8e` finishes deploying (confirm PDP above-the-fold layout, matte surfaces, new prices, and zero overlay collisions).
- Replace generic `"fresh seasonal fruit"` craftStory text if desired per cake flavor (held back during price update because user asked to change prices only).
- Check `docs/62-thf-parity-recreation-plan.md` (pre-existing untracked doc) if relevant to future work.
