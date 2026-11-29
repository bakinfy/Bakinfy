import { Suspense } from "react";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import { fetchAdminApi } from "../../../lib/admin-session";

interface OverviewData {
  totalOrders: number;
  paidRevenuePaise: number;
  activeProducts: number;
  pendingQuotes: number;
  recentOrders: readonly {
    publicReference: string;
    customerName: string;
    totalPaise: number;
    orderStatus: string;
    paymentStatus: string;
    fulfilmentStatus: string;
  }[];
}

interface ControlSummary {
  currentUser: { name: string; staffRole: string };
  fraudSignals: { totalRedFlags: number };
  pendingRequestsCount: number;
}

async function DashboardContent() {
  const [data, control] = await Promise.all([
    fetchAdminApi<OverviewData>("/admin/overview"),
    fetchAdminApi<ControlSummary>("/admin/control").catch(() => null),
  ]);

  return (
    <>
      {control ? (
        <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/50 bg-surface p-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-cocoa uppercase">
              Founder Control &amp; Security ({control.currentUser.staffRole.replace(/_/g, " ")})
            </p>
            <p className="mt-1 font-display text-2xl font-medium text-navy">
              {control.fraudSignals.totalRedFlags} Active Red Flag(s) ·{" "}
              {control.pendingRequestsCount} Pending Owner Request(s)
            </p>
            <p className="mt-0.5 text-xs text-cocoa">
              Unconfirmed factory dispatches, unpaid bills, high-wastage flags, and immutable audit trail.
            </p>
          </div>
          <Link
            href="/admin/control"
            className="bakinfy-pressable inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground"
          >
            Open Control &amp; Audit Tower →
          </Link>
        </section>
      ) : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold text-cocoa uppercase">Total Orders</p>
          <p className="mt-2 font-display text-4xl font-medium text-navy">
            {data.totalOrders}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold text-cocoa uppercase">Paid Revenue</p>
          <p className="mt-2 font-display text-4xl font-medium text-navy">
            {formatInrFromPaise(data.paidRevenuePaise)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold text-cocoa uppercase">Active Products</p>
          <p className="mt-2 font-display text-4xl font-medium text-navy">
            {data.activeProducts}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold text-cocoa uppercase">Pending Quotes</p>
          <p className="mt-2 font-display text-4xl font-medium text-navy">
            {data.pendingQuotes}
          </p>
        </div>
      </div>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/admin/products"
          className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-gold"
        >
          <p className="font-display text-xl font-medium text-navy">
            Menu, Photos &amp; Videos →
          </p>
          <p className="mt-1 text-xs text-cocoa">
            Add, edit, hide, or delete cakes, media, variants, and INR prices.
          </p>
        </Link>
        <Link
          href="/admin/categories"
          className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-gold"
        >
          <p className="font-display text-xl font-medium text-navy">
            Categories &amp; Covers →
          </p>
          <p className="mt-1 text-xs text-cocoa">
            Edit collection titles, cover photos, display order, and visibility.
          </p>
        </Link>
        <Link
          href="/admin/content"
          className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-gold"
        >
          <p className="font-display text-xl font-medium text-navy">
            Homepage &amp; Hero →
          </p>
          <p className="mt-1 text-xs text-cocoa">
            Update Hero banner photos/videos, headlines, and Our Kitchen craft.
          </p>
        </Link>
      </section>

      <section className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-medium text-navy">
            Recent Orders
          </h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-navy underline">
            Manage all orders
          </Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-cocoa">
            No customer orders placed in this session yet. Place an order on{" "}
            <span className="font-semibold text-navy">www.bakinfy.com</span> to see it
            appear here in real time.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {data.recentOrders.map((order) => (
              <li
                key={order.publicReference}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-sm"
              >
                <div>
                  <p className="font-mono font-semibold text-navy">
                    {order.publicReference}
                  </p>
                  <p className="text-xs text-cocoa">
                    {order.customerName} · {order.paymentStatus} ·{" "}
                    {order.fulfilmentStatus.replace(/_/g, " ")}
                  </p>
                </div>
                <span className="font-semibold text-navy">
                  {formatInrFromPaise(order.totalPaise)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Operations Overview
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Live bakery storefront metrics, orders, and quotes.
        </p>
      </header>

      <div className="mt-6">
        <Suspense
          fallback={
            <div className="rounded-xl border border-border bg-surface p-6 text-sm text-cocoa">
              Loading dashboard…
            </div>
          }
        >
          <DashboardContent />
        </Suspense>
      </div>
    </AdminShell>
  );
}
