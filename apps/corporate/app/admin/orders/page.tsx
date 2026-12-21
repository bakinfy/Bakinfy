"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";

interface AdminOrder {
  publicReference: string;
  customerName: string;
  customerPhone: string;
  recipientName?: string;
  recipientPhone?: string;
  giftNote?: string;
  deliveryArea: string;
  deliveryDate: string;
  deliverySlotLabel: string;
  totalPaise: number;
  orderStatus: string;
  paymentMethod?: "razorpay" | "cod";
  paymentStatus: string;
  fulfilmentStatus: string;
  items: readonly {
    productTitle: string;
    variantLabel: string;
    quantity: number;
    cakeMessage?: string;
  }[];
}

const NEXT_FULFILMENT: Record<string, { label: string; next: string } | undefined> = {
  not_started: { label: "Start Preparing", next: "preparing" },
  preparing: { label: "Mark Ready", next: "ready" },
  ready: { label: "Out for Delivery", next: "out_for_delivery" },
  out_for_delivery: { label: "Mark Delivered", next: "delivered" },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    const res = await fetch("/api/admin/orders", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { data: { orders: AdminOrder[] } };
      setOrders(json.data.orders);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/orders", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: { orders: AdminOrder[] } } | null) => {
        if (!active) return;
        if (json?.data?.orders) setOrders(json.data.orders);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const advanceFulfilment = async (reference: string, nextStatus: string) => {
    const res = await fetch(
      `/api/admin/orders/${encodeURIComponent(reference)}/fulfilment`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fulfilmentStatus: nextStatus }),
      },
    );
    if (res.ok) {
      await loadOrders();
    }
  };

  const markCodPaid = async (reference: string) => {
    const res = await fetch(
      `/api/admin/orders/${encodeURIComponent(reference)}/mark-paid`,
      { method: "PATCH" },
    );
    if (res.ok) {
      await loadOrders();
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Orders &amp; Kitchen Queue
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Track payments, cake messages, delivery slots, and kitchen progression.
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-4">
        {loading ? (
          <p className="text-sm text-cocoa">Loading orders…</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <p className="font-display text-2xl text-navy">No orders yet</p>
            <p className="mt-1 text-sm text-cocoa">
              Orders placed on www.bakinfy.com will appear here for kitchen preparation.
            </p>
          </div>
        ) : (
          orders.map((order) => {
            const action = NEXT_FULFILMENT[order.fulfilmentStatus];
            return (
              <article
                key={order.publicReference}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <p className="font-mono text-base font-semibold text-navy">
                      {order.publicReference}
                    </p>
                    <p className="mt-1 text-sm text-cocoa">
                      {order.customerName} · {order.customerPhone}
                    </p>
                    {order.recipientName || order.recipientPhone ? (
                      <p className="mt-0.5 text-xs font-semibold text-caramel">
                        Gift Recipient: {order.recipientName || "Recipient"}
                        {order.recipientPhone ? ` · ${order.recipientPhone}` : ""}
                      </p>
                    ) : null}
                    {order.giftNote ? (
                      <p className="mt-0.5 text-xs text-navy">
                        Gift Card: &ldquo;{order.giftNote}&rdquo;
                      </p>
                    ) : null}
                    <p className="text-xs text-cocoa">
                      {order.deliveryArea} · {order.deliveryDate} ·{" "}
                      {order.deliverySlotLabel}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm bg-background px-2.5 py-1 text-xs font-semibold text-navy capitalize">
                      Order: {order.orderStatus.replace(/_/g, " ")}
                    </span>
                    <span
                      className={`rounded-sm bg-background px-2.5 py-1 text-xs font-semibold capitalize ${
                        order.paymentStatus === "paid"
                          ? "text-emerald-800"
                          : order.paymentMethod === "cod"
                            ? "text-caramel"
                            : "text-navy"
                      }`}
                    >
                      {order.paymentMethod === "cod"
                        ? order.paymentStatus === "paid"
                          ? "COD: Paid"
                          : "COD: Collect"
                        : `Payment: ${order.paymentStatus}`}
                    </span>
                    <span className="rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground capitalize">
                      Kitchen: {order.fulfilmentStatus.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 flex flex-col gap-2 text-sm">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${order.publicReference}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background px-3 py-2"
                    >
                      <span>
                        <span className="font-semibold text-navy">
                          {item.quantity} × {item.productTitle}
                        </span>{" "}
                        ({item.variantLabel})
                        {item.cakeMessage ? (
                          <span className="ml-2 text-xs text-caramel">
                            Cake Note: &ldquo;{item.cakeMessage}&rdquo;
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="font-display text-xl font-semibold text-navy">
                    {formatInrFromPaise(order.totalPaise)}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/invoice/order/${encodeURIComponent(order.publicReference)}`}
                      className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
                    >
                      Print Invoice
                    </Link>
                    {order.paymentMethod === "cod" &&
                    order.paymentStatus !== "paid" &&
                    order.orderStatus !== "cancelled" ? (
                      <button
                        type="button"
                        onClick={() => markCodPaid(order.publicReference)}
                        className="inline-flex min-h-11 items-center rounded-lg border border-emerald-700/40 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                      >
                        Mark Cash Collected
                      </button>
                    ) : null}
                    {action ? (
                      <button
                        type="button"
                        onClick={() => advanceFulfilment(order.publicReference, action.next)}
                        className="bakinfy-pressable inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
                      >
                        {action.label}
                      </button>
                    ) : null}
                    {order.fulfilmentStatus !== "delivered" &&
                    order.fulfilmentStatus !== "picked_up" &&
                    order.fulfilmentStatus !== "cancelled" ? (
                      <button
                        type="button"
                        onClick={() => advanceFulfilment(order.publicReference, "cancelled")}
                        className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-cocoa hover:text-navy"
                      >
                        Cancel Order
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </AdminShell>
  );
}
