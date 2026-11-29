"use client";

import { useEffect } from "react";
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
    removeBagItem,
    deliveryArea,
  } = useStorefront();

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
        aria-label="Order Preview Bag"
        className="bakinfy-glass-floating bakinfy-glass-enter flex h-dvh w-[calc(100vw-2rem)] max-w-md flex-col border-l border-white/60"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-navy">
              Your Order Bag ({totalBagCount})
            </h2>
            <p className="text-xs text-cocoa">
              {deliveryArea
                ? `Delivery preview: ${deliveryArea}`
                : "Select pincode or shop pickup at checkout"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close bag"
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
                Your bag is empty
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
            <ul className="flex flex-col gap-4">
              {bagItems.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3.5 rounded-xl border border-border bg-background p-3.5"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border bg-surface">
                    <Image
                      src={item.imageSrc}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setBagOpen(false)}
                        className="line-clamp-1 text-sm font-semibold text-navy hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-cocoa">
                        {item.variantLabel} · {item.packDetail}
                      </p>
                      {item.cakeMessage ? (
                        <p className="mt-1 text-xs text-navy">
                          Message: &ldquo;{item.cakeMessage}&rdquo;
                        </p>
                      ) : null}
                      {item.deliveryDateLabel ? (
                        <p className="mt-0.5 text-xs text-cocoa">
                          Slot: {item.deliveryDateLabel}
                          {item.deliverySlotLabel ? ` (${item.deliverySlotLabel})` : ""}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-md border border-border bg-surface">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.title}`}
                          onClick={() => updateBagQuantity(item.key, -1)}
                          className="inline-flex size-8 items-center justify-center text-sm font-semibold text-navy hover:bg-background"
                        >
                          -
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
              ))}
            </ul>
          )}

          {bagItems.length > 0 ? (
            <div className="mt-6 rounded-xl border border-border bg-surface p-3.5">
              <p className="text-xs font-semibold tracking-wider text-navy uppercase">
                Pair With a ₹49–₹79 Treat
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                {QUICK_COMPLEMENTS.filter(
                  (addon) => !bagItems.some((b) => b.slug === addon.slug),
                ).map((addon) => (
                  <div
                    key={addon.slug}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-navy">
                        {addon.title}
                      </p>
                      <p className="text-[11px] text-cocoa">
                        {formatInrFromPaise(addon.amountPaise)}
                      </p>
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
                      className="inline-flex min-h-8 shrink-0 items-center rounded-md border border-navy bg-surface px-2.5 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-border bg-background p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-cocoa">Subtotal</span>
            <span className="font-display text-xl font-semibold text-navy">
              {formatInrFromPaise(subtotalPaise)}
            </span>
          </div>
          <p className="mt-1 text-xs text-cocoa">
            {deliveryArea
              ? `Delivery slot fee calculated at checkout for ${deliveryArea}.`
              : "Delivery slot fee or ₹0 shop pickup calculated at checkout."}
          </p>
          <div className="mt-4 flex flex-col gap-2.5">
            {bagItems.length > 0 ? (
              <>
                <Link
                  href="/checkout"
                  onClick={() => setBagOpen(false)}
                  className="bakinfy-pressable inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
                >
                  Express Checkout · {formatInrFromPaise(subtotalPaise)} →
                </Link>
                <p className="text-center text-[11px] text-cocoa">
                  UPI (GPay · PhonePe · Paytm) · Cards · ₹0 Shop Pickup
                </p>
              </>
            ) : (
              <Link
                href="/shop"
                onClick={() => setBagOpen(false)}
                className="bakinfy-pressable inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Browse Cakes &amp; Desserts
              </Link>
            )}
            <Link
              href="/custom-cakes"
              onClick={() => setBagOpen(false)}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
            >
              Need a Custom Celebration Cake?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
