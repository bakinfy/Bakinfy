import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { PrintInvoiceButton } from "../../../../components/print-invoice-button";
import { getAdminSessionToken } from "../../../../lib/admin-session";
import { getCustomerSessionToken } from "../../../../lib/customer-session";
import { dispatchToBackendJson } from "../../../../lib/server-bff";

export const metadata: Metadata = {
  title: "Customer Tax Invoice",
  robots: { index: false, follow: false },
};

interface InvoiceProfile {
  tradeName: string;
  legalName: string;
  addressLine: string;
  phone: string;
  email: string;
  gstin: string;
  fssai: string;
  invoicePrefix: string;
  gstPercent: number;
}

interface OrderInvoicePayload {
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
  customerPhone?: string;
  customerEmail?: string;
  deliveryArea: string;
  addressLine1: string;
  landmark?: string;
  pincode: string;
  deliveryDate: string;
  deliverySlotLabel: string;
  createdAt: string;
  items: readonly {
    productTitle: string;
    variantLabel: string;
    quantity: number;
    lineTotalPaise: number;
    cakeMessage?: string;
  }[];
}

async function OrderInvoiceContent({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { reference } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  const adminToken = await getAdminSessionToken();
  const customerToken = await getCustomerSessionToken();

  let order: OrderInvoicePayload | null = null;
  let profile: InvoiceProfile = {
    tradeName: "BAKINFY",
    legalName: "BAKINFY Artisan Bakery (Varanasi)",
    addressLine: "Varanasi, Uttar Pradesh, India",
    phone: "+91 83180 00757",
    email: "hello@bakinfy.com",
    gstin: "TBD",
    fssai: "TBD",
    invoicePrefix: "INV-BKF",
    gstPercent: 0,
  };

  try {
    const profileRes = await dispatchToBackendJson(null, {
      method: "GET",
      path: "/invoice-profile",
    });
    if (profileRes.status >= 200 && profileRes.status < 300) {
      const pJson = profileRes.payload as {
        data?: { invoiceProfile?: InvoiceProfile };
      };
      if (pJson.data?.invoiceProfile) {
        profile = pJson.data.invoiceProfile;
      }
    }

    if (token || customerToken) {
      const res = await dispatchToBackendJson(null, {
        method: "GET",
        path: `/orders/${encodeURIComponent(reference)}`,
        query: token ? { token } : undefined,
        headers: customerToken
          ? { "x-customer-session": customerToken }
          : undefined,
      });
      if (res.status >= 200 && res.status < 300) {
        const json = res.payload as { data?: OrderInvoicePayload };
        if (json.data) order = json.data;
      }
    }
    if (!order && adminToken) {
      const res = await dispatchToBackendJson(null, {
        method: "GET",
        path: `/admin/orders/${encodeURIComponent(reference)}`,
        headers: { "x-admin-session": adminToken },
      });
      if (res.status >= 200 && res.status < 300) {
        const json = res.payload as { data?: OrderInvoicePayload };
        if (json.data) order = json.data;
      }
    }
  } catch {
    order = null;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="font-display text-3xl font-medium text-navy">
          Invoice Access Protected
        </h1>
        <p className="mt-2 text-sm text-cocoa">
          Open this invoice from your Order Confirmation link or sign in via Admin Orders.
        </p>
        <Link
          href="/track-order"
          className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground"
        >
          Track Customer Order
        </Link>
      </div>
    );
  }

  const taxDivisor = profile.gstPercent > 0 ? 1 + profile.gstPercent / 100 : 1;
  const taxablePaise =
    profile.gstPercent > 0 ? Math.round(order.totalPaise / taxDivisor) : order.totalPaise;
  const gstPaise = profile.gstPercent > 0 ? order.totalPaise - taxablePaise : 0;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={
            token
              ? `/order/confirmation/${encodeURIComponent(order.publicReference)}?token=${encodeURIComponent(token)}`
              : "/admin/orders"
          }
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-navy"
        >
          ← Back
        </Link>
        <PrintInvoiceButton label="Print / Save PDF Invoice" />
      </div>

      <article className="rounded-2xl border border-border bg-white p-6 text-slate-900 shadow-card sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-navy pb-6">
          <div>
            <p className="font-display text-3xl font-semibold tracking-tight text-navy">
              {profile.tradeName}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              {profile.legalName}
            </p>
            <p className="text-xs text-slate-600">{profile.addressLine}</p>
            <p className="text-xs text-slate-600">
              Phone: {profile.phone} · Email: {profile.email}
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-700">
              GSTIN: {profile.gstin} · FSSAI: {profile.fssai}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-bold tracking-[0.14em] text-navy uppercase">
              Retail Tax Invoice
            </p>
            <p className="mt-1 font-mono text-base font-bold text-slate-900">
              {profile.invoicePrefix}-{order.publicReference}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Order Ref: {order.publicReference}
            </p>
            <p className="text-xs text-slate-600">
              Date: {new Date(order.createdAt).toLocaleDateString("en-IN")}
            </p>
            <p className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-navy uppercase">
              {order.paymentMethod === "cod"
                ? `COD (${order.paymentStatus})`
                : `Payment: ${order.paymentStatus}`}
            </p>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-navy uppercase">Billed &amp; Delivered To</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {order.customerName}
            </p>
            {order.customerPhone ? <p className="text-slate-700">{order.customerPhone}</p> : null}
            {order.customerEmail ? <p className="text-slate-700">{order.customerEmail}</p> : null}
            <p className="mt-1 text-slate-700">
              {order.addressLine1}
              {order.landmark ? `, ${order.landmark}` : ""}
            </p>
            <p className="text-slate-700">
              {order.deliveryArea} — {order.pincode}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-semibold text-navy uppercase">Delivery Schedule</p>
            <p className="mt-1 font-medium text-slate-900">{order.deliveryDate}</p>
            <p className="text-slate-700">{order.deliverySlotLabel}</p>
            <p className="mt-2 text-slate-700 capitalize">
              Fulfilment: {order.fulfilmentStatus.replace(/_/g, " ")}
            </p>
          </div>
        </section>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-navy uppercase">
                <th className="py-2.5 pr-3">#</th>
                <th className="py-2.5 pr-3">Item &amp; Variant</th>
                <th className="py-2.5 pr-3">Qty</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-200">
                  <td className="py-3 pr-3 font-mono text-slate-600">{idx + 1}</td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-slate-900">
                      {item.productTitle} ({item.variantLabel})
                    </p>
                    {item.cakeMessage ? (
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        Cake Note: &ldquo;{item.cakeMessage}&rdquo;
                      </p>
                    ) : null}
                  </td>
                  <td className="py-3 pr-3 font-mono">{item.quantity}</td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {formatInrFromPaise(item.lineTotalPaise)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-700">
              <span>Items Subtotal</span>
              <span>{formatInrFromPaise(order.subtotalPaise)}</span>
            </div>
            {order.discountPaise && order.discountPaise > 0 ? (
              <div className="flex justify-between text-emerald-800">
                <span>Promo Discount ({order.couponCode ?? "PROMO"})</span>
                <span>−{formatInrFromPaise(order.discountPaise)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-slate-700">
              <span>Delivery &amp; Packaging</span>
              <span>{formatInrFromPaise(order.deliveryPaise)}</span>
            </div>
            {profile.gstPercent > 0 ? (
              <>
                <div className="flex justify-between text-slate-700">
                  <span>Taxable Value</span>
                  <span>{formatInrFromPaise(taxablePaise)}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>CGST ({(profile.gstPercent / 2).toFixed(1)}%)</span>
                  <span>{formatInrFromPaise(Math.floor(gstPaise / 2))}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>SGST ({(profile.gstPercent / 2).toFixed(1)}%)</span>
                  <span>{formatInrFromPaise(Math.ceil(gstPaise / 2))}</span>
                </div>
              </>
            ) : (
              <p className="text-[11px] text-slate-500">
                Prices are INR inclusive (GST slab configurable in Admin).
              </p>
            )}
            <div className="flex justify-between border-t-2 border-navy pt-2 text-base font-bold text-navy">
              <span>Grand Total</span>
              <span>{formatInrFromPaise(order.totalPaise)}</span>
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-[11px] text-slate-500">
          Thank you for celebrating with BAKINFY (100% Eggless Artisan Bakery, Varanasi). Computer-generated invoice.
        </footer>
      </article>
    </div>
  );
}

export default function OrderInvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="min-h-dvh bg-background px-4 py-8 sm:px-6 print:bg-white print:p-0">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-8 text-sm text-cocoa">
            Generating printable invoice…
          </div>
        }
      >
        <OrderInvoiceContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
