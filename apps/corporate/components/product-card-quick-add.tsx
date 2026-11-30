"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import type { CatalogueVariant } from "../lib/catalogue-data";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

export function ProductCardQuickAdd({
  slug,
  title,
  imageSrc,
  variants,
}: {
  slug: string;
  title: string;
  imageSrc: string;
  variants: readonly CatalogueVariant[];
}) {
  const { bagItems, addToBag, updateBagQuantity } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id ?? "",
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  if (!activeVariant) {
    return null;
  }

  const matchingItem = hydrated
    ? bagItems.find(
        (item) =>
          item.slug === slug &&
          item.variantId === activeVariant.id &&
          !item.cakeMessage,
      )
    : undefined;
  const quantity = matchingItem?.quantity ?? 0;

  return (
    <div className="mt-2 border-t border-border pt-2 sm:mt-3.5 sm:pt-3">
      {variants.length > 1 ? (
        <div
          role="group"
          aria-label={`Choose weight or size for ${title}`}
          className="mb-2 flex flex-wrap gap-1"
        >
          {variants.map((variant) => {
            const isSelected = variant.id === activeVariant.id;
            return (
              <button
                key={variant.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedVariantId(variant.id)}
                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors sm:px-2 sm:text-[11px] ${
                  isSelected
                    ? "border-navy bg-navy text-ivory"
                    : "border-border bg-background text-navy hover:border-gold"
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-1.5 sm:gap-3">
        <div className="min-w-0">
          <p className="font-display text-base font-semibold leading-tight text-navy sm:text-xl">
            {formatInrFromPaise(activeVariant.amountPaise)}
          </p>
          <p className="truncate text-[10px] text-cocoa sm:text-xs">
            <span>{activeVariant.label}</span>
            <span className="hidden sm:inline"> · {activeVariant.packDetail}</span>
          </p>
        </div>

        {quantity > 0 && matchingItem ? (
          <div className="flex flex-col items-end gap-0.5">
            <div
              className="inline-flex h-8 items-center rounded-full border border-navy bg-navy text-[11px] font-semibold text-ivory shadow-soft sm:min-h-10 sm:text-xs"
              aria-label={`Quantity in bag for ${title} (${activeVariant.label})`}
            >
              <button
                type="button"
                onClick={() => updateBagQuantity(matchingItem.key, -1)}
                aria-label={`Decrease quantity of ${title} (${activeVariant.label})`}
                className="inline-flex size-8 items-center justify-center rounded-l-full text-xs font-bold hover:bg-white/10 sm:size-10 sm:text-sm"
              >
                −
              </button>
              <span className="min-w-4 text-center font-mono text-[11px] sm:min-w-5 sm:text-xs">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => updateBagQuantity(matchingItem.key, 1)}
                aria-label={`Increase quantity of ${title} (${activeVariant.label})`}
                className="inline-flex size-8 items-center justify-center rounded-r-full text-xs font-bold hover:bg-white/10 sm:size-10 sm:text-sm"
              >
                +
              </button>
            </div>
            <span
              aria-live="polite"
              className="text-[9px] font-semibold text-emerald-700 uppercase sm:text-[10px]"
            >
              {justAdded ? "Added ✓" : "In Bag ✓"}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              addToBag(
                {
                  slug,
                  title,
                  imageSrc,
                  variantId: activeVariant.id,
                  variantLabel: activeVariant.label,
                  packDetail: activeVariant.packDetail,
                  unitPricePaise: activeVariant.amountPaise,
                },
                1,
                false,
              );
              setJustAdded(true);
            }}
            aria-label={`Add ${title} (${activeVariant.label}) to bag`}
            className="bakinfy-pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-navy bg-primary px-2.5 text-[11px] font-semibold tracking-[0.06em] text-primary-foreground uppercase shadow-soft sm:min-h-10 sm:px-4 sm:text-xs sm:tracking-[0.08em]"
          >
            <span>+ Add</span>
          </button>
        )}
      </div>
    </div>
  );
}
