import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  AccountClient,
  type AccountOrderSummary,
  type AccountQuoteSummary,
} from "../../components/account-client";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { getCustomerSessionToken } from "../../lib/customer-session";
import { dispatchToBackendJson } from "../../lib/server-bff";

export const metadata: Metadata = {
  title: "My Account & Orders",
  description:
    "View your BAKINFY order history, GST invoices, custom-cake quotes, and reorder favourites in one click.",
  robots: { index: false, follow: false },
};

async function AccountContent() {
  const token = await getCustomerSessionToken();
  if (!token) {
    redirect("/login?next=%2Faccount");
  }

  const { status, payload } = await dispatchToBackendJson(null, {
    method: "GET",
    path: "/account/overview",
    headers: { "x-customer-session": token },
  });

  if (status === 401) {
    redirect("/login?next=%2Faccount");
  }

  const json = payload as {
    data?: {
      customer: {
        id: string;
        email?: string | null;
        phone?: string | null;
        name: string;
        provider: "phone" | "email" | "google";
      };
      orders: AccountOrderSummary[];
      quotes: AccountQuoteSummary[];
    };
  };

  if (status < 200 || status >= 300 || !json.data) {
    redirect("/login?next=%2Faccount");
  }

  return (
    <AccountClient
      customer={json.data.customer}
      orders={json.data.orders}
      quotes={json.data.quotes}
    />
  );
}

export default function CustomerAccountPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Account" }]} />

      <header className="mt-6 border-b border-border pb-6">
        <h1 className="font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl">
          My Account
        </h1>
        <p className="mt-2 text-sm text-cocoa">
          Order history, GST invoices, and 1-click cake reordering.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />
        }
      >
        <AccountContent />
      </Suspense>
    </div>
  );
}
