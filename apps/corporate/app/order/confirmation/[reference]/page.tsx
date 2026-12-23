import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { Breadcrumbs } from "../../../../components/breadcrumbs";
import { CheckCircleIcon } from "../../../../components/icons";
import { BAKINFY_CONTACT } from "../../../../lib/corporate-data";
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
          <p className="text-xs font-semibold text-cocoa">Order status</p>
          <p className="mt-1 font-semibold text-navy capitalize">
            {order.orderStatus.replace(/_/g, " ")}
          </p>
        </div>
        <div className="rounded-xl bg-background p-3.5">
          <p className="text-xs font-semibold text-cocoa">Payment</p>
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
          <p className="text-xs font-semibold text-cocoa">Fulfilment</p>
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
          <Link
            href={`/invoice/order/${encodeURIComponent(order.publicReference)}?token=${encodeURIComponent(token)}`}
            className="bakinfy-pressable inline-flex min-h-10 items-center rounded-lg border border-navy/25 bg-background px-4 py-2 text-xs font-semibold text-navy hover:border-navy hover:bg-navy hover:text-ivory"
          >
            Print / Save PDF invoice
          </Link>
        </div>
      </div>

      {/* Highlighted WhatsApp & Call Kitchen Help Card */}
      <div className="mt-6 rounded-2xl border border-whatsapp-dark/30 bg-whatsapp/10 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-navy">
              <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2.5 rounded-full bg-whatsapp-dark" />
              </span>
              <span>Need an update or extra change?</span>
            </p>
            <p className="mt-1 text-xs leading-5 text-cocoa sm:text-sm">
              Connect with our kitchen directly for order status, cake message tweaks, or special delivery instructions.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
            <a
              href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(`Hello BAKINFY Kitchen, I have a question/request about my Order ${order.publicReference} (${formatInrFromPaise(order.totalPaise)}, ${order.deliveryDate} · ${order.deliverySlotLabel}).`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bakinfy-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp-dark px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-soft transition-colors hover:bg-emerald-800"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5 shrink-0" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a14 14 0 0 1-5.8-4.9c-.6-.8-1.4-2-1.4-3.1 0-1.1.6-1.6.8-1.9.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.5 1.5.3.1.5.1.7-.1l.9-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.4.1.2.1 1-.1 1.6z" />
              </svg>
              <span>WhatsApp Kitchen Help</span>
            </a>

            <a
              href={BAKINFY_CONTACT.phoneHref}
              className="bakinfy-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/25 bg-surface px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-navy transition-colors hover:border-navy hover:bg-navy hover:text-ivory"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4 shrink-0" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Call {BAKINFY_CONTACT.phoneDisplay}</span>
            </a>
          </div>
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
