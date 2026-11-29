"use client";

import { useEffect, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { CloseIcon, MapPinIcon } from "./icons";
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
  outletType: string;
  matchReason?: string;
}

interface ServiceabilityResponse {
  query: string;
  expansion: {
    activePincodesCount: number;
    citiesCount: number;
    publishedOutletsCount: number;
  };
  matchingAreas: ServiceabilityArea[];
  nearbyOutlets: ServiceabilityOutlet[];
}

export function LocationModal() {
  const {
    selectedLocation,
    setSelectedLocation,
    isLocationModalOpen,
    setLocationModalOpen,
  } = useStorefront();
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ServiceabilityResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLocationModalOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLocationModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isLocationModalOpen, setLocationModalOpen]);

  useEffect(() => {
    if (!isLocationModalOpen) return;
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/serviceability?q=${encodeURIComponent(query)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: { data?: ServiceabilityResponse } | null) => {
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
  }, [isLocationModalOpen, query]);

  if (!isLocationModalOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/35 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setLocationModalOpen(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Pincode and Nearby Shops"
        className="bakinfy-glass-floating bakinfy-glass-enter w-full max-w-lg rounded-2xl border border-white/60 p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-navy">
              Check Pincode &amp; Nearby Shops
            </h2>
            <p className="mt-1 text-xs leading-5 text-cocoa">
              {data
                ? `${data.expansion.activePincodesCount} serviceable pincode(s) · ${data.expansion.publishedOutletsCount} shop(s) live.`
                : "Search by 6-digit pincode, locality, or city."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close location selector"
            onClick={() => setLocationModalOpen(false)}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border text-navy hover:border-gold"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-4">
          <label htmlFor="pincode-location-search" className="sr-only">
            Enter 6-digit pincode, area, or city
          </label>
          <input
            id="pincode-location-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Enter pincode (e.g. 221005), area, or city..."
            className="block min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-navy placeholder:text-cocoa/70"
          />
        </div>

        <div className="mt-4 max-h-80 space-y-5 overflow-y-auto pr-1">
          {loading && !data ? (
            <p className="text-xs text-cocoa">Checking live pincodes &amp; shops…</p>
          ) : null}

          {/* Serviceable Delivery Pincodes */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.1em] text-cocoa uppercase">
              Home Delivery by Pincode
            </p>
            {data && data.matchingAreas.length > 0 ? (
              <ul className="mt-2 flex flex-col gap-2">
                {data.matchingAreas.map((area) => {
                  const isSelected =
                    selectedLocation?.mode === "delivery" &&
                    selectedLocation.areaId === area.id;
                  return (
                    <li key={area.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLocation({
                            mode: "delivery",
                            label: area.city ? `${area.label}, ${area.city}` : area.label,
                            pincode: area.pincodePrefix,
                            areaId: area.id,
                            deliveryFeePaise: area.deliveryFeePaise,
                          });
                          setLocationModalOpen(false);
                        }}
                        className={`flex min-h-11 w-full items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? "border-navy bg-navy font-semibold text-ivory"
                            : "border-border bg-background text-navy hover:border-gold"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <MapPinIcon className="size-4 shrink-0" />
                          <span>
                            {area.label}
                            {area.city ? `, ${area.city}` : ""}{" "}
                            <span className="font-mono text-xs opacity-80">
                              ({area.pincodePrefix})
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold">
                          {area.deliveryFeePaise === 0
                            ? "Free"
                            : formatInrFromPaise(area.deliveryFeePaise)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 rounded-lg border border-border bg-background p-3 text-xs text-cocoa">
                {query.trim()
                  ? `No home-delivery pincode active for "${query.trim()}" yet.`
                  : "No delivery pincodes published by Admin yet."}
              </p>
            )}
          </div>

          {/* Nearby Published Shops (Pickup ₹0) */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.1em] text-cocoa uppercase">
              Nearby BAKINFY Shops (Self-Pickup ₹0)
            </p>
            {data && data.nearbyOutlets.length > 0 ? (
              <ul className="mt-2 flex flex-col gap-2">
                {data.nearbyOutlets.map((outlet) => {
                  const isSelected =
                    selectedLocation?.mode === "pickup" &&
                    selectedLocation.outletId === outlet.id;
                  return (
                    <li key={outlet.id}>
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
                          setLocationModalOpen(false);
                        }}
                        className={`flex w-full flex-col gap-1 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                          isSelected
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-background text-navy hover:border-gold"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{outlet.name}</span>
                          <span
                            className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              isSelected
                                ? "bg-gold text-navy"
                                : "bg-gold/25 text-navy"
                            }`}
                          >
                            {outlet.matchReason ?? outlet.pincode}
                          </span>
                        </div>
                        <p className="text-xs opacity-85">
                          {outlet.addressLine} · {outlet.locality}, {outlet.city} ({outlet.pincode})
                        </p>
                        <p className="text-[11px] opacity-75">
                          Hours: {outlet.hoursLabel} · Select for ₹0 Shop Pickup
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 rounded-lg border border-border bg-background p-3 text-xs text-cocoa">
                {query.trim()
                  ? `No nearby BAKINFY shops published for "${query.trim()}" yet.`
                  : "No outlets published by Admin yet."}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
