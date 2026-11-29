import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { PrintInvoiceButton } from "../../../../components/print-invoice-button";
import { getAdminSessionToken } from "../../../../lib/admin-session";
import { getPartnerSessionToken } from "../../../../lib/partner-session";
import { dispatchToBackendJson } from "../../../../lib/server-bff";

export const metadata: Metadata = {
  title: "Partner Wholesale Invoice",
  robots: { index: false, follow: false },
};

interface PartnerInvoiceResponse {
  mode: "invoice" | "challan";
  invoiceProfile: {
    tradeName: string;
    legalName: string;
    addressLine: string;
    phone: string;
    email: string;
    gstin: string;
    fssai: string;
    invoicePrefix: string;
    gstPercent: number;
  };
  partner: {
    id: string;
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    locality: string;
    city: string;
    businessType: string;
    discountPercent: number;
  };
  order: {
    referenceCode: string;
    requestedDispatchDate: string;
    note: string;
    dispatchStatus: string;
    paymentStatus: string;
    paymentReference: string | null;
    paymentVerifiedBy: string | null;
    billedPaise: number | null;
    createdAt: string;
    items: readonly {
      sku: string;
      productTitle: string;
      variantLabel: string;
      quantity: number;
      retailUnitPricePaise: number | null;
      discountPercentApplied: number;
      unitPricePaise: number | null;
      lineTotalPaise: number | null;
    }[];
  };
}

async function PartnerInvoiceContent({
  params,
}: {
  params: Promise<{ referenceCode: string }>;
}) {
  const { referenceCode } = await params;
  const adminToken = await getAdminSessionToken();
  const partnerToken = await getPartnerSessionToken();

  let data: PartnerInvoiceResponse | null = null;
  let viewer: "admin" | "partner" = "partner";

  try {
    if (adminToken) {
      viewer = "admin";
      const res = await dispatchToBackendJson(null, {
        method: "GET",
        path: `/admin/partners/orders/${encodeURIComponent(referenceCode)}`,
        headers: { "x-admin-session": adminToken },
      });
      if (res.status >= 200 && res.status < 300) {
        const json = res.payload as { data?: PartnerInvoiceResponse };
        if (json.data) data = json.data;
      }
    } else if (partnerToken) {
      viewer = "partner";
      const res = await dispatchToBackendJson(null, {
        method: "GET",
        path: `/partners/orders/${encodeURIComponent(referenceCode)}`,
        headers: { "x-partner-session": partnerToken },
      });
      if (res.status >= 200 && res.status < 300) {
        const json = res.payload as { data?: PartnerInvoiceResponse };
        if (json.data) data = json.data;
      }
    }
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="font-display text-3xl font-medium text-navy">
          Partner Sign-In Required
        </h1>
        <p className="mt-2 text-sm text-cocoa">
          Sign in to the Partner Portal or Admin Factory Control Tower to view and print this dispatch invoice.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/partners/login"
            className="inline-flex min-h-10 items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            Partner Sign-In
          </Link>
          <Link
            href="/admin/partners"
            className="inline-flex min-h-10 items-center rounded-lg border border-border bg-background px-5 text-xs font-semibold text-navy"
          >
            Admin Control
          </Link>
        </div>
      </div>
    );
  }

  const { invoiceProfile, partner, order, mode } = data;
  const isChallan = mode === "challan";

  const retailTotalPaise = order.items.reduce(
    (sum, item) => sum + (item.retailUnitPricePaise ?? 0) * item.quantity,
    0,
  );
  const billedPaise = order.billedPaise ?? 0;
  const discountSavedPaise =
    retailTotalPaise > billedPaise ? retailTotalPaise - billedPaise : 0;
  const taxDivisor =
    invoiceProfile.gstPercent > 0 ? 1 + invoiceProfile.gstPercent / 100 : 1;
  const taxablePaise =
    invoiceProfile.gstPercent > 0
      ? Math.round(billedPaise / taxDivisor)
      : billedPaise;
  const gstPaise = invoiceProfile.gstPercent > 0 ? billedPaise - taxablePaise : 0;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={viewer === "admin" ? "/admin/partners" : "/partners/portal"}
          className="inline-flex min-h-10 items-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-navy"
        >
          ← Back to {viewer === "admin" ? "Factory Control Tower" : "Partner Portal"}
        </Link>
        <PrintInvoiceButton
          label={isChallan ? "Print / Save Delivery Challan" : "Print / Save Partner Invoice"}
        />
      </div>

      <article className="rounded-2xl border border-border bg-white p-6 text-slate-900 shadow-card sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-navy pb-6">
          <div>
            <p className="font-display text-3xl font-semibold tracking-tight text-navy">
              {invoiceProfile.tradeName} — Central Kitchen
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              {invoiceProfile.legalName}
            </p>
            <p className="text-xs text-slate-600">{invoiceProfile.addressLine}</p>
            <p className="text-xs text-slate-600">
              Phone: {invoiceProfile.phone} · Email: {invoiceProfile.email}
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-700">
              GSTIN: {invoiceProfile.gstin} · FSSAI: {invoiceProfile.fssai}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-bold tracking-[0.14em] text-navy uppercase">
              {isChallan
                ? "Factory Delivery Challan"
                : "B2B Partner Wholesale Invoice"}
            </p>
            <p className="mt-1 font-mono text-base font-bold text-slate-900">
              {invoiceProfile.invoicePrefix}-{order.referenceCode}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Indent Ref: {order.referenceCode}
            </p>
            <p className="text-xs text-slate-600">
              Date: {new Date(order.createdAt).toLocaleDateString("en-IN")}
            </p>
            {!isChallan ? (
              <p className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-navy uppercase">
                Payment: {order.paymentStatus}
              </p>
            ) : null}
          </div>
        </header>

        <section className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-navy uppercase">Bill &amp; Dispatch To</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {partner.shopName}
            </p>
            <p className="text-slate-700">
              Owner: {partner.ownerName} ({partner.businessType})
            </p>
            <p className="text-slate-700">
              {partner.locality}, {partner.city}
            </p>
            {partner.phone ? <p className="text-slate-700">Phone: {partner.phone}</p> : null}
          </div>
          <div className="sm:text-right">
            <p className="font-semibold text-navy uppercase">Dispatch Logistics</p>
            <p className="mt-1 font-medium text-slate-900">
              Batch: {order.requestedDispatchDate}
            </p>
            <p className="text-slate-700 capitalize">
              Status: {order.dispatchStatus.replace(/_/g, " ")}
            </p>
            {!isChallan ? (
              <p className="mt-1 font-semibold text-navy">
                Agreed Partner Trade Discount: {partner.discountPercent}% Off Retail MRP
              </p>
            ) : null}
            {order.paymentReference ? (
              <p className="mt-1 font-mono text-[11px] text-slate-700">
                UTR / Receipt Ref: {order.paymentReference}
              </p>
            ) : null}
          </div>
        </section>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-navy uppercase">
                <th className="py-2.5 pr-3">SKU</th>
                <th className="py-2.5 pr-3">Item &amp; Pack</th>
                <th className="py-2.5 pr-3">Qty</th>
                {!isChallan ? (
                  <>
                    <th className="py-2.5 pr-3 text-right">Retail MRP</th>
                    <th className="py-2.5 pr-3 text-right">
                      Partner Rate ({partner.discountPercent}% Off)
                    </th>
                    <th className="py-2.5 text-right">Line Total</th>
                  </>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-200">
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-600">
                    {item.sku}
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-slate-900">
                      {item.productTitle} ({item.variantLabel})
                    </p>
                  </td>
                  <td className="py-3 pr-3 font-mono font-semibold">{item.quantity}</td>
                  {!isChallan ? (
                    <>
                      <td className="py-3 pr-3 text-right text-slate-500 line-through">
                        {item.retailUnitPricePaise !== null
                          ? formatInrFromPaise(item.retailUnitPricePaise)
                          : "—"}
                      </td>
                      <td className="py-3 pr-3 text-right font-semibold text-slate-800">
                        {item.unitPricePaise !== null
                          ? formatInrFromPaise(item.unitPricePaise)
                          : "—"}
                      </td>
                      <td className="py-3 text-right font-semibold text-slate-900">
                        {item.lineTotalPaise !== null
                          ? formatInrFromPaise(item.lineTotalPaise)
                          : "—"}
                      </td>
                    </>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {order.note ? (
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
            <strong>Kitchen Dispatch Note:</strong> {order.note}
          </p>
        ) : null}

        {!isChallan ? (
          <section className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-xs">
              {retailTotalPaise > 0 ? (
                <div className="flex justify-between text-slate-700">
                  <span>Retail Value (X)</span>
                  <span>{formatInrFromPaise(retailTotalPaise)}</span>
                </div>
              ) : null}
              {discountSavedPaise > 0 ? (
                <div className="flex justify-between font-semibold text-emerald-800">
                  <span>Partner Margin ({partner.discountPercent}% Off)</span>
                  <span>− {formatInrFromPaise(discountSavedPaise)}</span>
                </div>
              ) : null}
              {invoiceProfile.gstPercent > 0 ? (
                <>
                  <div className="flex justify-between text-slate-700">
                    <span>Taxable Value</span>
                    <span>{formatInrFromPaise(taxablePaise)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>CGST ({(invoiceProfile.gstPercent / 2).toFixed(1)}%)</span>
                    <span>{formatInrFromPaise(Math.floor(gstPaise / 2))}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>SGST ({(invoiceProfile.gstPercent / 2).toFixed(1)}%)</span>
                    <span>{formatInrFromPaise(Math.ceil(gstPaise / 2))}</span>
                  </div>
                </>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Wholesale total INR (configure GST % &amp; GSTIN in Admin → Control &amp; Audit).
                </p>
              )}
              <div className="flex justify-between border-t-2 border-navy pt-2 text-base font-bold text-navy">
                <span>Net Payable</span>
                <span>{formatInrFromPaise(billedPaise)}</span>
              </div>
            </div>
          </section>
        ) : null}

        <section className="mt-10 grid grid-cols-2 gap-8 border-t border-slate-300 pt-6 text-xs">
          <div>
            <p className="font-semibold text-navy">Factory Dispatch Sign-Off</p>
            <p className="mt-8 border-t border-dashed border-slate-400 pt-1 text-[11px] text-slate-600">
              BAKINFY Kitchen Supervisor &amp; Stamp
            </p>
          </div>
          <div>
            <p className="font-semibold text-navy">Partner Shop Receipt Confirmation</p>
            <p className="mt-8 border-t border-dashed border-slate-400 pt-1 text-[11px] text-slate-600">
              Receiver Signature ({partner.shopName})
            </p>
          </div>
        </section>
      </article>
    </div>
  );
}

export default function PartnerInvoicePage({
  params,
}: {
  params: Promise<{ referenceCode: string }>;
}) {
  return (
    <div className="min-h-dvh bg-background px-4 py-8 sm:px-6 print:bg-white print:p-0">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl rounded-xl border border-border bg-surface p-8 text-sm text-cocoa">
            Generating printable Partner Wholesale Invoice…
          </div>
        }
      >
        <PartnerInvoiceContent params={params} />
      </Suspense>
    </div>
  );
}
