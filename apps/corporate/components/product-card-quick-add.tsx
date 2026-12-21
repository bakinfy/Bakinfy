"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  getDefaultVariant,
  type CatalogueVariant,
} from "../lib/catalogue-data";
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
    () => getDefaultVariant(variants)?.id ?? "",
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ??
    getDefaultVariant(variants);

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
                className={`min-h-6.5 rounded-md border px-1.5 py-0.5 text-[10px] tracking-[-0.01em] whitespace-nowrap transition-colors sm:min-h-8 sm:px-2.5 sm:py-1 sm:text-xs ${
                  isSelected
                    ? "border-navy bg-navy font-semibold text-ivory"
                    : "border-border bg-background font-medium text-navy hover:border-navy/45"
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mb-2 flex min-h-6.5 items-center sm:min-h-8">
          <span className="truncate text-[10px] font-medium tracking-[0.02em] text-cocoa sm:text-xs">
            {activeVariant.packDetail || "Single Serve"} · 100% Eggless
          </span>
        </div>
      )}

      <div className="flex min-h-9 items-center justify-between gap-1.5 sm:min-h-11 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[14px] font-bold leading-tight tracking-[-0.02em] text-navy tabular-nums sm:text-[19px]">
            {formatInrFromPaise(activeVariant.amountPaise)}
          </p>
          <p className="mt-0.5 truncate text-[10px] font-medium leading-tight text-cocoa sm:text-xs">
            {variants.length > 1
              ? activeVariant.packDetail
              : activeVariant.label}
          </p>
        </div>

        {quantity > 0 && matchingItem ? (
          <div className="shrink-0">
            <div
              className="inline-flex h-7.5 items-center rounded-full border border-navy bg-navy text-[10px] font-semibold text-ivory shadow-soft sm:h-10 sm:text-xs"
              aria-label={`Quantity in cart for ${title} (${activeVariant.label})`}
            >
              <button
                type="button"
                onClick={() => updateBagQuantity(matchingItem.key, -1)}
                aria-label={`Decrease quantity of ${title} (${activeVariant.label})`}
                className="inline-flex size-7.5 items-center justify-center rounded-l-full text-xs font-bold hover:bg-white/10 sm:size-10 sm:text-sm"
              >
                −
              </button>
              <span className="min-w-3.5 text-center font-mono text-[10px] sm:min-w-5 sm:text-xs">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => updateBagQuantity(matchingItem.key, 1)}
                aria-label={`Increase quantity of ${title} (${activeVariant.label})`}
                className="inline-flex size-7.5 items-center justify-center rounded-r-full text-xs font-bold hover:bg-white/10 sm:size-10 sm:text-sm"
              >
                +
              </button>
            </div>
            <span aria-live="polite" className="sr-only">
              {justAdded ? `${title} added to cart` : `${quantity} in cart`}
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
            aria-label={`Add ${title} (${activeVariant.label}) to cart`}
            className="bakinfy-pressable inline-flex h-7.5 shrink-0 items-center gap-0.5 rounded-full border border-navy bg-primary px-2.5 text-[10px] font-semibold tracking-[0.04em] whitespace-nowrap text-primary-foreground uppercase shadow-soft sm:h-10 sm:px-4 sm:text-xs sm:tracking-[0.08em]"
          >
            <span>+ Add</span>
          </button>
        )}
      </div>
    </div>
  );
}
