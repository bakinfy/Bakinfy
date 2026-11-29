import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { LocationsFinderClient } from "../../components/locations-finder-client";

export const metadata: Metadata = {
  title: "Our Locations & Serviceable Pincodes",
  description:
    "Search BAKINFY serviceable delivery pincodes and nearby 100% eggless bakery outlets.",
  alternates: {
    canonical: "/locations",
  },
};

export default function LocationsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Locations" }]}
      />

      <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
            Pincode Coverage &amp; Bakery Shops
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-6xl">
            Locations &amp; Nearby Shops
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cocoa sm:text-base">
            Enter your 6-digit pincode to check home delivery availability or choose a nearby BAKINFY shop for pickup.
          </p>
        </div>

        <Link
          href="/custom-cakes"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-navy px-5 py-2 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:bg-navy hover:text-ivory"
        >
          Custom Cake Enquiry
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
