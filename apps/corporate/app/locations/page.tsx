import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { JsonLd } from "../../components/json-ld";
import { LocationsFinderClient } from "../../components/locations-finder-client";
import {
  fetchLiveDeliverySummary,
  fetchLiveInvoiceProfile,
} from "../../lib/live-catalogue";
import { buildBakeryLocalBusinessJsonLd } from "../../lib/seo-schema";

export const metadata: Metadata = {
  title: "Locations, Serviceable Pincodes & Nearby Bakery Outlets | BAKINFY India",
  description:
    "Check BAKINFY cake delivery pincodes, delivery slots, and published 100% eggless bakery outlets in Varanasi and expanding cities across India.",
  alternates: {
    canonical: "/locations",
  },
};

async function LocationsJsonLd() {
  const [profile, delivery] = await Promise.all([
    fetchLiveInvoiceProfile(),
    fetchLiveDeliverySummary(),
  ]);
  return (
    <JsonLd
      data={buildBakeryLocalBusinessJsonLd({
        profile,
        areas: delivery.areas,
        outlets: delivery.outlets,
      })}
    />
  );
}

export default function LocationsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={null}>
        <LocationsJsonLd />
      </Suspense>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Locations" }]}
      />

      <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-6xl">
            Locations &amp; Nearby Shops
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cocoa sm:text-base">
            Enter your 6-digit pincode to check home delivery availability or choose a nearby BAKINFY shop for pickup.
          </p>
        </div>

        <Link
          href="/custom-cakes"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-navy px-5 py-2 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
        >
          Custom cake enquiry
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="mt-10 rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
            Loading pincodes &amp; shops…
          </div>
        }
      >
        <LocationsFinderClient />
      </Suspense>
    </div>
  );
}
