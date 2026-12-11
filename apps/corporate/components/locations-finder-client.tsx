"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  ArrowRightIcon,
  CloseIcon,
  CrosshairIcon,
  MapPinIcon,
  SearchIcon,
} from "./icons";
import type {
  ExternalPlaceSearchResponse,
  ExternalPlaceSuggestion,
  ServiceabilitySearchResponse,
  UnifiedLocationSuggestion,
} from "./location-search-box";
import {
  detectCurrentPincode,
  fetchExternalPlaceSuggestions,
  resolveExternalPlaceToSelectedLocation,
  toSelectedLocation,
} from "./location-search-box";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import { useStorefront } from "./storefront-provider";

export function LocationsFinderClient() {
  const router = useRouter();
  const { setSelectedLocation } = useStorefront();
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ServiceabilitySearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [placeData, setPlaceData] =
    useState<ExternalPlaceSearchResponse | null>(null);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [unavailablePlaceLabel, setUnavailablePlaceLabel] = useState("");
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");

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
  const isExactPincodeQuery = /^\d{6}$/.test(trimmed);
  const isPlaceAutocompleteEligible =
    trimmed.length >= 3 && !/^\d+$/.test(trimmed);

  useEffect(() => {
    if (!isPlaceAutocompleteEligible) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setLoadingPlaces(true);
      void fetchExternalPlaceSuggestions(trimmed)
        .then((res) => {
          if (!active) return;
          setPlaceData(res);
          setLoadingPlaces(false);
        })
        .catch(() => {
          if (active) setLoadingPlaces(false);
        });
    }, 260);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isPlaceAutocompleteEligible, trimmed]);

  const suggestions: UnifiedLocationSuggestion[] = data?.suggestions ?? [];
  const displayedSuggestions = isSearchActive
    ? isExactPincodeQuery
      ? suggestions
      : suggestions.slice(0, 24)
    : suggestions.filter((item) => item.mode === "pickup");
  const exactPinLocalitiesCount = isExactPincodeQuery
    ? suggestions.filter(
        (item) => item.mode === "delivery" && item.pincode === trimmed,
      ).length
    : 0;
  const localPinsAndNames = new Set(
    displayedSuggestions.map(
      (s) => `${s.primaryLabel.toLowerCase()}::${s.pincode}`,
    ),
  );
  const externalPlaces = isPlaceAutocompleteEligible
    ? (placeData?.suggestions ?? [])
        .filter(
          (p) =>
            !localPinsAndNames.has(
              `${p.primaryLabel.toLowerCase()}::${p.pincode}`,
            ),
        )
        .slice(0, 6)
    : [];

  const handleSelect = (item: UnifiedLocationSuggestion) => {
    setSelectedLocation(toSelectedLocation(item));
    router.push("/shop");
  };

  const handleSelectExternalPlace = async (place: ExternalPlaceSuggestion) => {
    setResolvingId(place.id);
    setUnavailablePlaceLabel("");
    const result = await resolveExternalPlaceToSelectedLocation(place);
    setResolvingId(null);
    if (result.ok === true) {
      setSelectedLocation(result.selected);
      router.push("/shop");
    } else if (result.ok === "choose_locality") {
      setQuery(result.pincode);
    } else {
      setUnavailablePlaceLabel(result.labelWithPin);
    }
  };

  const handleGpsDetect = async () => {
    setDetectingGps(true);
    setGpsError("");
    setUnavailablePlaceLabel("");
    const res = await detectCurrentPincode();
    setDetectingGps(false);
    if (!res.ok) {
      setGpsError(res.message);
      return;
    }
    setQuery(res.pincode || res.locality);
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
            onChange={(e) => {
              setQuery(e.target.value);
              setUnavailablePlaceLabel("");
            }}
            placeholder="Search street, landmark, locality or pincode"
            aria-label="Search for street, landmark, locality, or pincode"
            className="min-h-12 w-full rounded-xl border border-border bg-background pl-11 pr-11 text-sm text-navy placeholder:text-cocoa/70 focus:border-navy focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setUnavailablePlaceLabel("");
              }}
              aria-label="Clear location search"
              className="absolute right-3 inline-flex size-7 items-center justify-center rounded-full bg-navy/10 text-navy transition-colors hover:bg-navy hover:text-ivory"
            >
              <CloseIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => void handleGpsDetect()}
            disabled={detectingGps}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-caramel disabled:opacity-60"
          >
            <CrosshairIcon
              className={`size-3.5 text-caramel ${detectingGps ? "animate-spin" : ""}`}
            />
            <span>
              {detectingGps ? "Detecting pincode…" : "Use my current location"}
            </span>
          </button>
          {externalPlaces.length > 0 && placeData ? (
            <span className="text-[11px] text-cocoa">
              {placeData.source === "google"
                ? "Powered by Google"
                : "Address search · OpenStreetMap"}
            </span>
          ) : null}
        </div>
        {gpsError ? (
          <p className="mt-2 text-xs text-red-700" role="status">
            {gpsError}
          </p>
        ) : null}
        {unavailablePlaceLabel ? (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs text-red-700">
            <span>
              Currently not available at &ldquo;{unavailablePlaceLabel}&rdquo;.
            </span>
            <a
              href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(`Hi BAKINFY, can you deliver to "${unavailablePlaceLabel}"?`)}`}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-emerald-800 underline hover:text-emerald-950"
            >
              Ask on WhatsApp
            </a>
          </div>
        ) : null}
      </div>

      {/* Single unified list: pickup shops by default; delivery pincodes only on search */}
      {!isSearchActive && data && data.expansion.activePincodesCount > 0 ? (
        <p className="mb-4 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-cocoa">
          Showing published pickup shops below. Home delivery covers{" "}
          <span className="font-semibold text-navy">
            {data.expansion.activePincodesCount}
          </span>{" "}
          localities &mdash;
          type your 6-digit pincode or village name above to see all matching delivery areas.
        </p>
      ) : isExactPincodeQuery && exactPinLocalitiesCount > 1 ? (
        <p className="mb-4 rounded-xl border border-emerald-600/30 bg-emerald-50/60 px-4 py-3 text-xs font-medium text-emerald-900">
          Showing all <strong>{exactPinLocalitiesCount}</strong> localities / villages covered under pincode{" "}
          <strong className="font-mono">{trimmed}</strong> — select yours below.
        </p>
      ) : null}
      {loading && !data ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
          Checking available locations…
        </div>
      ) : displayedSuggestions.length === 0 && externalPlaces.length === 0 && !loadingPlaces ? (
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

          {externalPlaces.map((place) => {
            const feeBadge =
              place.serviceable === true && place.matchedArea
                ? place.matchedArea.deliveryFeePaise === 0
                  ? "Home Delivery · Free"
                  : `Home Delivery · ${formatInrFromPaise(place.matchedArea.deliveryFeePaise)}`
                : place.serviceable === false
                  ? "Not Serviceable Yet"
                  : "Check Availability";

            return (
              <li
                key={place.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-navy">
                      <MapPinIcon className="size-3.5 text-cocoa" />
                      {feeBadge}
                    </span>
                    {place.pincode ? (
                      <span className="rounded-sm bg-gold/25 px-2.5 py-0.5 font-mono text-xs font-semibold text-navy">
                        {place.pincode}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-medium text-navy">
                    {place.primaryLabel}
                  </h2>
                  <p className="mt-1 text-sm text-cocoa">{place.secondaryLabel}</p>
                </div>

                <div>
                  <button
                    type="button"
                    disabled={resolvingId === place.id}
                    onClick={() => void handleSelectExternalPlace(place)}
                    className="bakinfy-pressable inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold tracking-[0.1em] text-primary-foreground uppercase disabled:opacity-60"
                  >
                    <span>
                      {resolvingId === place.id
                        ? "Checking…"
                        : place.serviceable === true
                          ? "Deliver Here"
                          : "Check Delivery"}
                    </span>
                    <ArrowRightIcon className="size-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
