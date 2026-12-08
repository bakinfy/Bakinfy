"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import {
  CheckCircleIcon,
  CloseIcon,
  CrosshairIcon,
  MapPinIcon,
  SearchIcon,
} from "./icons";
import {
  useStorefront,
  type SelectedServiceLocation,
} from "./storefront-provider";

export interface UnifiedLocationSuggestion {
  id: string;
  mode: "delivery" | "pickup";
  primaryLabel: string;
  secondaryLabel: string;
  pincode: string;
  areaId?: string;
  outletId?: string;
  outletName?: string;
  outletAddress?: string;
  hoursLabel?: string;
  mapsUrl?: string;
  outletType?: string;
  deliveryFeePaise: number;
  freeAbovePaise?: number | null;
}

export interface ServiceabilitySearchResponse {
  query: string;
  expansion: {
    activePincodesCount: number;
    citiesCount: number;
    publishedOutletsCount: number;
  };
  suggestions?: UnifiedLocationSuggestion[];
}

export function toSelectedLocation(
  item: UnifiedLocationSuggestion,
): SelectedServiceLocation {
  if (item.mode === "delivery") {
    return {
      mode: "delivery",
      label: item.primaryLabel,
      pincode: item.pincode,
      areaId: item.areaId,
      deliveryFeePaise: item.deliveryFeePaise,
      freeAbovePaise: item.freeAbovePaise ?? null,
    };
  }
  return {
    mode: "pickup",
    label: item.primaryLabel,
    pincode: item.pincode,
    outletId: item.outletId,
    outletName: item.outletName ?? item.primaryLabel,
    outletAddress: item.outletAddress,
    deliveryFeePaise: 0,
  };
}

export async function detectCurrentPincode(): Promise<
  | { ok: true; pincode: string; locality: string; city: string }
  | { ok: false; message: string }
> {
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return {
      ok: false,
      message:
        "GPS detection isn’t supported on this browser. Please type your 6-digit pincode.",
    };
  }
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 120_000,
      });
    });
    const res = await fetch(
      `/api/location/reverse?lat=${position.coords.latitude}&lon=${position.coords.longitude}`,
      { cache: "no-store" },
    );
    const json = (await res.json()) as {
      ok?: boolean;
      data?: { pincode?: string; locality?: string; city?: string };
      error?: string;
    };
    const pincode = json.data?.pincode?.trim() ?? "";
    const locality = json.data?.locality?.trim() ?? "";
    const city = json.data?.city?.trim() ?? "";
    if (!res.ok || !json.ok || (!pincode && !locality)) {
      return {
        ok: false,
        message:
          json.error ??
          "Could not resolve your pincode. Please type your 6-digit pincode.",
      };
    }
    return { ok: true, pincode, locality, city };
  } catch (err) {
    const geoErr = err as GeolocationPositionError | undefined;
    if (geoErr?.code === 1) {
      return {
        ok: false,
        message:
          "Location permission was denied. Please enter your 6-digit pincode.",
      };
    }
    return {
      ok: false,
      message:
        "Unable to detect GPS location right now. Please enter your 6-digit pincode.",
    };
  }
}

export function LocationSearchBox({
  variant = "modal",
  autoFocus = false,
  onSelectLocation,
}: {
  variant?: "modal" | "inline";
  autoFocus?: boolean;
  onSelectLocation?: (loc: SelectedServiceLocation) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { selectedLocation, setSelectedLocation } = useStorefront();
  const [query, setQuery] = useState("");
  const [inlineEditing, setInlineEditing] = useState(!selectedLocation);
  const [inlineOpen, setInlineOpen] = useState(false);
  const [data, setData] = useState<ServiceabilitySearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");

  const shouldFetch =
    variant === "modal" || inlineOpen || query.trim().length > 0;

  useEffect(() => {
    if (autoFocus) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [autoFocus]);

  useEffect(() => {
    if (!shouldFetch) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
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
  }, [query, shouldFetch]);

  const trimmed = query.trim();
  const suggestions = data?.suggestions ?? [];
  const visibleSuggestions = suggestions.slice(0, 6);
  const pickupQuickChips = suggestions
    .filter((item) => item.mode === "pickup")
    .slice(0, 4);
  const totalConfigured =
    (data?.expansion.activePincodesCount ?? 0) +
    (data?.expansion.publishedOutletsCount ?? 0);

  const handleSelect = (item: UnifiedLocationSuggestion) => {
    const chosen = toSelectedLocation(item);
    setSelectedLocation(chosen);
    setQuery("");
    setGpsError("");
    setInlineEditing(false);
    setInlineOpen(false);
    onSelectLocation?.(chosen);
  };

  const handleClearAndFocus = () => {
    setQuery("");
    setGpsError("");
    setInlineEditing(true);
    setInlineOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 10);
  };

  const handleDetectCurrentLocation = async () => {
    setDetectingGps(true);
    setGpsError("");
    const result = await detectCurrentPincode();
    if (!result.ok) {
      setGpsError(result.message);
      setDetectingGps(false);
      return;
    }

    const lookupTerm = result.pincode || result.locality;
    try {
      const res = await fetch(
        `/api/serviceability?q=${encodeURIComponent(lookupTerm)}`,
        { cache: "no-store" },
      );
      const json = res.ok
        ? ((await res.json()) as { data?: ServiceabilitySearchResponse })
        : null;
      const matches = json?.data?.suggestions ?? [];
      if (json?.data) {
        setData(json.data);
      }

      if (result.pincode) {
        const exactDeliveryMatches = matches.filter(
          (item) => item.mode === "delivery" && item.pincode === result.pincode,
        );
        if (exactDeliveryMatches.length === 1) {
          handleSelect(exactDeliveryMatches[0]!);
          setDetectingGps(false);
          return;
        }
      }

      setQuery(lookupTerm);
      if (variant === "inline") {
        setInlineEditing(true);
        setInlineOpen(true);
      }
    } catch {
      setQuery(lookupTerm);
    } finally {
      setDetectingGps(false);
    }
  };

  // Inline PDP confirmed view (Bakingo-style green assurance)
  if (variant === "inline" && selectedLocation && !inlineEditing) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-600/35 bg-emerald-50/70 px-3.5 py-2.5 text-sm">
          <span className="flex min-w-0 items-center gap-2 text-emerald-900">
            <CheckCircleIcon className="size-4 shrink-0 text-emerald-700" />
            <span className="truncate font-medium">
              {selectedLocation.label}{" "}
              {selectedLocation.pincode ? `(${selectedLocation.pincode})` : ""}
            </span>
          </span>
          <button
            type="button"
            onClick={handleClearAndFocus}
            className="shrink-0 text-xs font-semibold text-navy underline hover:text-caramel"
          >
            Change
          </button>
        </div>
        <p className="text-xs font-medium text-emerald-700">
          {selectedLocation.mode === "pickup"
            ? "Available for ₹0 self-pickup at this BAKINFY shop."
            : selectedLocation.deliveryFeePaise === 0
              ? "Awesome, we deliver free to this location."
              : `Awesome, we deliver to this location (${formatInrFromPaise(
                  selectedLocation.deliveryFeePaise ?? 0,
                )} delivery).`}
        </p>
      </div>
    );
  }

  const showNotServiceable =
    !loading &&
    data !== null &&
    trimmed.length >= 2 &&
    suggestions.length === 0;

  const showSuggestionsList = trimmed.length >= 2;

  return (
    <div
      className="w-full"
      onBlur={(event) => {
        if (
          variant === "inline" &&
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          setInlineOpen(false);
        }
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Search for area, locality, or pincode
      </label>
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3.5 text-cocoa">
          {variant === "inline" ? (
            <MapPinIcon className="size-4 text-caramel" />
          ) : (
            <SearchIcon className="size-4 text-cocoa" />
          )}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="search"
          autoComplete="off"
          value={query}
          onFocus={() => {
            if (variant === "inline") setInlineOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            if (variant === "inline") {
              setInlineEditing(true);
              setInlineOpen(true);
            }
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || trimmed.length < 2) return;
            const exactPinMatch = /^\d{6}$/.test(trimmed)
              ? suggestions.find((item) => item.pincode === trimmed)
              : undefined;
            const target =
              exactPinMatch ??
              (suggestions.length === 1 ? suggestions[0] : undefined);
            if (target) {
              event.preventDefault();
              handleSelect(target);
            }
          }}
          placeholder="Search for area/locality/pincode"
          className="min-h-11 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-navy placeholder:text-cocoa/70 focus:border-navy focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={handleClearAndFocus}
            aria-label="Clear location search"
            className="absolute right-2.5 inline-flex size-6 items-center justify-center rounded-full bg-navy/10 text-navy transition-colors hover:bg-navy hover:text-ivory"
          >
            <CloseIcon className="size-3.5" />
          </button>
        ) : null}
      </div>

      {/* 1-Tap GPS location auto-detect (matches Zepto / Bakingo) */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => void handleDetectCurrentLocation()}
          disabled={detectingGps}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy transition-colors hover:text-caramel disabled:opacity-60"
        >
          <CrosshairIcon
            className={`size-3.5 text-caramel ${detectingGps ? "animate-spin" : ""}`}
          />
          <span>
            {detectingGps
              ? "Detecting your pincode…"
              : "Use my current location"}
          </span>
        </button>
      </div>

      {gpsError ? (
        <p className="mt-1.5 text-xs text-red-700" role="status">
          {gpsError}
        </p>
      ) : null}

      {/* Prompt until customer types 2+ chars (never dump all pincodes upfront) */}
      {!showSuggestionsList ? (
        variant === "modal" ? (
          <div className="mt-3 space-y-3">
            {selectedLocation ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-600/35 bg-emerald-50/70 px-3.5 py-2.5 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-emerald-900">
                  <CheckCircleIcon className="size-4 shrink-0 text-emerald-700" />
                  <span className="truncate font-medium">
                    Current: {selectedLocation.label}
                    {selectedLocation.pincode ? ` (${selectedLocation.pincode})` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-emerald-800">
                  {selectedLocation.mode === "pickup"
                    ? "₹0 pickup"
                    : selectedLocation.deliveryFeePaise === 0
                      ? "Free delivery"
                      : formatInrFromPaise(selectedLocation.deliveryFeePaise ?? 0)}
                </span>
              </div>
            ) : null}
            {pickupQuickChips.length > 0 ? (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-cocoa uppercase">
                  Or Self-Pickup at a BAKINFY Shop (₹0)
                </p>
                <div className="flex flex-wrap gap-2">
                  {pickupQuickChips.map((shop) => (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => handleSelect(shop)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:border-navy hover:bg-navy hover:text-ivory"
                    >
                      <MapPinIcon className="size-3.5 text-caramel" />
                      <span>{shop.primaryLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <p className="text-xs text-cocoa">
              {!loading && data && totalConfigured === 0
                ? "Delivery locations are currently being updated by our bakery team."
                : "Type your 6-digit pincode or locality name (e.g. 221005 or Lanka) for home delivery."}
            </p>
          </div>
        ) : inlineOpen ? (
          <p className="mt-2 text-xs text-cocoa">
            Type your 6-digit pincode or locality name to check delivery.
          </p>
        ) : null
      ) : loading && !data ? (
        <p className="mt-3 text-xs text-cocoa">Checking serviceable locations…</p>
      ) : showNotServiceable ? (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs text-red-700">
          <span>
            Currently not available at &ldquo;{trimmed}&rdquo;.
          </span>
          <div className="flex items-center gap-3">
            <a
              href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(`Hi BAKINFY, can you deliver to pincode/area "${trimmed}"?`)}`}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-emerald-800 underline hover:text-emerald-950"
            >
              Ask on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleClearAndFocus}
              className="font-semibold underline hover:text-red-900"
            >
              Change location
            </button>
          </div>
        </div>
      ) : suggestions.length > 0 ? (
        <ul
          role="listbox"
          aria-label="Matching delivery and pickup locations"
          className="mt-3 max-h-64 divide-y divide-border overflow-y-auto rounded-xl border border-border bg-background"
        >
          {visibleSuggestions.map((item) => {
            const isSelected =
              (item.mode === "delivery" &&
                selectedLocation?.mode === "delivery" &&
                selectedLocation.areaId === item.areaId) ||
              (item.mode === "pickup" &&
                selectedLocation?.mode === "pickup" &&
                selectedLocation.outletId === item.outletId);

            const feeText =
              item.mode === "pickup"
                ? "Pickup ₹0"
                : item.deliveryFeePaise === 0
                  ? "Free Delivery"
                  : formatInrFromPaise(item.deliveryFeePaise);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(item)}
                  className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors ${
                    isSelected
                      ? "bg-navy text-ivory"
                      : "text-navy hover:bg-surface"
                  }`}
                >
                  <span className="flex min-w-0 items-start gap-2.5">
                    <MapPinIcon
                      className={`mt-0.5 size-4 shrink-0 ${
                        isSelected ? "text-gold" : "text-caramel"
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {item.primaryLabel}
                      </span>
                      <span
                        className={`block truncate text-xs ${
                          isSelected ? "text-ivory/80" : "text-cocoa"
                        }`}
                      >
                        {item.secondaryLabel}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isSelected
                        ? "bg-gold text-navy"
                        : "bg-surface text-navy border border-border"
                    }`}
                  >
                    {feeText}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
