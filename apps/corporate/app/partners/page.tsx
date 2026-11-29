"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";

const BUSINESS_TYPES = [
  "Franchise Outlet",
  "Café / Restaurant",
  "Retail Stockist",
] as const;

const CHILLER_OPTIONS = [
  { value: "own_chiller", label: "Yes — Own Display Chiller Ready" },
  { value: "need_company_chiller", label: "Need Bakinfy Display Chiller" },
  { value: "not_required", label: "No Chiller Needed / Counter Storage" },
] as const;

interface QuantitySlab {
  id: string;
  label: string;
  minUnits: number;
  discountPercent: number;
}

interface PartnerProgramInfo {
  whatsappNumber: string;
  whatsappHref: string;
  phoneDisplay: string;
  phoneHref: string;
  commercialConfig: {
    minOrderAmountPaise: number;
    minOrderUnits: number;
    typeMarginPercents: Record<(typeof BUSINESS_TYPES)[number], number>;
    quantitySlabs: QuantitySlab[];
    franchiseFeeText: string;
    chillerDepositText: string;
    dailyCutoffLabel: string;
    returnPolicyText: string;
  };
}

export default function PartnersApplyPage() {
  const [program, setProgram] = useState<PartnerProgramInfo | null>(null);
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("");
  const [locality, setLocality] = useState("");
  const [city, setCity] = useState("Varanasi");
  const [businessType, setBusinessType] =
    useState<(typeof BUSINESS_TYPES)[number]>("Franchise Outlet");
  const [chillerStatus, setChillerStatus] =
    useState<(typeof CHILLER_OPTIONS)[number]["value"]>("own_chiller");
  const [gstin, setGstin] = useState("");
  const [fssai, setFssai] = useState("");
  const [monthlyVolumeNote, setMonthlyVolumeNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    applicationId: string;
    message: string;
    whatsappOrderHref: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/partners/program", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: PartnerProgramInfo } | null) => {
        if (active && json?.data) {
          setProgram(json.data);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/partners/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          shopName,
          ownerName,
          email,
          phone,
          whatsappPhone: whatsappPhone || phone,
          googleMapsUrl: googleMapsUrl || undefined,
          addressLine: addressLine || undefined,
          pincode: pincode || undefined,
          chillerStatus,
          gstin: gstin || undefined,
          fssai: fssai || undefined,
          locality,
          city,
          businessType,
          monthlyVolumeNote,
        }),
      });
      const json = (await res.json()) as {
        data?: { applicationId: string; message: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.data) {
        setError(json.error?.message ?? "Unable to submit application.");
        return;
      }
      const waSummary = [
        `Hello BAKINFY Partner Desk, I just submitted B2B Application ${json.data.applicationId}.`,
        `Shop: ${shopName} (${businessType})`,
        `Owner: ${ownerName}`,
        `Phone: ${phone}`,
        `Location: ${addressLine ? `${addressLine}, ` : ""}${locality}, ${city}${pincode ? ` - ${pincode}` : ""}`,
        googleMapsUrl ? `Google Maps: ${googleMapsUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      setConfirmation({
        ...json.data,
        whatsappOrderHref: `https://wa.me/918318000757?text=${encodeURIComponent(waSummary)}`,
      });
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  const cfg = program?.commercialConfig;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
            BAKINFY Distribution &amp; Franchise Network
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl">
            Stock &amp; Sell BAKINFY in Your Shop
          </h1>
          <p className="mt-2 text-sm leading-6 text-cocoa sm:text-base">
            Like leading beverage and ice-cream distribution networks, BAKINFY supplies 100% eggless cakes, fresh pastries, and cheesecakes directly from our Central Kitchen to verified Franchise Outlets, Cafés, and Retail Stockists. Register your shop with your Google Maps pin and order online, by WhatsApp, or by phone.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={
              program?.whatsappHref ??
              "https://wa.me/918318000757?text=Hello%20BAKINFY%2C%20I%20want%20to%20register%20as%20a%20B2B%20Partner%20%2F%20Franchise."
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-navy bg-surface px-5 text-xs font-semibold tracking-[0.08em] text-navy uppercase hover:bg-navy hover:text-ivory"
          >
            WhatsApp Partner Desk
          </a>
          <a
            href={program?.phoneHref ?? "tel:+918318000757"}
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-5 text-xs font-semibold tracking-[0.08em] text-navy uppercase hover:border-gold"
          >
            Call {program?.phoneDisplay ?? "+91 83180 00757"}
          </a>
          <Link
            href="/partners/login"
            className="bakinfy-pressable inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-xs font-semibold tracking-[0.1em] text-primary-foreground uppercase"
          >
            Approved Partner Sign-In →
          </Link>
        </div>
      </div>

      {/* Partner Formats & Admin-Configured Commercial Terms */}
      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-caramel uppercase">
            Model 01 · Exclusive Counter
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-navy">
            Franchise Outlet
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-cocoa">
            Branded BAKINFY storefront or kiosk supplied daily with whole cakes, cheesecakes, and chilled pastries.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-caramel uppercase">
            Model 02 · HoReCa Supply
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-navy">
            Café / Restaurant
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-cocoa">
            Ready-to-serve cheesecake slices and pastries delivered before opening hours with GST invoicing.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-caramel uppercase">
            Model 03 · Chiller Point
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-navy">
            Retail Stockist
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-cocoa">
            Supermarkets, sweet shops, and bakeries stocking sealed 100% eggless slices and cakes.
          </p>
        </div>
      </section>

      {cfg ? (
        <section className="mt-6 rounded-2xl border border-gold/40 bg-surface p-5 text-xs">
          <p className="font-semibold tracking-[0.12em] text-caramel uppercase">
            Live Distribution &amp; Commercial Policy (Admin-Managed)
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="font-semibold text-navy">Minimum Order (MOQ)</p>
              <p className="mt-1 text-cocoa">
                {cfg.minOrderUnits > 0 || cfg.minOrderAmountPaise > 0
                  ? `${cfg.minOrderUnits > 0 ? `${cfg.minOrderUnits} units` : ""}${cfg.minOrderUnits > 0 && cfg.minOrderAmountPaise > 0 ? " / " : ""}${cfg.minOrderAmountPaise > 0 ? formatInrFromPaise(cfg.minOrderAmountPaise) : ""}`
                  : "No fixed MOQ — confirmed per route"}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="font-semibold text-navy">Daily Order Cutoff</p>
              <p className="mt-1 text-cocoa">{cfg.dailyCutoffLabel}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="font-semibold text-navy">Franchise &amp; Chiller Terms</p>
              <p className="mt-1 text-cocoa">
                {cfg.franchiseFeeText} · {cfg.chillerDepositText}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="font-semibold text-navy">Return / Unsold Policy</p>
              <p className="mt-1 text-cocoa">{cfg.returnPolicyText}</p>
            </div>
          </div>
          {cfg.quantitySlabs.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-navy">Volume Slabs:</span>
              {cfg.quantitySlabs.map((slab) => (
                <span
                  key={slab.id}
                  className="rounded-full border border-border bg-background px-3 py-1 font-semibold text-navy"
                >
                  {slab.label}: {slab.minUnits}+ units → {slab.discountPercent}% off
                </span>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {confirmation ? (
        <div className="mt-8 rounded-2xl border border-gold bg-surface p-8 shadow-soft">
          <p className="font-mono text-xs font-semibold text-caramel uppercase">
            Application ID: {confirmation.applicationId}
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium text-navy">
            Shop Registered for Review
          </h2>
          <p className="mt-2 text-sm leading-6 text-cocoa">{confirmation.message}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={confirmation.whatsappOrderHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bakinfy-pressable inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Send Application Details on WhatsApp →
            </a>
            <a
              href="tel:+918318000757"
              className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-5 text-xs font-semibold text-navy"
            >
              Call Partner Desk
            </a>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 shadow-soft sm:grid-cols-2 sm:p-8"
        >
          <div className="sm:col-span-2">
            <h2 className="font-display text-2xl font-medium text-navy">
              Register Your Shop / Franchise Location
            </h2>
            <p className="mt-1 text-xs text-cocoa">
              Share your shop details and Google Maps pin so our kitchen &amp; route van team can verify your location and enable wholesale / WhatsApp ordering.
            </p>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-caramel/40 bg-background p-3 text-sm text-cocoa sm:col-span-2"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="ptr-shop" className="block text-xs font-semibold text-navy">
              Shop / Café / Outlet Name *
            </label>
            <input
              id="ptr-shop"
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g. Assi Riverfront Café"
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>

          <div>
            <label htmlFor="ptr-owner" className="block text-xs font-semibold text-navy">
              Owner / Contact Name *
            </label>
            <input
              id="ptr-owner"
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Your full name"
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>

          <div>
            <label htmlFor="ptr-email" className="block text-xs font-semibold text-navy">
              Business Email *
            </label>
            <input
              id="ptr-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shop@example.com"
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ptr-phone" className="block text-xs font-semibold text-navy">
                Calling Phone Number *
              </label>
              <input
                id="ptr-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
              />
            </div>
            <div>
              <label htmlFor="ptr-wa" className="block text-xs font-semibold text-navy">
                WhatsApp Ordering Number
              </label>
              <input
                id="ptr-wa"
                type="tel"
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                placeholder="Same as calling if blank"
                className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ptr-type" className="block text-xs font-semibold text-navy">
              Partnership Type *
            </label>
            <select
              id="ptr-type"
              value={businessType}
              onChange={(e) =>
                setBusinessType(e.target.value as (typeof BUSINESS_TYPES)[number])
              }
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            >
              {BUSINESS_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ptr-chiller" className="block text-xs font-semibold text-navy">
              Cold-Storage / Display Chiller Status
            </label>
            <select
              id="ptr-chiller"
              value={chillerStatus}
              onChange={(e) =>
                setChillerStatus(
                  e.target.value as (typeof CHILLER_OPTIONS)[number]["value"],
                )
              }
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            >
              {CHILLER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ptr-maps" className="block text-xs font-semibold text-navy">
              Google Maps Shop Location Link *
            </label>
            <input
              id="ptr-maps"
              type="url"
              required
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="https://maps.app.goo.gl/... or https://maps.google.com/..."
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
            <p className="mt-1 text-[11px] text-cocoa">
              Open Google Maps at your shop → tap <strong>Share</strong> → <strong>Copy link</strong> and paste here so our delivery van locates you directly.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ptr-address" className="block text-xs font-semibold text-navy">
              Full Shop Address &amp; Landmark *
            </label>
            <input
              id="ptr-address"
              type="text"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="Shop No., Building / Market, Road & Landmark"
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 sm:col-span-2">
            <div>
              <label htmlFor="ptr-locality" className="block text-xs font-semibold text-navy">
                Locality / Area *
              </label>
              <input
                id="ptr-locality"
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Sigra"
                className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
              />
            </div>
            <div>
              <label htmlFor="ptr-city" className="block text-xs font-semibold text-navy">
                City *
              </label>
              <input
                id="ptr-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
              />
            </div>
            <div>
              <label htmlFor="ptr-pin" className="block text-xs font-semibold text-navy">
                Pincode *
              </label>
              <input
                id="ptr-pin"
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="221010"
                className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ptr-gstin" className="block text-xs font-semibold text-navy">
              GSTIN (optional)
            </label>
            <input
              id="ptr-gstin"
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              placeholder="For GST tax invoice billing"
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>

          <div>
            <label htmlFor="ptr-fssai" className="block text-xs font-semibold text-navy">
              FSSAI License No. (optional)
            </label>
            <input
              id="ptr-fssai"
              type="text"
              value={fssai}
              onChange={(e) => setFssai(e.target.value)}
              placeholder="14-digit FSSAI registration if held"
              className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ptr-notes" className="block text-xs font-semibold text-navy">
              Estimated Daily Requirement / Franchise Notes
            </label>
            <textarea
              id="ptr-notes"
              rows={3}
              value={monthlyVolumeNote}
              onChange={(e) => setMonthlyVolumeNote(e.target.value)}
              placeholder="Tell us about your counter space, daily cake/pastry requirement, or franchise goals..."
              className="mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="bakinfy-pressable inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-8 text-sm font-semibold text-primary-foreground"
            >
              {submitting ? "Submitting…" : "Register Shop & Apply"}
            </button>
            <a
              href="https://wa.me/918318000757?text=Hello%20BAKINFY%2C%20I%20want%20to%20register%20my%20shop%20for%20BAKINFY%20wholesale%20supply."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-navy px-6 text-sm font-semibold text-navy hover:bg-navy hover:text-ivory"
            >
              Quick Enquiry on WhatsApp
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
