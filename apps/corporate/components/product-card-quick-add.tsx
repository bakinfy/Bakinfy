"use client";

import { useSyncExternalStore } from "react";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

export function ProductCardQuickAdd({
  slug,
  title,
  imageSrc,
  variantId,
  variantLabel,
  packDetail,
  unitPricePaise,
}: {
  slug: string;
  title: string;
  imageSrc: string;
  variantId: string;
  variantLabel: string;
  packDetail: string;
  unitPricePaise: number;
}) {
  const { bagItems, addToBag, updateBagQuantity } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const matchingItem = hydrated
    ? bagItems.find(
        (item) =>
          item.slug === slug && item.variantId === variantId && !item.cakeMessage,
      )
    : undefined;
  const quantity = matchingItem?.quantity ?? 0;

  if (quantity > 0 && matchingItem) {
    return (
      <div className="flex flex-col items-end gap-0.5">
        <div
          className="inline-flex h-8 items-center rounded-full border border-navy bg-navy text-[11px] font-semibold text-ivory shadow-soft sm:min-h-10 sm:text-xs"
          aria-label={`Quantity in bag for ${title}`}
        >
          <button
            type="button"
            onClick={() => updateBagQuantity(matchingItem.key, -1)}
            aria-label={`Decrease quantity of ${title}`}
            className="inline-flex size-8 items-center justify-center rounded-l-full text-xs font-bold hover:bg-white/10 sm:size-10 sm:text-sm"
          >
            −
          </button>
          <span className="min-w-4 text-center font-mono text-[11px] sm:min-w-5 sm:text-xs">{quantity}</span>
          <button
            type="button"
            onClick={() => updateBagQuantity(matchingItem.key, 1)}
            aria-label={`Increase quantity of ${title}`}
            className="inline-flex size-8 items-center justify-center rounded-r-full text-xs font-bold hover:bg-white/10 sm:size-10 sm:text-sm"
          >
            +
          </button>
        </div>
        <span
          aria-live="polite"
          className="text-[9px] font-semibold text-emerald-700 uppercase sm:text-[10px]"
        >
          In Bag ✓
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        addToBag(
          {
            slug,
            title,
            imageSrc,
            variantId,
            variantLabel,
            packDetail,
            unitPricePaise,
          },
          1,
          false,
        )
      }
      aria-label={`Quick add ${title} (${variantLabel}) to bag`}
      className="bakinfy-pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-navy bg-primary px-2.5 text-[11px] font-semibold tracking-[0.06em] text-primary-foreground uppercase shadow-soft sm:min-h-10 sm:px-4 sm:text-xs sm:tracking-[0.08em]"
    >
      <span>+ Add</span>
    </button>
  );
}
