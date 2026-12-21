"use client";

import { useState } from "react";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { Breadcrumbs } from "../../components/breadcrumbs";

interface TrackedOrder {
  publicReference: string;
  orderStatus: string;
  paymentStatus: string;
  fulfilmentStatus: string;
  deliveryArea: string;
  deliveryDate: string;
  deliverySlotLabel: string;
  totalPaise: number;
  items: readonly {
    productTitle: string;
    variantLabel: string;
    quantity: number;
  }[];
}

const KITCHEN_STEPS = [
  { key: "not_started", label: "Order Confirmed" },
  { key: "preparing", label: "Baking & Preparing" },
  { key: "ready", label: "Ready for Dispatch" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
] as const;

export default function TrackOrderPage() {
  const [publicReference, setPublicReference] = useState("");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrack = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ publicReference, contact }),
      });
      const json = (await res.json()) as {
        data?: TrackedOrder;
        error?: { message?: string };
      };
      if (!res.ok || !json.data) {
        setError(
          json.error?.message ??
            "Could not find an order matching that reference and contact.",
        );
        return;
      }
      setOrder(json.data);
    } catch {
      setError("Network error while checking order status.");
    } finally {
      setLoading(false);
    }
  };

  const activeStepIndex = order
    ? Math.max(
        0,
        KITCHEN_STEPS.findIndex((s) => s.key === order.fulfilmentStatus),
      )
    : 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Track Order" }]}
      />
      <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
        Live Kitchen &amp; Delivery Updates
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl">
        Track Your Order
      </h1>
      <p className="mt-2 text-sm text-cocoa sm:text-base">
        Enter your BAKINFY order reference and the email or mobile number used at checkout.
      </p>

      <form
        onSubmit={handleTrack}
        className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 shadow-soft sm:grid-cols-2"
      >
        <div>
          <label htmlFor="track-ref" className="block text-xs font-semibold text-navy">
            Order Reference
          </label>
          <input
            id="track-ref"
            type="text"
            required
            value={publicReference}
            onChange={(e) => setPublicReference(e.target.value)}
            placeholder="e.g. BKF-123456"
            className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 text-sm font-mono text-navy"
          />
        </div>

        <div>
          <label htmlFor="track-contact" className="block text-xs font-semibold text-navy">
            Email or 10-Digit Mobile
          </label>
          <input
            id="track-contact"
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@example.com or 9876543210"
            className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 text-sm text-navy"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="bakinfy-pressable inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground sm:w-auto"
          >
            {loading ? "Checking status…" : "Track Order"}
          </button>
        </div>
      </form>

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-caramel/40 bg-surface p-4 text-sm text-cocoa"
        >
          {error}
        </div>
      ) : null}

      {order ? (
        <section className="mt-8 rounded-2xl border border-border bg-surface p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="font-mono text-sm font-semibold text-navy">
                {order.publicReference}
              </p>
              <p className="mt-1 text-xs text-cocoa">
                {order.deliveryArea} · {order.deliveryDate} ({order.deliverySlotLabel})
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-semibold text-navy">
                {formatInrFromPaise(order.totalPaise)}
              </p>
              <p className="text-xs font-semibold text-emerald-800 capitalize">
                Payment: {order.paymentStatus}
              </p>
            </div>
          </div>

          <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-5">
            {KITCHEN_STEPS.map((step, idx) => {
              const reached = idx <= activeStepIndex;
              return (
                <li
                  key={step.key}
                  className={`rounded-xl border p-3 text-center text-xs font-semibold ${
                    reached
                      ? "border-gold bg-navy text-ivory"
                      : "border-border bg-background text-cocoa"
                  }`}
                >
                  {step.label}
                </li>
              );
            })}
          </ol>

          <ul className="mt-6 divide-y divide-border border-t border-border pt-4 text-sm">
            {order.items.map((item, idx) => (
              <li
                key={`${order.publicReference}-${idx}`}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-medium text-navy">
                  {item.quantity} × {item.productTitle}
                </span>
                <span className="text-xs text-cocoa">{item.variantLabel}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-10 border-t border-border pt-6 text-sm text-cocoa">
        Looking to place a new order?{" "}
        <Link href="/shop" className="font-semibold text-navy underline">
          Browse the Menu
        </Link>
      </div>
    </div>
  );
}
