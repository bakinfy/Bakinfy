"use client";

import { useStorefront } from "./storefront-provider";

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

  const matchingItem = bagItems.find(
    (item) =>
      item.slug === slug && item.variantId === variantId && !item.cakeMessage,
  );
  const quantity = matchingItem?.quantity ?? 0;

  if (quantity > 0 && matchingItem) {
    return (
      <div
        className="inline-flex min-h-10 items-center rounded-full border border-navy bg-navy text-xs font-semibold text-ivory shadow-soft"
        aria-label={`Quantity in bag for ${title}`}
      >
        <button
          type="button"
          onClick={() => updateBagQuantity(matchingItem.key, -1)}
          aria-label={`Decrease quantity of ${title}`}
          className="inline-flex size-10 items-center justify-center rounded-l-full text-sm font-bold hover:bg-white/10"
        >
          −
        </button>
        <span className="min-w-5 text-center font-mono text-xs">{quantity}</span>
        <button
          type="button"
          onClick={() => updateBagQuantity(matchingItem.key, 1)}
          aria-label={`Increase quantity of ${title}`}
          className="inline-flex size-10 items-center justify-center rounded-r-full text-sm font-bold hover:bg-white/10"
        >
          +
        </button>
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
      className="bakinfy-pressable inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-navy bg-primary px-4 py-2 text-xs font-semibold tracking-[0.08em] text-primary-foreground uppercase shadow-soft"
    >
      <span>+ Add</span>
    </button>
  );
}
