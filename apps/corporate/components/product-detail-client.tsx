"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  CAKE_FLAVOUR_OPTIONS,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { ArrowRightIcon, MapPinIcon } from "./icons";
import { useStorefront } from "./storefront-provider";
import { WishlistButton } from "./wishlist-button";

export function ProductDetailClient({ product }: { product: CatalogueProduct }) {
  const router = useRouter();
  const { deliveryArea, setLocationModalOpen, addToBag } = useStorefront();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? "",
  );
  const [selectedFlavour, setSelectedFlavour] = useState<string>(
    CAKE_FLAVOUR_OPTIONS[0],
  );
  const [cakeMessage, setCakeMessage] = useState("");
  const [showMoreCraft, setShowMoreCraft] = useState(false);

  const activeVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const handleAddItem = (openDrawer: boolean) => {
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
        flavourPreference:
          product.categorySlug === "cakes" ? selectedFlavour : undefined,
      },
      1,
      openDrawer,
    );
  };

  const handleBuyNow = () => {
    handleAddItem(false);
    router.push("/checkout");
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
            <p className="mt-1 font-display text-3xl font-medium text-navy">
              {activeVariant ? formatInrFromPaise(activeVariant.amountPaise) : ""}{" "}
              <span className="font-sans text-xs font-normal text-cocoa">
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
                      className={`text-sm font-semibold ${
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

        {/* Cake Flavour & Message Inputs */}
        {product.categorySlug === "cakes" ? (
          <div className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="cake-flavour-select"
                className="text-xs font-semibold tracking-[0.1em] text-cocoa uppercase"
              >
                Flavour Finish
              </label>
              <div className="mt-2">
                <select
                  id="cake-flavour-select"
                  value={selectedFlavour}
                  onChange={(event) => setSelectedFlavour(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-navy"
                >
                  {CAKE_FLAVOUR_OPTIONS.map((flavour) => (
                    <option key={flavour} value={flavour}>
                      {flavour}
                    </option>
                  ))}
                </select>
              </div>
            </div>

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
          </div>
        ) : null}

        {/* Delivery Pincode / Shop Pickup Assurance */}
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm text-navy">
              <MapPinIcon className="size-4 shrink-0 text-gold" />
              <span>
                {deliveryArea ? (
                  <>
                    Selected area:{" "}
                    <span className="font-semibold">{deliveryArea}</span>
                  </>
                ) : (
                  <span>Home Delivery or ₹0 Shop Pickup in Varanasi</span>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="text-xs font-semibold text-navy underline"
            >
              {deliveryArea ? "Change area" : "Check pincode"}
            </button>
          </div>
          <p className="mt-2 text-xs text-cocoa">
            Select your preferred delivery date, time slot, or ₹0 shop pickup cleanly in 1 step at checkout.
          </p>
        </div>

        {/* Express Buy Now + Add to Bag + Custom Quote */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleBuyNow}
              className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft"
            >
              <span>
                Buy Now ·{" "}
                {activeVariant ? formatInrFromPaise(activeVariant.amountPaise) : ""}
              </span>
              <ArrowRightIcon className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => handleAddItem(true)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-navy bg-surface px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-ivory"
            >
              <span>Add to Bag</span>
            </button>
          </div>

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

        {/* Expandable Chef's Craft Note */}
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-medium text-navy">
              In Our Chef&apos;s Words
            </h2>
            <button
              type="button"
              onClick={() => setShowMoreCraft((prev) => !prev)}
              className="text-xs font-semibold text-navy underline"
            >
              {showMoreCraft ? "Read less" : "Read more"}
            </button>
          </div>
          <p className="mt-2 text-sm leading-6 text-cocoa">
            {showMoreCraft
              ? `${product.craftStory} ${product.storageNote}`
              : product.craftStory}
          </p>
        </div>
      </div>

      {/* Sticky Mobile Purchase Bar (Liquid Glass frosted bottom dock) */}
      <div className="bakinfy-glass-bar fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-2 border-t border-white/70 px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-navy">
            {activeVariant?.label} · 100% Eggless
          </p>
          <p className="font-display text-lg font-semibold text-navy">
            {activeVariant ? formatInrFromPaise(activeVariant.amountPaise) : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleAddItem(true)}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-navy bg-surface px-3.5 py-2 text-xs font-semibold text-navy"
          >
            + Bag
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
          >
            Buy Now →
          </button>
        </div>
      </div>
    </>
  );
}
