"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { ArrowRightIcon, CloseIcon, MapPinIcon, SearchIcon } from "./icons";
import type {
  ServiceabilitySearchResponse,
  UnifiedLocationSuggestion,
} from "./location-search-box";
import { toSelectedLocation } from "./location-search-box";
import { useStorefront } from "./storefront-provider";

export function LocationsFinderClient() {
  const router = useRouter();
  const { setSelectedLocation } = useStorefront();
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ServiceabilitySearchResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      fetch(`/api/serviceability?q=${encodeURIComponent(query)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: { data?: ServiceabilitySearchResponse } | null) => {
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
      window.clearTimeout(timer);
    };
  }, [query]);

  const trimmed = query.trim();
  const isSearchActive = trimmed.length >= 2;
  const suggestions: UnifiedLocationSuggestion[] = data?.suggestions ?? [];
  const displayedSuggestions = isSearchActive
    ? suggestions.slice(0, 12)
    : suggestions.filter((item) => item.mode === "pickup");

  const handleSelect = (item: UnifiedLocationSuggestion) => {
    setSelectedLocation(toSelectedLocation(item));
    router.push("/shop");
  };

  return (
    <div className="mt-8 space-y-6">
      {/* Unified Search Bar — single Bakingo-style search */}
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft sm:p-5">
        <div className="relative flex items-center">
          <SearchIcon className="pointer-events-none absolute left-4 size-4 text-cocoa" />
          <input
            type="text"
            inputMode="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for area/locality/pincode"
            aria-label="Search for area, locality, or pincode"
            className="min-h-12 w-full rounded-xl border border-border bg-background pl-11 pr-11 text-sm text-navy placeholder:text-cocoa/70 focus:border-navy focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear location search"
              className="absolute right-3 inline-flex size-7 items-center justify-center rounded-full bg-navy/10 text-navy transition-colors hover:bg-navy hover:text-ivory"
            >
              <CloseIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Single unified list: pickup shops by default; delivery pincodes only on search */}
      {!isSearchActive && data && data.expansion.activePincodesCount > 0 ? (
        <p className="mb-4 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-cocoa">
          Showing published pickup shops below. Home delivery covers{" "}
          <span className="font-semibold text-navy">
            {data.expansion.activePincodesCount}
          </span>{" "}
          pincode{data.expansion.activePincodesCount === 1 ? "" : "s"} &mdash;
          type your 6-digit pincode or locality above to check availability and
          fee.
        </p>
      ) : null}
      {loading && !data ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
          Checking available locations…
        </div>
      ) : displayedSuggestions.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <h2 className="font-display text-2xl font-medium text-navy">
            {isSearchActive
              ? `Currently not available at "${trimmed}"`
              : data && data.expansion.activePincodesCount > 0
                ? `Home delivery covers ${data.expansion.activePincodesCount} pincode${data.expansion.activePincodesCount === 1 ? "" : "s"}`
                : "No locations published yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-cocoa">
            {isSearchActive
              ? "Try a nearby pincode or locality, or reach out for custom celebration orders."
              : data && data.expansion.activePincodesCount > 0
                ? "Enter your 6-digit pincode or locality in the search box above to verify delivery availability and charges."
                : "Locations published from Admin appear right here automatically."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {isSearchActive ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="inline-flex min-h-11 items-center rounded-full border border-navy px-5 py-2 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:bg-navy hover:text-ivory"
              >
                Change Location
              </button>
            ) : null}
            <Link
              href="/shop"
              className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-primary-foreground uppercase"
            >
              <span>Explore Menu</span>
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {displayedSuggestions.map((item) => {
            const feeBadge =
              item.mode === "pickup"
                ? "Shop Pickup · ₹0"
                : item.deliveryFeePaise === 0
                  ? "Home Delivery · Free"
                  : `Home Delivery · ${formatInrFromPaise(item.deliveryFeePaise)}`;

            return (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-navy">
                      <MapPinIcon className="size-3.5 text-caramel" />
                      {feeBadge}
                    </span>
                    {item.pincode ? (
                      <span className="rounded-sm bg-gold/25 px-2.5 py-0.5 font-mono text-xs font-semibold text-navy">
                        {item.pincode}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-3 font-display text-2xl font-medium text-navy">
                    {item.primaryLabel}
                  </h2>
                  <p className="mt-1 text-sm text-cocoa">{item.secondaryLabel}</p>
                  {item.outletAddress ? (
                    <p className="mt-1 text-xs text-cocoa/85">
                      {item.outletAddress}
                      {item.hoursLabel ? ` · ${item.hoursLabel}` : ""}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="bakinfy-pressable inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold tracking-[0.1em] text-primary-foreground uppercase"
                  >
                    <span>
                      {item.mode === "pickup"
                        ? "Select Shop (Pickup ₹0)"
                        : "Deliver Here"}
                    </span>
                    <ArrowRightIcon className="size-3.5" />
                  </button>
                  {item.mapsUrl ? (
                    <a
                      href={item.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:border-gold"
                    >
                      Open in Maps
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
