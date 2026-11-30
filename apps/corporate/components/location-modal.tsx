"use client";

import { useEffect } from "react";
import { CloseIcon, MapPinIcon } from "./icons";
import { LocationSearchBox } from "./location-search-box";
import { useStorefront } from "./storefront-provider";

export function LocationModal() {
  const { isLocationModalOpen, setLocationModalOpen } = useStorefront();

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

  if (!isLocationModalOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-navy/40 px-4 pt-16 backdrop-blur-xs sm:items-center sm:pt-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setLocationModalOpen(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Enter Delivery Location"
        className="bakinfy-glass-enter w-full max-w-[502px] overflow-hidden rounded-2xl border border-border bg-surface shadow-lifted"
      >
        {/* Bakingo-style clean header band */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-gold/25 text-navy">
              <MapPinIcon className="size-4.5 text-navy" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-navy sm:text-2xl">
                Enter Delivery Location
              </h2>
              <p className="text-xs text-cocoa">
                Search by pincode, locality, or city
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close location selector"
            onClick={() => setLocationModalOpen(false)}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-navy transition-colors hover:border-gold"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        {/* Single unified search box + single autocomplete list */}
        <div className="p-5">
          <LocationSearchBox
            variant="modal"
            autoFocus
            onSelectLocation={() => setLocationModalOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
