"use client";

import { useSyncExternalStore } from "react";
import { BagIcon, MapPinIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function HeaderLocationButton({ compact = false }: { compact?: boolean }) {
  const { selectedLocation, setLocationModalOpen } = useStorefront();
  const hydrated = useIsHydrated();
  const loc = hydrated ? selectedLocation : null;
  const displayLabel = loc
    ? `${loc.pincode || loc.label.split(",")[0]}`
    : "Select Pincode";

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

export function HeaderBagButton() {
  const { totalBagCount, setBagOpen } = useStorefront();
  const hydrated = useIsHydrated();
  const count = hydrated ? totalBagCount : 0;

  return (
    <button
      type="button"
      onClick={() => setBagOpen(true)}
      aria-label={`Open order bag (${count} items)`}
      className="relative inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-ivory transition-colors hover:border-gold"
    >
      <BagIcon className="size-4 shrink-0 text-gold" />
      <span className="inline-flex min-w-4 items-center justify-center text-xs font-semibold text-ivory">
        {count}
      </span>
    </button>
  );
}
