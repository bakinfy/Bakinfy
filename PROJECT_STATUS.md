# BAKINFY — Master Project Memory & Build Status

**Last Updated:** `2026-11-28`  
**Architecture:** Single Unified `/x` Application (`www.bakinfy.com` -> `apps/corporate`) + Modular Monolith API (`services/api`)  
**Founder Decision:** `ADR-001` amended `2026-11-27` (all subdomain apps retired into one unified Next.js + NestJS platform).

---

## Where Project Memory & Specs Are Saved

1. **[PROJECT_STATUS.md](file:///c:/Users/tanvi/OneDrive/Documents/bakinfy/PROJECT_STATUS.md)** *(this file)* — Current live implementation inventory, credentials, run commands, and launch checklist.
2. **[AGENTS.md](file:///c:/Users/tanvi/OneDrive/Documents/bakinfy/AGENTS.md)** — Engineering rules, approved scope decisions, non-negotiables, design tokens, and framework rules read automatically on every AI session.
3. **[DESIGN.md](file:///c:/Users/tanvi/OneDrive/Documents/bakinfy/DESIGN.md)** — Brand palette (`navy #182D71`, `gold #C6A66B`, `ivory #F7F2E8`, `cocoa #563B32`, `biscuit #D5B99A`, `caramel #A66C4C`), typography (`Cormorant Garamond` + `Geist Sans`), and component styling standards.
4. **`docs/00`–`docs/61`** — Canonical product requirements, state machines (`docs/06`, `docs/19`), UI/UX specs (`docs/04`, `docs/15–23`), and Architecture Decision Records (`ADR-001` through `ADR-009`).
5. **Local Runtime Stores (`services/api/data/` & `services/api/uploads/`):**
   - `live-store.json`: Products, Categories, Hero/Site Content, Published Outlets, Delivery Pincodes/Areas, and Bakery GSTIN/Invoice Header.
   - `partner-store.json`: Partner/Franchise Shops, Factory Dispatch Orders, and Daily Sell-Through Stock Logs.
   - `control-tower.json`: Staff Accounts/Roles, Immutable Black-Box Audit Logs, Soft-Delete Recovery Vault, and Maker–Checker Approval Requests.
   - *(Note: When deploying to production, these runtime JSON stores move into Supabase PostgreSQL via Prisma + Cloudflare R2/Supabase Storage.)*

---

## Everything Built From Start to Finish

### 1. Storefront & Brand (`apps/corporate`)
- **Brand & Editorial Pages:** `/`, `/about`, `/our-kitchen`, `/contact`, `/faq`, `/policies/privacy`, `/policies/terms`, `/policies/shipping-delivery`, `/policies/cancellation-refund`.
- **Catalogue, Filtering & Cart:** `/shop` (category filters, price sort), `/categories/[slug]`, `/products/[slug]` (variants, cake message, flavour notes, GST-inclusive display), `/search`, plus slide-out Order Bag drawer with Celebration Add-Ons (`Gold Sparkler Candles`, `Acrylic Topper`, `Satin Gift Wrap`).
- **Custom Cakes:** `/custom-cakes` enquiry & quotation intake (enquiry-only in P0).

### 2. Guest Checkout, Razorpay Sandbox & Order Tracking
- **Checkout (`/checkout`):** Live validation against Admin-configured pincodes OR **`₹0` Shop Pickup** from Admin-published nearby outlets; server-authoritative INR paise totals; Razorpay sandbox verification & idempotent HMAC webhook handling (`services/api/src/modules/checkout/`).
- **Confirmation & Private Order Tracking:** `/order/confirmation/[reference]?token=...` and `/track-order` (requires order reference + verified phone/email).

### 3. Zero-Prefill Pincode Search & Nearby Shops (`/locations` & Location Modal)
- **Zero Prefilled Locations:** No hardcoded pincodes or default shops (`[]` clean slate until Owner/Admin adds them).
- **Live Pincode & Branch Lookup (`/api/serviceability` -> `GET /v1/serviceability?q=...`):** Customers search by **6-digit pincode, area, or city**, see live Home Delivery fee availability, and see **Nearby BAKINFY Shops** (`In Your Pincode` ranked first) to pick either Home Delivery or **`₹0` Shop Pickup**.
- **Admin Expansion Manager (`/admin/delivery` & `/admin/locations`):** Live expansion stats (`Active Pincodes Supported`, `Cities Covered`, `Published Nearby Shops`), add/edit/pause/resume/delete pincodes, assign serving outlets, and manage shop profiles.

### 4. Partner & Factory-to-Shop Control Tower (`/partners/*`)
- **Public Application (`/partners`):** Shops/franchises apply publicly without seeing prices or receiving login credentials (`status: "pending"`).
- **Approved Partner Portal (`/partners/portal`, `/partners/login`):**
  - Unapproved/suspended shops blocked (`403 Forbidden`).
  - Approved partners default to **`hidePrices: false`** and **`discountPercent: 20`** (`20%` flat wholesale discount off Retail Price `X`), seeing crossed-out Retail MRP beside their Partner Rate.
  - Submit daily factory stock orders, click **Confirm Stock Received**, submit daily **Sold / Remaining / Wastage** sell-through logs, and open printable B2B invoices.
- **Admin Factory Tower (`/admin/partners`):** Combined Online Retail + Shop-to-Shop output summary, approve/suspend shops, toggle `20% Off` / `Hide Prices`, advance kitchen dispatch (`ordered` -> `baking` -> `dispatched` -> `delivered_to_shop`), verify payments with mandatory UTR/cash ref, and delete test/erroneous records (`owner` only).

### 5. Owner Protection, RBAC, Audit Log & Anti-Fraud (`/admin/control`)
- **4 Staff Roles Enforced Server-Side (AAL2 TOTP MFA + Scrypt Passcode Hashing + 5-Try Lockout):**
  - `owner` (`admin@bakinfy.com`): Full Founder access — only role allowed to `DELETE`, change variant prices, manage partner discounts/approvals, approve Maker–Checker requests, restore from Recovery Vault, edit GST/Invoice headers, and add/suspend staff logins.
  - `kitchen_dispatch` (`kitchen@bakinfy.com`): Advance customer & factory dispatch statuses (`403` on deletes, price changes, or money verification).
  - `accounts` (`accounts@bakinfy.com`): Manage delivery/quotes & mark partner bills `paid` **only with 4+ char UTR/cash ref** (`403` on deletes or lowering bills below catalog value).
  - `catalog_content` (`catalog@bakinfy.com`): Edit menu, media, categories, hero content, and outlets (`403` on deletes, prices, or money).
- **Maker–Checker + Recovery Vault:** Non-owner staff see **Request Removal** instead of Delete; requests queue in `/admin/control` for Founder approval. Every Owner deletion snapshots into the **Recovery Vault** for 1-click restore.
- **Immutable Black-Box Audit Log + Anti-Fraud Scanner:** Append-only timeline of logins, price edits, cancellations, payment refs, deletions, and restores; live alerts for unconfirmed factory dispatches, unpaid delivered bills, high wastage (`>= 3` units or `> 10%`), and cancelled orders.

### 6. Printable B2C & B2B Invoice System (`/invoice/*`)
- **Customer Retail Tax Invoice (`/invoice/order/[reference]`):** Print / Save PDF view accessible from `/order/confirmation/[reference]` and `/admin/orders`.
- **Partner Wholesale Invoice / Delivery Challan (`/invoice/partner/[referenceCode]`):** Print / Save PDF showing SKU, Qty, Retail MRP `X`, `20%` Partner Rate, Wholesale Margin, Net Payable, Verified UTR Ref, and Dispatch/Receiver signatures (or price-free Delivery Challan if Owner enables `Hide Prices`).
- **Owner Invoice & GST Header Config (`/admin/control`):** Edit Legal Name, Address, GSTIN, FSSAI, Invoice Prefix, and optional GST Slab % (`0` = inclusive/TBD until configured).

### 7. Cloud Infrastructure Adapters (Supabase + Razorpay + Vercel Ready)
- **Supabase PostgreSQL Runtime Store (`packages/database/src/repositories/runtime-state.repository.ts` + `RuntimePersistenceService`):** Whenever `DATABASE_URL` is configured, customer orders, menu, categories, pincodes, outlets, partner shops, factory dispatches, stock logs, staff logins, audit logs, Recovery Vault, and Maker–Checker requests persist automatically in PostgreSQL (`bakinfy_runtime_states` table, auto-created on first boot), falling back to local JSON only when running offline without `DATABASE_URL`.
- **Supabase Storage Media Uploads (`services/api/src/modules/admin/supabase-storage.ts`):** When `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are configured, photos & videos upload directly to public Supabase Storage (`bakinfy-media` bucket) with `next.config.ts` `images.remotePatterns` enabled for `**.supabase.co`.
- **Live Razorpay Orders & Checkout.js (`checkout.service.ts` + `checkout-client.tsx`):** When `RAZORPAY_KEY_ID` (`rzp_test_*` or `rzp_live_*`) & `RAZORPAY_KEY_SECRET` are configured, creates real Razorpay orders (`POST https://api.razorpay.com/v1/orders`) and opens the official Razorpay Checkout modal with HMAC signature + webhook verification.
- **Vercel Single-App BFF Ready (`Option B — apps/corporate` + `@bakinfy/backend` + Supabase):** All checkout, admin, partner, serviceability, Razorpay webhook, and media APIs execute directly inside Next.js App Router API routes (`apps/corporate/app/api/**`) powered by `@bakinfy/backend`. Deploy only **1 Vercel project** (`apps/corporate`, including daily `/api/health` cron keep-alive) + **Supabase**.

---

## Moving This Folder & Starting on Another PC

### What to Copy (and What to Skip)
- **Copy everything except build caches (`node_modules`):** For fast transfer and zero broken Windows symlinks, you may skip `node_modules/`, `apps/corporate/.next/`, `packages/*/dist/`, and `.turbo/` (all recreated cleanly by `pnpm install` + `pnpm build`).
- **Must Keep:** `apps/`, `packages/`, `docs/`, `AGENTS.md`, `DESIGN.md`, `PRODUCT.md`, `PROJECT_STATUS.md`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `turbo.json`, and local `data/` + `uploads/` (for offline dev snapshots).

### First-Time Setup on the New PC
1. **Install Prerequisites:** Node.js (`>= 20.9`, tested on `v26.13.1`) and `pnpm` (`corepack enable` or `npm i -g pnpm@9.15.0`).
2. **Install & Build Workspace (from repo root, use `pnpm.cmd` in Windows PowerShell):**
   ```powershell
   pnpm.cmd install
   pnpm.cmd run build
   pnpm.cmd run test
   ```
3. **Start the Unified App Locally (Single Port `3000`):**
   ```powershell
   pnpm.cmd --filter @bakinfy/corporate exec next start --port 3000
   ```
   *(For UI/code editing live-reload on the new PC, use `pnpm.cmd --filter @bakinfy/corporate exec next dev --port 3000` instead of `next start`.)*

---

## What Next — Exact Cloud Env Keys & Launch Steps (100% Vercel + Supabase Only)

1. **Supabase Setup (Database + Storage):**
   - Create a Supabase project in **Mumbai (`ap-south-1`)**.
   - Create a public Storage bucket named **`bakinfy-media`**.
   - Collect `DATABASE_URL` (`:6543?pgbouncer=true`), `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.
2. **Deploy Single Project on Vercel (`www.bakinfy.com` -> `apps/corporate`):**
   - Import the private GitHub repo on Vercel -> set Root Directory to `apps/corporate`.
   - Add Vercel Environment Variables from `.env.example`: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=bakinfy-media`, `AUTH_ADMIN_SESSION_SECRET`, `AUTH_PARTNER_SESSION_SECRET`, `ADMIN_TOTP_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
3. **Configure Launch Store Data in Admin:**
   - Sign in as Founder at `/admin/control` using your `ADMIN_TOTP_SECRET` Authenticator code, set real GSTIN/FSSAI/GST %, add your pincodes in `/admin/delivery` and shops in `/admin/locations`, verify menu/prices/policies, and run one `₹1` live Razorpay test order.
