"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { BagIcon, ChevronDownIcon, MapPinIcon, SearchIcon } from "./icons";
import { useStorefront, useStorefrontUi } from "./storefront-provider";

const HEADER_SEARCH_PROMPTS = [
  'Search "Chocolate"',
  'Search "Cheesecake"',
  'Search "Pastries"',
  'Search "Red Velvet"',
] as const;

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
    ? loc.pincode
      ? `${loc.label.split(",")[0]}, ${loc.pincode}`
      : loc.label
    : "Delivering To";
  const deliveryBadge = loc
    ? loc.mode === "pickup"
      ? "Pickup ₹0"
      : loc.deliveryFeePaise === 0
        ? "Free Delivery"
        : typeof loc.deliveryFeePaise === "number"
          ? `${formatInrFromPaise(loc.deliveryFeePaise)} Delivery`
          : "Home Delivery"
    : null;

  if (fullWidth) {
    return (
      <button
        type="button"
        onClick={() => setLocationModalOpen(true)}
        className="flex min-h-9 w-full items-center justify-between gap-2 py-1 text-left text-xs text-ivory/95"
        aria-label={
          loc
            ? `Change location, currently ${loc.label}`
            : "Enter delivery location"
        }
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <MapPinIcon className="size-3.5 shrink-0 text-gold" />
          <span className="truncate font-medium">
            {loc ? (
              <>
                <span className="text-ivory/75">
                  {loc.mode === "pickup" ? "Pickup: " : "Delivering To: "}
                </span>
                <span className="font-semibold text-white">{displayLabel}</span>
                {deliveryBadge ? (
                  <span className="ml-1.5 rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
                    {deliveryBadge}
                  </span>
                ) : null}
              </>
            ) : (
              "Delivering To"
            )}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-gold uppercase">
          <span>{loc ? "Change" : "Select"}</span>
          <ChevronDownIcon className="size-3.5" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLocationModalOpen(true)}
      className="inline-flex min-h-10 max-w-[230px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-ivory transition-colors hover:border-gold hover:text-gold"
      aria-label={
        loc
          ? `Change location, currently ${loc.label}`
          : "Enter delivery location"
      }
      title={
        loc
          ? `${loc.mode === "pickup" ? "Pickup: " : "Delivering To: "}${loc.label} (${deliveryBadge})`
          : "Enter delivery location"
      }
    >
      <MapPinIcon className="size-3.5 shrink-0 text-gold" />
      <span
        className={`truncate ${compact ? "hidden sm:inline" : "inline"}`}
      >
        {displayLabel}
      </span>
      <ChevronDownIcon className="hidden size-3.5 shrink-0 opacity-80 sm:inline" />
    </button>
  );
}

export function HeaderSearchButton() {
  const { setSearchOpen } = useStorefrontUi();
  const [promptIdx, setPromptIdx] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    let id: number | null = null;
    const syncTimer = () => {
      if (id !== null) {
        window.clearInterval(id);
        id = null;
      }
      if (mq.matches && !document.hidden) {
        id = window.setInterval(() => {
          setPromptIdx((prev) => (prev + 1) % HEADER_SEARCH_PROMPTS.length);
        }, 3200);
      }
    };
    syncTimer();
    mq.addEventListener("change", syncTimer);
    document.addEventListener("visibilitychange", syncTimer);
    return () => {
      if (id !== null) window.clearInterval(id);
      mq.removeEventListener("change", syncTimer);
      document.removeEventListener("visibilitychange", syncTimer);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      aria-label="Search cakes, cheesecakes, and pastries"
      title="Search BAKINFY menu"
      className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md px-2 text-xs font-medium text-ivory/90 transition-colors hover:text-gold"
    >
      <SearchIcon className="size-[19px] shrink-0" />
      <span className="hidden text-left text-[11px] font-medium tracking-[0.06em] text-ivory/70 whitespace-nowrap xl:inline xl:min-w-[132px]">
        {HEADER_SEARCH_PROMPTS[promptIdx]}
      </span>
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
      aria-label={`Open cart (${count} ${count === 1 ? "item" : "items"})`}
      className="relative inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-md px-2 text-xs font-medium text-ivory/90 transition-colors hover:text-gold"
    >
      <BagIcon className="size-[19px] shrink-0 text-gold" />
      <span className="inline-flex min-w-3.5 items-center justify-center text-[11px] font-semibold text-ivory tabular-nums">
        {count}
      </span>
    </button>
  );
}
