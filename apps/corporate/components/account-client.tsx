"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { ArrowRightIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

export interface AccountOrderSummary {
  publicReference: string;
  orderStatus: string;
  paymentMethod?: "razorpay" | "cod";
  paymentStatus: string;
  fulfilmentStatus: string;
  subtotalPaise: number;
  discountPaise: number;
  couponCode: string | null;
  deliveryPaise: number;
  totalPaise: number;
  deliveryArea: string;
  deliveryDate: string;
  deliverySlotLabel: string;
  items: readonly {
    slug: string;
    productTitle: string;
    variantId: string;
    variantLabel: string;
    packDetail: string;
    unitPricePaise: number;
    quantity: number;
    lineTotalPaise: number;
    cakeMessage?: string;
    flavourPreference?: string;
  }[];
  createdAt: string;
}

export interface AccountQuoteSummary {
  referenceCode: string;
  occasion: string;
  tiersOrWeight: string;
  eventDate: string;
  status: string;
  quotedAmountPaise: number | null;
  adminNote: string | null;
  createdAt: string;
}

export function AccountClient({
  customer,
  orders,
  quotes,
}: {
  customer: {
    id: string;
    email?: string | null;
    phone?: string | null;
    name: string;
    provider: "phone" | "email" | "google";
  };
  orders: readonly AccountOrderSummary[];
  quotes: readonly AccountQuoteSummary[];
}) {
  const router = useRouter();
  const { addToBag } = useStorefront();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/customer/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const handleReorder = (order: AccountOrderSummary) => {
    for (const item of order.items) {
      addToBag(
        {
          slug: item.slug,
          title: item.productTitle,
          imageSrc: "/images/cat-cakes.jpg",
          variantId: item.variantId,
          variantLabel: item.variantLabel,
          packDetail: item.packDetail,
          unitPricePaise: item.unitPricePaise,
          cakeMessage: item.cakeMessage,
          flavourPreference: item.flavourPreference,
        },
        item.quantity,
        false,
      );
    }
    router.push("/checkout");
  };

  return (
    <div className="mt-8 flex flex-col gap-8">
      {/* Signed-in Profile Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div>
          <span className="inline-block rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-accent-foreground uppercase">
            Signed in via{" "}
            {customer.provider === "google"
              ? "Google"
              : customer.provider === "phone"
                ? "Phone OTP"
                : "Email OTP"}
          </span>
          <h2 className="mt-2 font-display text-2xl font-medium text-navy">
            {customer.name}
          </h2>
          <p className="text-sm text-cocoa">
            {[customer.phone, customer.email].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/shop"
            className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <span>Order Fresh Cakes</span>
            <ArrowRightIcon className="size-4" />
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-navy hover:border-red-300 hover:text-red-700 disabled:opacity-60"
          >
            {signingOut ? "Signing out…" : "Sign Out"}
          </button>
        </div>
      </section>

      {/* Order History */}
      <section aria-labelledby="account-orders-heading">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="account-orders-heading"
            className="font-display text-2xl font-medium text-navy sm:text-3xl"
          >
            Your Cake Orders ({orders.length})
          </h2>
          <Link
            href="/track-order"
            className="text-xs font-semibold text-navy underline hover:text-caramel"
          >
            Track by guest reference
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-border bg-surface p-8 text-center">
            <p className="font-display text-xl text-navy">No orders yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-cocoa">
              Orders placed with{" "}
              <strong className="text-navy">
                {customer.phone || customer.email || "your contact"}
              </strong>{" "}
              automatically appear here with GST invoices and 1-click reorder.
            </p>
            <Link
              href="/shop"
              className="bakinfy-pressable mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Browse Cakes &amp; Pastries
            </Link>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-4">
            {orders.map((order) => (
              <li
                key={order.publicReference}
                className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-navy">
                      {order.publicReference}
                    </p>
                    <p className="mt-1 text-xs text-cocoa">
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}{" "}
                      · {order.deliveryArea} ({order.deliveryDate} ·{" "}
                      {order.deliverySlotLabel})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-medium text-navy">
                      {formatInrFromPaise(order.totalPaise)}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-navy capitalize">
                      {order.paymentMethod === "cod"
                        ? order.paymentStatus === "paid"
                          ? "COD paid"
                          : "COD"
                        : order.paymentStatus}{" "}
                      · {order.fulfilmentStatus.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                <ul className="mt-3 flex flex-col gap-1.5 text-sm text-cocoa">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${order.publicReference}-${item.variantId}-${idx}`}
                      className="flex justify-between gap-3"
                    >
                      <span>
                        <strong className="font-medium text-navy">
                          {item.quantity} × {item.productTitle}
                        </strong>{" "}
                        ({item.variantLabel})
                      </span>
                      <span className="font-medium text-navy">
                        {formatInrFromPaise(item.lineTotalPaise)}
                      </span>
                    </li>
                  ))}
                  {order.discountPaise > 0 ? (
                    <li className="flex justify-between gap-3 text-xs font-semibold text-emerald-700">
                      <span>Promo Discount ({order.couponCode})</span>
                      <span>−{formatInrFromPaise(order.discountPaise)}</span>
                    </li>
                  ) : null}
                </ul>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    className="bakinfy-pressable inline-flex min-h-10 items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                  >
                    1-Click Reorder
                  </button>
                  <Link
                    href={`/order/confirmation/${encodeURIComponent(
                      order.publicReference,
                    )}`}
                    className="inline-flex min-h-10 items-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
                  >
                    Order Details
                  </Link>
                  <Link
                    href={`/invoice/order/${encodeURIComponent(
                      order.publicReference,
                    )}`}
                    className="inline-flex min-h-10 items-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
                  >
                    GST Invoice PDF
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Custom-Cake Quotes */}
      {quotes.length > 0 ? (
        <section aria-labelledby="account-quotes-heading">
          <h2
            id="account-quotes-heading"
            className="font-display text-2xl font-medium text-navy sm:text-3xl"
          >
            Custom-Cake Enquiries ({quotes.length})
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {quotes.map((quote) => (
              <li
                key={quote.referenceCode}
                className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-navy">
                      {quote.referenceCode}
                    </p>
                    <p className="mt-1 font-display text-xl text-navy">
                      {quote.occasion}
                    </p>
                    <p className="text-xs text-cocoa">
                      {quote.tiersOrWeight} · Event: {quote.eventDate}
                    </p>
                  </div>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-navy capitalize">
                    {quote.status.replace(/_/g, " ")}
                  </span>
                </div>
                {quote.quotedAmountPaise ? (
                  <p className="mt-3 text-sm font-semibold text-navy">
                    Quoted Estimate:{" "}
                    {formatInrFromPaise(quote.quotedAmountPaise)}
                  </p>
                ) : null}
                {quote.adminNote ? (
                  <p className="mt-1 text-xs leading-5 text-cocoa">
                    Bakery Note: {quote.adminNote}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
