"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  getDefaultVariant,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import { ArrowRightIcon } from "./icons";
import { LocationSearchBox } from "./location-search-box";
import { useStorefront } from "./storefront-provider";
import { WishlistButton } from "./wishlist-button";

export function ProductDetailClient({ product }: { product: CatalogueProduct }) {
  const { bagItems, addToBag, updateBagQuantity } = useStorefront();
  const [selectedVariantId, setSelectedVariantId] = useState(
    () => getDefaultVariant(product.variants)?.id ?? "",
  );
  const [cakeMessage, setCakeMessage] = useState("");
  const primaryCtaRef = useRef<HTMLDivElement | null>(null);
  const [isPrimaryCtaVisible, setIsPrimaryCtaVisible] = useState(true);

  useEffect(() => {
    const el = primaryCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsPrimaryCtaVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    getDefaultVariant(product.variants);

  const matchingBagItem = activeVariant
    ? bagItems.find(
        (item) =>
          item.slug === product.slug &&
          item.variantId === activeVariant.id &&
          (item.cakeMessage?.trim() ?? "") === cakeMessage.trim(),
      )
    : undefined;

  const handleAddItem = () => {
    if (!activeVariant) return;
    addToBag(
      {
        slug: product.slug,
        title: product.title,
        imageSrc: product.imageSrc,
        variantId: activeVariant.id,
        variantLabel: activeVariant.label,
        packDetail: activeVariant.packDetail,
        unitPricePaise: activeVariant.amountPaise,
        cakeMessage: cakeMessage.trim() || undefined,
      },
      1,
      true,
    );
  };

  return (
    <>
      <div className="flex flex-col gap-6 pb-24 lg:pb-0">
        {/* Price & SKU Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.08em] text-cocoa uppercase">
              100% Eggless · Fresh Bake
            </p>
            <p className="mt-1 font-sans text-2xl font-bold tracking-[-0.025em] text-navy tabular-nums sm:text-3xl">
              {activeVariant ? formatInrFromPaise(activeVariant.amountPaise) : ""}{" "}
              <span className="text-xs font-medium tracking-normal text-cocoa">
                (Inclusive of GST)
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeVariant ? (
              <span className="rounded-sm bg-background px-2.5 py-1 font-mono text-xs text-cocoa">
                {activeVariant.sampleSku}
              </span>
            ) : null}
            <WishlistButton slug={product.slug} title={product.title} />
          </div>
        </div>

        {/* Portion / Weight Chips with clear INR price */}
        <div>
          <p className="text-xs font-semibold tracking-[0.1em] text-cocoa uppercase">
            Select Weight / Pack Size
          </p>
          <div
            role="radiogroup"
            aria-label="Portion or pack size"
            className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {product.variants.map((variant) => {
              const isSelected = variant.id === activeVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${variant.label} — ${formatInrFromPaise(variant.amountPaise)} (${variant.packDetail})`}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-navy bg-navy text-ivory"
                      : "border-border bg-surface text-navy hover:border-gold"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{variant.label}</span>
                    <span
                      className={`font-sans text-sm font-bold tabular-nums ${
                        isSelected ? "text-gold" : "text-navy"
                      }`}
                    >
                      {formatInrFromPaise(variant.amountPaise)}
                    </span>
                  </div>
                  <span
                    className={`mt-0.5 text-xs ${
                      isSelected ? "text-ivory/80" : "text-cocoa"
                    }`}
                  >
                    {variant.packDetail}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Cake Message Input */}
        {product.categorySlug === "cakes" ? (
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="cake-message-input"
                className="text-xs font-semibold tracking-[0.1em] text-cocoa uppercase"
              >
                Message on Cake (Free · Optional)
              </label>
              <span className="text-xs text-cocoa">{cakeMessage.length}/25</span>
            </div>
            <input
              id="cake-message-input"
              type="text"
              maxLength={25}
              value={cakeMessage}
              onChange={(event) => setCakeMessage(event.target.value)}
              placeholder="e.g. Happy Birthday Ananya"
              className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-navy placeholder:text-cocoa/70"
            />
          </div>
        ) : null}

        {/* Bakingo-style Inline Delivery Location Selector */}
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-navy">
              Delivery Location
            </span>
            <span className="text-[11px] font-medium text-cocoa">
              100% Eggless · Varanasi &amp; Expanding
            </span>
          </div>
          <LocationSearchBox variant="inline" />
          <p className="mt-2.5 text-xs text-cocoa">
            Select your preferred delivery date, time slot, or ₹0 shop pickup at checkout.
          </p>
        </div>

        {/* Single Clear Order CTA (morphs to stepper + Checkout once in bag) */}
        <div ref={primaryCtaRef} className="flex flex-col gap-3">
          {matchingBagItem ? (
            <div className="flex items-center gap-3">
              <div
                className="inline-flex h-12 shrink-0 items-center rounded-lg border border-navy bg-surface text-sm font-semibold text-navy"
                aria-label={`Quantity in cart for ${product.title}`}
              >
                <button
                  type="button"
                  onClick={() => updateBagQuantity(matchingBagItem.key, -1)}
                  aria-label={`Decrease quantity of ${product.title}`}
                  className="inline-flex size-12 items-center justify-center rounded-l-lg text-base font-bold hover:bg-background"
                >
                  −
                </button>
                <span className="min-w-8 text-center font-mono text-sm font-bold tabular-nums">
                  {matchingBagItem.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateBagQuantity(matchingBagItem.key, 1)}
                  aria-label={`Increase quantity of ${product.title}`}
                  className="inline-flex size-12 items-center justify-center rounded-r-lg text-base font-bold hover:bg-background"
                >
                  +
                </button>
              </div>

              <Link
                href="/checkout"
                className="bakinfy-pressable inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft"
              >
                <span className="tabular-nums">
                  Checkout Now ·{" "}
                  {formatInrFromPaise(
                    matchingBagItem.unitPricePaise * matchingBagItem.quantity,
                  )}
                </span>
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddItem}
              className="bakinfy-pressable inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft"
            >
              <span className="tabular-nums">
                Add to Cart ·{" "}
                {activeVariant ? formatInrFromPaise(activeVariant.amountPaise) : ""}
              </span>
              <ArrowRightIcon className="size-4" />
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cocoa">
            <span>UPI (GPay · PhonePe · Paytm) · Cards · Instant GST Invoice</span>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(`Hi BAKINFY! I want to order ${product.title} (${activeVariant?.label ?? "500 g"}, 100% Eggless).`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-800 underline hover:text-navy"
              >
                Order on WhatsApp
              </a>
              <Link
                href="/custom-cakes"
                className="font-semibold text-navy underline hover:text-caramel"
              >
                Customise multi-tier cake →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Purchase Bar (single clear CTA; visible only when primary CTA scrolls out of view) */}
      {!isPrimaryCtaVisible ? (
        <div className="bakinfy-glass-bar fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-white/70 px-4 py-3 lg:hidden">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-navy">
              {matchingBagItem
                ? `${matchingBagItem.quantity} in cart · ${activeVariant?.label}`
                : `${activeVariant?.label} · 100% Eggless`}
            </p>
            <p className="font-sans text-lg font-bold tracking-[-0.02em] text-navy tabular-nums">
              {matchingBagItem
                ? formatInrFromPaise(
                    matchingBagItem.unitPricePaise * matchingBagItem.quantity,
                  )
                : activeVariant
                  ? formatInrFromPaise(activeVariant.amountPaise)
                  : ""}
            </p>
          </div>
          {matchingBagItem ? (
            <Link
              href="/checkout"
              className="bakinfy-pressable inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
            >
              Checkout →
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleAddItem}
              className="bakinfy-pressable inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
            >
              Add to Cart →
            </button>
          )}
        </div>
      ) : null}
    </>
  );
}
