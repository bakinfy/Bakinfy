"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { CloseIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

const QUICK_COMPLEMENTS = [
  {
    slug: "chocolate-truffle-pastry",
    variantId: "chocolate-truffle-pastry-pc",
    title: "Chocolate Truffle Pastry",
    variantLabel: "1 Piece",
    packDetail: "Classic Pastry",
    amountPaise: 4900,
    imageSrc: "/images/cat-pastries.jpg",
  },
  {
    slug: "lotus-biscoff-pastry",
    variantId: "lotus-biscoff-pastry-pc",
    title: "Lotus Biscoff Pastry",
    variantLabel: "1 Piece",
    packDetail: "Signature Pastry",
    amountPaise: 6900,
    imageSrc: "/images/cat-pastries.jpg",
  },
  {
    slug: "classic-new-york-cheesecake-slice",
    variantId: "classic-new-york-cheesecake-slice-pc",
    title: "Classic New York Cheesecake Slice",
    variantLabel: "1 Slice",
    packDetail: "Per Piece",
    amountPaise: 7900,
    imageSrc: "/images/cat-brownies.jpg",
  },
] as const;

export function BagDrawer() {
  const {
    bagItems,
    totalBagCount,
    subtotalPaise,
    isBagOpen,
    setBagOpen,
    addToBag,
    updateBagQuantity,
    updateBagItemMessage,
    removeBagItem,
    deliveryArea,
    selectedLocation,
  } = useStorefront();
  const [editingMessageKey, setEditingMessageKey] = useState<string | null>(
    null,
  );
  const [messageDraft, setMessageDraft] = useState("");

  useEffect(() => {
    if (!isBagOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setBagOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isBagOpen, setBagOpen]);

  if (!isBagOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy/35 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setBagOpen(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className="bakinfy-glass-floating bakinfy-glass-enter flex h-dvh w-[calc(100vw-2rem)] max-w-md flex-col border-l border-white/60"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-navy">
              Your Cart ({totalBagCount})
            </h2>
            <p className="text-xs text-cocoa">
              {deliveryArea
                ? `Delivery preview: ${deliveryArea}`
                : "Select pincode or shop pickup at checkout"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setBagOpen(false)}
            className="inline-flex size-10 items-center justify-center rounded-md border border-border text-navy hover:border-gold"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {bagItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-2xl font-medium text-navy">
                Your cart is empty
              </p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-cocoa">
                Explore 100% eggless whole cakes, fresh pastries, and cheesecakes to build
                your order.
              </p>
              <Link
                href="/shop"
                onClick={() => setBagOpen(false)}
                className="bakinfy-pressable mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Browse Bakery Menu
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3.5">
              {bagItems.map((item) => {
                const isDynamicImage =
                  item.imageSrc.startsWith("/api/media/") ||
                  item.imageSrc.startsWith("http");
                const lineTotalPaise = item.unitPricePaise * item.quantity;
                return (
                  <li
                    key={item.key}
                    className="flex gap-3 rounded-xl border border-border bg-background p-3 sm:gap-3.5 sm:p-3.5"
                  >
                    <div className="relative aspect-[4/5] w-16 shrink-0 self-start overflow-hidden rounded-lg border border-border bg-surface">
                      {isDynamicImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageSrc}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Image
                          src={item.imageSrc}
                          alt={item.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setBagOpen(false)}
                            className="line-clamp-2 text-sm font-semibold leading-snug text-navy hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-cocoa">
                            {item.variantLabel} · {item.packDetail}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-sans text-[15px] font-bold leading-tight tracking-[-0.015em] text-navy tabular-nums">
                            {formatInrFromPaise(lineTotalPaise)}
                          </p>
                          {item.quantity > 1 ? (
                            <p className="text-[10px] font-medium text-cocoa tabular-nums">
                              {formatInrFromPaise(item.unitPricePaise)} each
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {editingMessageKey === item.key ? (
                        <form
                          className="mt-2 flex items-center gap-1.5"
                          onSubmit={(event) => {
                            event.preventDefault();
                            updateBagItemMessage(item.key, messageDraft);
                            setEditingMessageKey(null);
                          }}
                        >
                          <input
                            type="text"
                            maxLength={25}
                            value={messageDraft}
                            onChange={(e) => setMessageDraft(e.target.value)}
                            placeholder="Message on cake (max 25)"
                            aria-label={`Cake message for ${item.title}`}
                            autoFocus
                            className="min-h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 py-1 text-base text-navy placeholder:text-cocoa/70 focus:border-navy focus:outline-none sm:text-xs"
                          />
                          <button
                            type="submit"
                            className="min-h-8 rounded-md bg-navy px-2.5 text-xs font-semibold text-ivory"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMessageKey(null)}
                            className="min-h-8 px-1.5 text-xs text-cocoa underline hover:text-navy"
                          >
                            Cancel
                          </button>
                        </form>
                      ) : item.cakeMessage ? (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-navy">
                            Message: &ldquo;{item.cakeMessage}&rdquo;
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMessageKey(item.key);
                              setMessageDraft(item.cakeMessage ?? "");
                            }}
                            className="font-semibold text-caramel underline hover:text-navy"
                          >
                            Edit
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMessageKey(item.key);
                            setMessageDraft("");
                          }}
                          className="mt-1 text-xs font-medium text-caramel underline hover:text-navy"
                        >
                          + Add cake message
                        </button>
                      )}
                      {item.deliveryDateLabel ? (
                        <p className="mt-0.5 text-xs text-cocoa">
                          Slot: {item.deliveryDateLabel}
                          {item.deliverySlotLabel ? ` (${item.deliverySlotLabel})` : ""}
                        </p>
                      ) : null}

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-md border border-border bg-surface">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.title}`}
                            onClick={() => updateBagQuantity(item.key, -1)}
                            className="inline-flex size-8 items-center justify-center text-sm font-semibold text-navy hover:bg-background"
                          >
                            −
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-navy">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.title}`}
                            onClick={() => updateBagQuantity(item.key, 1)}
                            className="inline-flex size-8 items-center justify-center text-sm font-semibold text-navy hover:bg-background"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeBagItem(item.key)}
                          className="text-xs font-medium text-cocoa underline hover:text-navy"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {bagItems.length > 0 ? (
            (() => {
              const availableComplements = QUICK_COMPLEMENTS.filter(
                (addon) => !bagItems.some((b) => b.slug === addon.slug),
              );
              if (availableComplements.length === 0) return null;
              return (
                <div className="mt-4 rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-navy uppercase">
                    Pair With a ₹49–₹79 Treat
                  </p>
                  <div className="bakinfy-no-scrollbar mt-2 flex gap-2.5 overflow-x-auto pb-0.5">
                    {availableComplements.map((addon) => (
                      <div
                        key={addon.slug}
                        className="flex w-44 shrink-0 flex-col justify-between gap-2 rounded-lg border border-border bg-background p-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <div className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded-md border border-border bg-surface">
                            <Image
                              src={addon.imageSrc}
                              alt={addon.title}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-navy">
                              {addon.title}
                            </p>
                            <p className="mt-0.5 text-[11px] font-bold text-navy tabular-nums">
                              {formatInrFromPaise(addon.amountPaise)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addToBag({
                              slug: addon.slug,
                              title: addon.title,
                              variantId: addon.variantId,
                              variantLabel: addon.variantLabel,
                              packDetail: addon.packDetail,
                              unitPricePaise: addon.amountPaise,
                              imageSrc: addon.imageSrc,
                            })
                          }
                          className="bakinfy-pressable inline-flex min-h-8 w-full items-center justify-center rounded-full border border-navy bg-surface text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-ivory"
                        >
                          + Add · {formatInrFromPaise(addon.amountPaise)}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()
          ) : null}
        </div>

        <div className="border-t border-border bg-background p-4 sm:p-5">
          {bagItems.length > 0 &&
          selectedLocation?.mode === "delivery" &&
          selectedLocation.freeAbovePaise &&
          selectedLocation.freeAbovePaise > 0 &&
          (selectedLocation.deliveryFeePaise ?? 0) > 0 ? (
            (() => {
              const threshold = selectedLocation.freeAbovePaise;
              const remaining = Math.max(0, threshold - subtotalPaise);
              const pct = Math.min(100, Math.round((subtotalPaise / threshold) * 100));
              return (
                <div className="mb-3 rounded-lg border border-emerald-600/25 bg-emerald-50/55 px-3 py-2 text-xs">
                  <p className="font-medium text-emerald-900">
                    {remaining > 0 ? (
                      <>
                        Add{" "}
                        <strong className="tabular-nums">
                          {formatInrFromPaise(remaining)}
                        </strong>{" "}
                        more for <strong>FREE delivery</strong> to{" "}
                        {selectedLocation.label}
                      </>
                    ) : (
                      <>
                        <strong>FREE delivery unlocked</strong> for{" "}
                        {selectedLocation.label} (saves{" "}
                        {formatInrFromPaise(selectedLocation.deliveryFeePaise ?? 0)})
                      </>
                    )}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/10">
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })()
          ) : null}
          {(() => {
            const deliveryFeePreviewPaise =
              selectedLocation?.mode === "pickup"
                ? 0
                : selectedLocation?.mode === "delivery"
                  ? selectedLocation.freeAbovePaise &&
                    selectedLocation.freeAbovePaise > 0 &&
                    subtotalPaise >= selectedLocation.freeAbovePaise
                    ? 0
                    : (selectedLocation.deliveryFeePaise ?? null)
                  : null;
            const estimatedTotalPaise =
              subtotalPaise + (deliveryFeePreviewPaise ?? 0);

            return (
              <>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-cocoa">
                    <span>Item Total</span>
                    <span className="font-semibold text-navy tabular-nums">
                      {formatInrFromPaise(subtotalPaise)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-cocoa">
                    <span className="truncate pr-2">
                      {selectedLocation?.mode === "pickup"
                        ? `Shop Pickup (${selectedLocation.label})`
                        : selectedLocation?.mode === "delivery"
                          ? `Delivery (${selectedLocation.label})`
                          : "Delivery / Pickup Fee"}
                    </span>
                    <span className="shrink-0 font-semibold text-navy tabular-nums">
                      {deliveryFeePreviewPaise === null
                        ? "At checkout"
                        : deliveryFeePreviewPaise === 0
                          ? "Free"
                          : formatInrFromPaise(deliveryFeePreviewPaise)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-1.5 text-sm">
                    <span className="font-semibold text-navy">
                      {deliveryFeePreviewPaise === null ? "Subtotal" : "Estimated Total"}
                    </span>
                    <span className="font-sans text-lg font-bold tracking-[-0.02em] text-navy tabular-nums">
                      {formatInrFromPaise(estimatedTotalPaise)}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-col gap-2">
                  {bagItems.length > 0 ? (
                    <>
                      <Link
                        href="/checkout"
                        onClick={() => setBagOpen(false)}
                        className="bakinfy-pressable inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
                      >
                        Express Checkout · {formatInrFromPaise(estimatedTotalPaise)} →
                      </Link>
                      <button
                        type="button"
                        onClick={() => setBagOpen(false)}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
                      >
                        Continue Shopping
                      </button>
                      <p className="text-center text-[11px] text-cocoa">
                        UPI (GPay · PhonePe · Paytm) · Cards · ₹0 Shop Pickup
                      </p>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/shop"
                        onClick={() => setBagOpen(false)}
                        className="bakinfy-pressable inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
                      >
                        Browse Cakes &amp; Desserts
                      </Link>
                      <Link
                        href="/custom-cakes"
                        onClick={() => setBagOpen(false)}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
                      >
                        Need a Custom Celebration Cake?
                      </Link>
                    </>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
