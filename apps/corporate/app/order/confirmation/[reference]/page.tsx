import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { Breadcrumbs } from "../../../../components/breadcrumbs";
import { CheckCircleIcon } from "../../../../components/icons";
import { getCustomerSessionToken } from "../../../../lib/customer-session";
import { dispatchToBackendJson } from "../../../../lib/server-bff";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

interface OrderDetailPayload {
  publicReference: string;
  orderStatus: string;
  paymentMethod?: "razorpay" | "cod";
  paymentStatus: string;
  fulfilmentStatus: string;
  subtotalPaise: number;
  discountPaise?: number;
  couponCode?: string | null;
  deliveryPaise: number;
  totalPaise: number;
  customerName: string;
  recipientName?: string;
  recipientPhone?: string;
  giftNote?: string;
  deliveryArea: string;
  addressLine1: string;
  pincode: string;
  deliveryDate: string;
  deliverySlotLabel: string;
  items: readonly {
    productTitle: string;
    variantLabel: string;
    quantity: number;
    lineTotalPaise: number;
    cakeMessage?: string;
  }[];
}

async function OrderConfirmationContent({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { reference } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  const customerToken = await getCustomerSessionToken();

  let order: OrderDetailPayload | null = null;
  let errorMsg = "";

  try {
    const { status, payload } = await dispatchToBackendJson(null, {
      method: "GET",
      path: `/orders/${encodeURIComponent(reference)}`,
      query: token ? { token } : undefined,
      headers: customerToken ? { "x-customer-session": customerToken } : undefined,
    });
    const body = payload as {
      data?: OrderDetailPayload;
      error?: { message?: string };
    };
    if (status >= 200 && status < 300 && body.data) {
      order = body.data;
    } else {
      errorMsg =
        body.error?.message ??
        "Valid verification token required to view order confirmation.";
    }
  } catch {
    errorMsg = "Unable to load order confirmation from BAKINFY.";
  }

  if (!order) {
    return (
      <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="font-display text-3xl font-medium text-navy">
          Order Verification Required
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-cocoa">
          {errorMsg}
        </p>
        <Link
          href="/shop"
          className="bakinfy-pressable mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Back to Menu
        </Link>
      </div>
    );
  }

  const isCod = order.paymentMethod === "cod";
  const isPaid = order.paymentStatus === "paid";

  return (
    <div className="mt-8 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
      <div className="flex items-start gap-3">
        <CheckCircleIcon className="mt-1 size-6 shrink-0 text-emerald-700" />
        <div>
          <span className="inline-block rounded-sm bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
            Order Reference: {order.publicReference}
          </span>
          <h1 className="mt-3 font-display text-3xl font-medium text-navy sm:text-5xl">
            {isCod && !isPaid
              ? `Order Confirmed, ${order.customerName}`
              : `Thank you, ${order.customerName}`}
          </h1>
          <p className="mt-2 text-sm text-cocoa">
            Delivering to {order.addressLine1}, {order.deliveryArea} ({order.pincode}) ·{" "}
            {order.deliveryDate} · {order.deliverySlotLabel}
          </p>
          {order.recipientName || order.recipientPhone ? (
            <p className="mt-1 text-xs font-medium text-navy">
              Gift Recipient: {order.recipientName || "Recipient"}
              {order.recipientPhone ? ` (${order.recipientPhone})` : ""}
              {order.giftNote ? ` · Card Note: "${order.giftNote}"` : ""}
            </p>
          ) : null}
        </div>
      </div>

      {/* Separate Order / Payment / Fulfilment State Machines (docs/06 §5) */}
      <div className="mt-6 grid grid-cols-1 gap-3 border-y border-border py-5 sm:grid-cols-3">
        <div className="rounded-xl bg-background p-3.5">
          <p className="text-xs font-semibold text-cocoa uppercase">Order Status</p>
          <p className="mt-1 font-semibold text-navy capitalize">
            {order.orderStatus.replace(/_/g, " ")}
          </p>
        </div>
        <div className="rounded-xl bg-background p-3.5">
          <p className="text-xs font-semibold text-cocoa uppercase">Payment</p>
          <p
            className={`mt-1 font-semibold capitalize ${
              isPaid ? "text-emerald-800" : isCod ? "text-caramel" : "text-navy"
            }`}
          >
            {isCod
              ? isPaid
                ? "Cash on Delivery (Paid)"
                : "Cash on Delivery"
              : order.paymentStatus.replace(/_/g, " ")}
          </p>
        </div>
        <div className="rounded-xl bg-background p-3.5">
          <p className="text-xs font-semibold text-cocoa uppercase">Fulfilment</p>
          <p className="mt-1 font-semibold text-navy capitalize">
            {order.fulfilmentStatus.replace(/_/g, " ")}
          </p>
        </div>
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {order.items.map((item) => (
          <li
            key={`${item.productTitle}-${item.variantLabel}`}
            className="flex items-center justify-between gap-4 text-sm"
          >
            <div>
              <p className="font-semibold text-navy">
                {item.productTitle} ({item.variantLabel}) × {item.quantity}
              </p>
              {item.cakeMessage ? (
                <p className="text-xs text-cocoa">
                  Message: &ldquo;{item.cakeMessage}&rdquo;
                </p>
              ) : null}
            </div>
            <span className="font-semibold text-navy">
              {formatInrFromPaise(item.lineTotalPaise)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 font-semibold text-navy">
        <div>
          {order.discountPaise && order.discountPaise > 0 ? (
            <p className="text-xs font-medium text-emerald-800">
              Promo {order.couponCode ?? ""} saved{" "}
              {formatInrFromPaise(order.discountPaise)}
            </p>
          ) : null}
          <span className="text-sm text-cocoa">
            {isCod && !isPaid ? "Pay on Delivery: " : "Total Paid: "}
          </span>
          <span className="font-display text-2xl">
            {formatInrFromPaise(order.totalPaise)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`https://wa.me/918318000757?text=${encodeURIComponent(`Hello BAKINFY, checking on my Order ${order.publicReference} (${formatInrFromPaise(order.totalPaise)}).`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-lg border border-navy bg-background px-4 py-2 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
          >
            WhatsApp Kitchen Help
          </a>
          <Link
            href={`/invoice/order/${encodeURIComponent(order.publicReference)}?token=${encodeURIComponent(token)}`}
            className="bakinfy-pressable inline-flex min-h-10 items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
          >
            Print / Save PDF Invoice →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: "Order Confirmation" },
        ]}
      />

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
            Verifying order confirmation…
          </div>
        }
      >
        <OrderConfirmationContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
