"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CANONICAL_APP_ORIGINS, formatInrFromPaise } from "@bakinfy/utilities";
import {
  getDefaultVariant,
  resolveOrderedGalleryMedia,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import { ArrowRightIcon } from "./icons";
import { LocationSearchBox } from "./location-search-box";
import { useStorefront } from "./storefront-provider";
import { WishlistButton } from "./wishlist-button";

export function ProductDetailClient({ product }: { product: CatalogueProduct }) {
  const { bagItems, addToBag, updateBagQuantity, selectedLocation } = useStorefront();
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
    const primaryImageUrl =
      resolveOrderedGalleryMedia(
        product.media,
        product.imageSrc,
        product.imageAlt,
      )[0]?.url || product.imageSrc;
    addToBag(
      {
        slug: product.slug,
        title: product.title,
        imageSrc: primaryImageUrl,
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

  const orderQuantity = matchingBagItem?.quantity ?? 1;
  const locationSummary = selectedLocation
    ? selectedLocation.mode === "pickup"
      ? `Shop Pickup — ${selectedLocation.outletName || selectedLocation.label}${selectedLocation.pincode ? ` (${selectedLocation.pincode})` : ""}`
      : `Home Delivery — ${selectedLocation.label}${selectedLocation.pincode ? ` (${selectedLocation.pincode})` : ""}`
    : null;

  const whatsappLines = [
    "Hi BAKINFY! I would like to order:",
    `• Cake / Item: ${product.title} (100% Eggless)`,
    activeVariant
      ? `• Weight / Size: ${activeVariant.label} (${activeVariant.packDetail}) — ${formatInrFromPaise(activeVariant.amountPaise)}`
      : null,
    `• Quantity: ${orderQuantity}`,
    cakeMessage.trim() ? `• Message on Cake: ${cakeMessage.trim()}` : null,
    locationSummary ? `• ${locationSummary}` : "• Area / Pincode:",
    `• Product Link: ${CANONICAL_APP_ORIGINS.corporate}/products/${product.slug}`,
    "",
    "Please help me confirm my order and delivery slot!",
  ].filter((line): line is string => line !== null);

  const whatsappOrderUrl = `${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(whatsappLines.join("\n"))}`;

  return (
    <>
      <div className="flex flex-col gap-6 pb-24 lg:pb-0">
        {/* Clean Price Summary (customer-facing, no internal SKU badge) */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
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
          <WishlistButton slug={product.slug} title={product.title} />
        </div>

        {/* Portion / Weight Chips — compact 3-up horizontal row on mobile & desktop */}
        <div>
          <p className="text-xs font-semibold tracking-[0.1em] text-cocoa uppercase">
            Select Weight / Pack Size
          </p>
          <div
            role="radiogroup"
            aria-label="Portion or pack size"
            className={`mt-2.5 grid gap-2 sm:gap-3 ${
              product.variants.length === 1
                ? "grid-cols-1"
                : product.variants.length === 2
                  ? "grid-cols-2"
                  : "grid-cols-3"
            }`}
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
                  className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-2.5 py-2.5 text-left transition-colors sm:px-4 sm:py-3 ${
                    isSelected
                      ? "border-navy bg-navy text-ivory"
                      : "border-border bg-surface text-navy hover:border-navy/45"
                  }`}
                >
                  <span className="text-xs font-semibold sm:text-sm">{variant.label}</span>
                  <span
                    className={`mt-0.5 font-sans text-xs font-bold tabular-nums sm:text-sm ${
                      isSelected ? "text-gold" : "text-navy"
                    }`}
                  >
                    {formatInrFromPaise(variant.amountPaise)}
                  </span>
                  <span
                    className={`hidden text-[11px] sm:mt-0.5 sm:block ${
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

        {/* Single Clear Order CTA above delivery checker so buying stays above the fold */}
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

          <a
            href={whatsappOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bakinfy-pressable group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-[#128C7E]/45 bg-surface px-5 py-2.5 text-sm font-semibold text-navy shadow-soft transition-colors hover:border-[#128C7E] hover:bg-[#128C7E] hover:text-white"
          >
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-3.5"
                aria-hidden="true"
              >
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a14 14 0 0 1-5.8-4.9c-.6-.8-1.4-2-1.4-3.1 0-1.1.6-1.6.8-1.9.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.5 1.5.3.1.5.1.7-.1l.9-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.4.1.2.1 1-.1 1.6z" />
              </svg>
            </span>
            <span>Order on WhatsApp</span>
            <span className="text-xs font-medium text-cocoa group-hover:text-white/90">
              · Sends your selections
            </span>
          </a>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cocoa">
            <span>UPI (GPay · PhonePe · Paytm) · Cards · Instant GST Invoice</span>
            <Link
              href="/custom-cakes"
              className="font-semibold text-navy underline hover:text-caramel"
            >
              Customise multi-tier cake →
            </Link>
          </div>
        </div>

        {/* Inline Delivery Location Selector (placed cleanly below CTA) */}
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
      </div>

      {/* Sticky Mobile Purchase Bar (single clear CTA; visible only when primary CTA scrolls out of view) */}
      {!isPrimaryCtaVisible ? (
        <div className="bakinfy-glass-bar fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border px-4 py-3 lg:hidden">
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
