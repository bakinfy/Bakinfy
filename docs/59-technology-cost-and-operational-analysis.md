# 59 — Technology Cost and Operational Analysis

> Status: Revised cost model (2026-11-25) reflecting **Supabase Auth (`ADR-006` Proposed — selected for review; formal founder approval outstanding)**, and founder conditional acceptance of **`ADR-007`** (Cloudflare R2, deferred private uploads) and **`ADR-008`** (Vercel `bom1` Hobby dev / Pro commercial, Cloud Run `asia-south1`, **Cloudflare Worker `api.bakinfy.com` ingress**, Supabase Pro `ap-south-1` with **daily 7-day backups only — PITR NOT enabled at launch**; no Neon). Official pricing accessed **2026-11-25**; USD unless stated; taxes excluded unless stated. **All figures below are planning estimates, not quotes.**

> **Change note (2026-11-25 — `ADR-008` Conditional Approval Sync):** Corrected Cloud Run `asia-south1` `min-instances >= 1` always-allocated CPU planning estimate from `~$18–$26/mo` to **`~$44–$45/mo`** (`1 vCPU / 512 MiB` minimum required for Cloud Run instance-based billing), added **`api.bakinfy.com` Cloudflare Worker / Edge Proxy** planning estimate (`~$0–$5/mo`), recorded founder acceptance of **Supabase Pro daily 7d backups** (with PITR **not enabled** at initial launch; future optional upgrade `~$100/mo` + `+$5/mo` net Small compute), and noted `+$10/mo` compute cost if a persistent Staging Supabase project is run under Pro.

## 1. Official pricing sources (accessed 2026-11-25)

| Provider | Official URL | Verified pricing structure |
| --- | --- | --- |
| Vercel (`ADR-008` Accepted w/ conditions) | `https://vercel.com/pricing` | **Hobby ($0):** personal dev, prototypes & non-commercial testing only *(never commercial ops/checkout/payments)*. **Pro ($20/mo per deploying seat, required for commercial production launch):** includes $20 usage credit, 1 TB Fast Data Transfer, up to 3 compute regions including **`bom1` (Mumbai)**; overage ~$0.15/GB; free viewer seats |
| Cloud Run (`asia-south1` Mumbai) | `https://cloud.google.com/run/pricing` | **Tier 1 pricing** (`asia-south1`). **Instance-based billing (always-allocated CPU for `ADR-005`) requires `>= 1 vCPU`:** `$0.00001800/vCPU-s`, `$0.00000200/GiB-s` beyond monthly free tier (`240,000 vCPU-s` + `450,000 GiB-s`). Request-based Tier 1: `$0.00002400/vCPU-s` active, `$0.00000250/GiB-s` active, `$0.40/1M` requests. `100 ms` rounding. Official GCP Calculator required |
| Cloudflare Workers (`api.bakinfy.com` ingress) | `https://developers.cloudflare.com/workers/platform/pricing/` | Edge Proxy for `api.bakinfy.com` (`asia-south1` lacks native Cloud Run domain mappings): Free tier (`100k req/day`) or Workers Paid (`$5/mo` base, `10M` included requests) |
| **Supabase Pro (DB + Auth + Studio)** | `https://supabase.com/pricing` | Free ($0, **auto-pauses after 7d inactivity, no backups**); **Pro $25/mo** (includes **$10 compute credit** covering 1 Micro instance, 8 GB DB, **100,000 MAUs**, 100 GB storage, 250 GB egress, **daily backups 7d retention**, **never pauses**); extra persistent Micro Staging project **+$10/mo**; **future optional 7d PITR add-on ~$100/mo** *(requires `>= Small` compute `$15/mo` = `+$5/mo` net)*; IPv4 add-on `$4/mo` if needed |
| Cloudflare R2 | `https://developers.cloudflare.com/r2/pricing/` | **$0 egress**; Free tier 10 GB-mo + 1M Class A + 10M Class B/mo; beyond: $0.015/GB-mo Standard, $4.50/1M Class A, $0.36/1M Class B |
| Cloudinary (Deferred) | `https://cloudinary.com/pricing` | Free (~25 credits); Plus **$89/mo annual / $99/mo monthly** (~225 credits) |
| Sentry | `https://sentry.io/pricing/` | Developer $0 (1 user only); **Team ~$26/mo annual billing** (unlimited users, base quotas + usage overages); Business ~$80/mo |
| GitHub Actions | `https://docs.github.com/en/billing/concepts/product-billing/github-actions` | Public repos free; private repos include monthly allowance; Linux x64 2-core **$0.006/min** beyond |
| Razorpay (India) | `https://razorpay.com/pricing/` | **1.95%–2.0% + 18% GST on fee** (standard domestic UPI/cards/netbanking); intl cards ~3% + GST; ₹0 setup/AMC (₹199 + GST KYC fee & new-merchant promo caveats apply) |

## 2. Six-category cost separation *(planning estimates)*

1. **Fixed monthly subscriptions:** Vercel Pro seat (**$0 on Hobby during non-commercial dev/prototyping**; **$20/mo Pro mandatory before commercial production launch**), **Supabase Pro ($25/mo — covers central Production PostgreSQL Micro + Supavisor + Studio + Supabase Auth up to 100k MAUs + TOTP MFA + daily 7d backups; PITR NOT enabled at launch)**, Sentry Team ($26/mo annual). **Commercial-launch fixed SaaS baseline = $71/mo** *(+$10/mo if an always-on Staging Micro project runs under Pro; future optional 7d PITR would add ~$105/mo including mandatory Small compute upgrade, not an approved launch expense)*.
2. **Usage-based infrastructure:** Cloud Run Mumbai `asia-south1` (`>= 1 vCPU`, `min-instances >= 1` always-allocated CPU per `ADR-005`), **Cloudflare Worker / Edge Proxy (`api.bakinfy.com`)**, Vercel bandwidth/functions beyond $20 credit, Supabase compute/storage/egress beyond Pro quota, Cloudflare R2 beyond free tier, Sentry event overages, GitHub Actions minutes beyond allowance.
3. **Estimated monthly scenarios:** Detailed in §3–§5 below (all figures planning estimates, not vendor quotes).
4. **Account-specific costs (Category D unknowns):** **India Phone OTP SMS gateway** (Twilio / MSG91 via `Send SMS Hook` per-SMS charges + mandatory **Indian TRAI DLT registration**), **custom SMTP email provider** (Resend / AWS SES / Postmark for reliable Email OTP & Magic Link delivery), Supabase IPv4 add-on (`$4/mo`) only if Shared Pooler Session Mode (`:5432`) cannot satisfy `DIRECT_URL` CI migrations.
5. **Taxes:** Indian **18% GST** on Razorpay gateway fees; cross-border USD SaaS invoices require Indian finance review for GST reverse-charge mechanism (RCM) and FX markup.
6. **Payment processing fees:** 1.95%–2.0% + 18% GST on fee per successful domestic Razorpay order (GMV TBD).

## 3. Scenario A — Early launch / low traffic (Varanasi launch — planning estimates)

Assumptions (commercial launch): 1 Vercel Pro seat pinned to `bom1` (upgraded from $0 Hobby before commercial operations/checkout/payments); Cloud Run Mumbai `asia-south1` (`Tier 1`, `min-instances = 1`, `1 vCPU / 512 MiB` always-allocated CPU — Staging runs `min-instances = 0`); **Cloudflare Worker / Edge Proxy for `api.bakinfy.com`**; Supabase Pro (`ap-south-1` Mumbai, Prod Micro compute covered by $10 credit, <8 GB DB, <100k MAUs, **daily 7d backups only — PITR not enabled**); R2 <10 GB; Sentry Team annual; CI within included minutes.

| Category | Component | Planning estimate (USD/mo) | Notes |
| --- | --- | --- | --- |
| Fixed | Vercel (`bom1` — Hobby $0 dev → **Pro $20 commercial launch**) | **$20** *(launch)* | Includes $20 usage credit; Hobby prohibited for commercial ops |
| Fixed | **Supabase Pro (Prod DB + Auth + Studio)** | **$25** | Includes Micro compute, 100k MAUs, **daily 7d backups (~24h RPO)**; PITR NOT enabled *(future optional upgrade ~$105/mo; persistent Staging Micro +$10/mo if added)* |
| Fixed | Sentry Team (annual) | $26 | Unlimited seats |
| Usage | Cloud Run (`asia-south1`, `min 1`, `1 vCPU / 512 MiB`, always-allocated) | **~$44–$45** *(planning estimate)* | Tier 1 instance-based rates minus free tier; verify in GCP Calculator |
| Usage | Cloudflare Worker / Edge Proxy (`api.bakinfy.com`) | **~$0–$5** *(planning estimate)* | Free tier (100k/day) or Workers Paid `$5/mo` |
| Usage | Cloudflare R2 (<10 GB, <1M A / <10M B) | $0 | Within monthly free tier; $0 egress |
| Usage | GitHub Actions | $0 | Within included minutes |
| Account | India Phone OTP (Twilio/MSG91 + TRAI DLT) & custom SMTP | Unknown (TBD) | Required for Phone OTP & Email OTP/Magic Link |
| Payment | Razorpay | 1.95%–2.0% + 18% GST on fee | Per successful transaction (TBD GMV) |

**Early-launch planning total (daily 7d backups, no PITR, Cloudflare Worker ingress, Prod Supabase only):** **$71/mo fixed SaaS + ~$44–$45/mo Cloud Run `1 vCPU` + ~$0–$5/mo Cloudflare Worker ≈ `$115–$121/mo` planning estimate** *(or `~$125–$131/mo` if adding a persistent `$10/mo` Pro Staging Micro DB)*, before taxes, India SMS/SMTP, and Razorpay fees. *(PITR remains a future upgrade option, not an approved launch expense.)*

## 4. Scenario B — Growth / moderate traffic *(planning estimates)*

Assumptions: Higher Varanasi B2C/B2B order volume; 1,000–25,000 logged-in MAUs (within Supabase Pro's 100k MAU allowance); Cloud Run scaling 1–2 instances (`1 vCPU+`) in Mumbai; Cloudflare Workers Paid (`$5/mo`); Supabase compute upgrade (Small/Medium) + persistent Staging + optional future 7d PITR evaluation; R2 20–50 GB; custom SMTP + SMS OTP volume scaling.

| Category | Component | Planning estimate (USD/mo) |
| --- | --- | --- |
| Fixed + Supabase compute/staging/optional PITR | Vercel Pro + Supabase Pro (+ Staging / Small-Med compute / future optional PITR) + Sentry Team | ~$96–$250+ |
| Usage | Cloud Run (`asia-south1`, 1–2 instances) + Cloudflare Workers + R2 + Sentry overages + CI | ~$90–$160+ |
| Account & Payment | India SMS OTP + custom SMTP + Razorpay % GMV + GST | Variable by volume & GMV |

**Growth planning estimate:** **~$186–$410+/mo** *(excluding Razorpay GMV fees, SMS/SMTP usage, and taxes)*.

## 5. Scenario C — Expansion / higher traffic

New drivers: multiple Cloud Run instances + potential separate worker (`docs/51` §6), larger Supabase compute tier + read replicas + PITR, Vercel transfer overages (`$0.15/GB`), potential Cloudinary Plus (`$89–$99/mo`), >100k Supabase MAUs, and Sentry Business (`~$80/mo+`). Re-estimate via provider calculators before expansion.

## 6. Unknowns requiring finance & Category D validation

Exact Cloud Run `asia-south1` vCPU/GiB calculator SKU, India SMS OTP per-message pricing (Twilio vs MSG91) and TRAI DLT registration fees, custom SMTP pricing, decision on daily backups vs $100/mo 7d PITR add-on, IPv4 add-on need, Razorpay negotiated/promo terms, and Indian GST/RCM accounting treatment.
