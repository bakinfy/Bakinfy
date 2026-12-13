"use client";

import { useSyncExternalStore } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { MapPinIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

/**
 * Shared live location & fee status strip reused across Homepage and /shop.
 */
export function LocationAvailabilityBar({ className = "" }: { className?: string }) {
  const { selectedLocation, setLocationModalOpen } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const loc = hydrated ? selectedLocation : null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs shadow-2xs ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <MapPinIcon className="size-4 shrink-0 text-caramel" />
        {loc ? (
          <p className="truncate font-medium text-navy">
            {loc.mode === "pickup" ? (
              <>
                Pickup at <strong>{loc.label}</strong>{" "}
                <span className="text-emerald-700">· ₹0 Same-Day</span>
              </>
            ) : (
              <>
                Delivering to{" "}
                <strong>
                  {loc.label}
                  {loc.pincode ? ` (${loc.pincode})` : ""}
                </strong>{" "}
                <span className="text-emerald-700">
                  ·{" "}
                  {loc.deliveryFeePaise === 0
                    ? "Free Delivery"
                    : typeof loc.deliveryFeePaise === "number"
                      ? `${formatInrFromPaise(loc.deliveryFeePaise)} Delivery`
                      : "Available"}{" "}
                  · Fresh Today
                </span>
              </>
            )}
          </p>
        ) : (
          <p className="text-cocoa leading-snug">
            <span className="sm:hidden">Set pincode or pickup for delivery slots.</span>
            <span className="hidden sm:inline">
              Select your pincode or shop pickup for delivery fees &amp; today&apos;s slots.
            </span>
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => setLocationModalOpen(true)}
        className="shrink-0 font-semibold text-navy underline hover:text-caramel"
      >
        {loc ? "Change" : "Set Location"}
      </button>
    </div>
  );
}
