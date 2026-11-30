"use client";

import { useSyncExternalStore } from "react";
import { BagIcon, MapPinIcon, SearchIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function HeaderLocationButton({
  compact = false,
  fullWidth = false,
}: {
  compact?: boolean;
  fullWidth?: boolean;
}) {
  const { selectedLocation, setLocationModalOpen } = useStorefront();
  const hydrated = useIsHydrated();
  const loc = hydrated ? selectedLocation : null;
  const displayLabel = loc
    ? `${loc.pincode || loc.label.split(",")[0]}`
    : fullWidth
      ? "Check Delivery Pincode or Shop Pickup"
      : "Delivery Pincode";

  if (fullWidth) {
    return (
      <button
        type="button"
        onClick={() => setLocationModalOpen(true)}
        className="flex w-full items-center justify-between gap-2 py-2 text-left text-xs text-ivory/95"
        aria-label={
          loc
            ? `Change location, currently ${loc.label}`
            : "Select delivery pincode or nearby shop"
        }
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <MapPinIcon className="size-3.5 shrink-0 text-gold" />
          <span className="truncate font-medium">
            {loc ? (
              <>
                <span className="text-ivory/75">
                  {loc.mode === "pickup" ? "Pickup: " : "Deliver to: "}
                </span>
                <span className="font-semibold text-white">{loc.label}</span>
              </>
            ) : (
              displayLabel
            )}
          </span>
        </span>
        <span className="shrink-0 text-[11px] font-semibold text-gold uppercase">
          {loc ? "Change" : "Set"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLocationModalOpen(true)}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-ivory transition-colors hover:border-gold hover:text-gold"
      aria-label={
        loc
          ? `Change location, currently ${loc.label}`
          : "Select delivery pincode or nearby shop"
      }
      title={
        loc
          ? `${loc.mode === "pickup" ? "Pickup: " : "Delivering: "}${loc.label}`
          : "Search by pincode or find nearby shops"
      }
    >
      <MapPinIcon className="size-3.5 shrink-0 text-gold" />
      <span className={compact ? "hidden sm:inline" : "inline"}>{displayLabel}</span>
    </button>
  );
}

export function HeaderSearchButton() {
  const { setSearchOpen } = useStorefront();

  return (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      aria-label="Search cakes, cheesecakes, and pastries"
      title="Search BAKINFY menu"
      className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-ivory transition-colors hover:border-gold hover:text-gold sm:h-10 sm:px-3.5"
    >
      <SearchIcon className="size-4 shrink-0" />
      <span className="hidden lg:inline text-ivory/80">Search cakes…</span>
    </button>
  );
}

export function HeaderBagButton() {
  const { totalBagCount, setBagOpen } = useStorefront();
  const hydrated = useIsHydrated();
  const count = hydrated ? totalBagCount : 0;

  return (
    <button
      type="button"
      onClick={() => setBagOpen(true)}
      aria-label={`Open order bag (${count} items)`}
      className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-ivory transition-colors hover:border-gold sm:min-h-10 sm:px-3"
    >
      <BagIcon className="size-4 shrink-0 text-gold" />
      <span className="inline-flex min-w-3.5 items-center justify-center text-xs font-semibold text-ivory">
        {count}
      </span>
    </button>
  );
}
