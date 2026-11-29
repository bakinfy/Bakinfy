"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { ArrowRightIcon, MapPinIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

interface ServiceabilityArea {
  id: string;
  label: string;
  city?: string;
  pincodePrefix: string;
  deliveryFeePaise: number;
}

interface ServiceabilityOutlet {
  id: string;
  name: string;
  locality: string;
  city: string;
  addressLine: string;
  pincode: string;
  phone: string;
  hoursLabel: string;
  mapsUrl: string;
  outletType: string;
  matchReason?: string;
}

interface ServiceabilityPayload {
  expansion: {
    activePincodesCount: number;
    citiesCount: number;
    publishedOutletsCount: number;
  };
  matchingAreas: ServiceabilityArea[];
  nearbyOutlets: ServiceabilityOutlet[];
}

export function LocationsFinderClient() {
  const router = useRouter();
  const { setSelectedLocation } = useStorefront();
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ServiceabilityPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      fetch(`/api/serviceability?q=${encodeURIComponent(query)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: { data?: ServiceabilityPayload } | null) => {
          if (!active) return;
          if (json?.data) setData(json.data);
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="mt-8 space-y-8">
      {/* Pincode & Nearby Shop Search Bar */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-cocoa uppercase">
              Live Pincode &amp; Branch Lookup
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium text-navy">
              Search by Pincode, Locality, or City
            </h2>
          </div>
          {data ? (
            <p className="text-xs font-semibold text-navy">
              {data.expansion.activePincodesCount} Active Pincodes ·{" "}
              {data.expansion.citiesCount} Cities ·{" "}
              {data.expansion.publishedOutletsCount} Shops
            </p>
          ) : null}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter your 6-digit pincode (e.g. 221005) or area..."
          aria-label="Search serviceable pincode or nearby BAKINFY shop"
          className="mt-4 min-h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-navy placeholder:text-cocoa/70"
        />

        {data && data.matchingAreas.length > 0 ? (
          <div className="mt-5">
            <p className="text-xs font-semibold text-cocoa uppercase">
              Home Delivery Pincodes ({data.matchingAreas.length})
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {data.matchingAreas.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => {
                    setSelectedLocation({
                      mode: "delivery",
                      label: area.city ? `${area.label}, ${area.city}` : area.label,
                      pincode: area.pincodePrefix,
                      areaId: area.id,
                      deliveryFeePaise: area.deliveryFeePaise,
                    });
                    router.push("/shop");
                  }}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-xs font-semibold text-navy transition-colors hover:border-gold"
                >
                  <MapPinIcon className="size-3.5 text-caramel" />
                  <span>
                    {area.label} ({area.pincodePrefix}) ·{" "}
                    {area.deliveryFeePaise === 0
                      ? "Free Delivery"
                      : `${formatInrFromPaise(area.deliveryFeePaise)} delivery`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : !loading && query.trim() ? (
          <p className="mt-4 rounded-xl border border-border bg-background p-4 text-xs text-cocoa">
            Home delivery is not yet configured for &ldquo;{query.trim()}&rdquo;. Check nearby shops below for pickup or contact us for custom orders.
          </p>
        ) : null}
      </section>

      {/* Published Shops Grid */}
      {loading ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
          Checking Admin-published outlets &amp; serviceable pincodes…
        </div>
      ) : !data || data.nearbyOutlets.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <h2 className="font-display text-2xl font-medium text-navy">
            No outlets published for this search yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-cocoa">
            {data?.expansion.publishedOutletsCount === 0
              ? "Outlets and serviceable pincodes are managed directly from Admin and will appear here as soon as BAKINFY opens or expands."
              : `No nearby shop matched "${query.trim()}". Clear the search box to see all active locations.`}
          </p>
          <Link
            href="/shop"
            className="bakinfy-pressable mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-primary-foreground uppercase"
          >
            <span>Explore Menu</span>
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {data.nearbyOutlets.map((outlet) => (
            <li
              key={outlet.id}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-surface p-6 shadow-soft"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-navy">
                    <MapPinIcon className="size-3.5 text-caramel" />
                    {outlet.outletType}
                  </span>
                  <span className="rounded-sm bg-gold/25 px-2.5 py-0.5 font-mono text-xs font-semibold text-navy">
                    {outlet.matchReason ?? `${outlet.locality} · ${outlet.pincode}`}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-medium text-navy sm:text-3xl">
                  {outlet.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-cocoa">
                  {outlet.addressLine}, {outlet.locality}, {outlet.city} – {outlet.pincode}
                </p>

                <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-medium text-cocoa">Operating Hours</dt>
                    <dd className="font-semibold text-navy">{outlet.hoursLabel}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-medium text-cocoa">Contact</dt>
                    <dd className="font-semibold text-navy">{outlet.phone}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLocation({
                      mode: "pickup",
                      label: outlet.name,
                      pincode: outlet.pincode,
                      outletId: outlet.id,
                      outletName: outlet.name,
                      outletAddress: `${outlet.addressLine}, ${outlet.locality}`,
                      deliveryFeePaise: 0,
                    });
                    router.push("/shop");
                  }}
                  className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold tracking-[0.1em] text-primary-foreground uppercase"
                >
                  <span>Select Shop (Pickup ₹0)</span>
                  <ArrowRightIcon className="size-3.5" />
                </button>
                {outlet.mapsUrl ? (
                  <a
                    href={outlet.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-5 py-2 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:border-gold"
                  >
                    Open in Maps
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
