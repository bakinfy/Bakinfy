import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { CheckoutClient } from "../../components/checkout-client";
import { getVerifiedCustomerSession } from "../../lib/customer-session";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your BAKINFY cake order with Varanasi delivery slot selection and secure Razorpay payment.",
  robots: { index: false, follow: false },
};

async function CheckoutWithSession() {
  const session = await getVerifiedCustomerSession();
  return (
    <CheckoutClient
      signedInCustomer={
        session
          ? {
              name: session.name,
              email: session.email ?? "",
              phone: session.phone ?? "",
              provider: session.provider,
            }
          : null
      }
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-3 sm:px-6 sm:pt-6 lg:px-8 lg:py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: "Checkout" },
        ]}
      />

      <header className="mt-3 border-b border-border pb-3 sm:mt-4 sm:pb-4">
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:text-4xl">
          Checkout
        </h1>
        <p className="mt-0.5 text-xs text-cocoa sm:text-sm">
          Quick 3-step checkout · UPI, Cards, or Cash on Delivery.
        </p>
      </header>

      <div className="mt-4 sm:mt-6">
        <Suspense
          fallback={
            <div className="grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="h-96 rounded-2xl border border-border bg-surface lg:col-span-7" />
              <div className="h-80 rounded-2xl border border-border bg-surface lg:col-span-5" />
            </div>
          }
        >
          <CheckoutWithSession />
        </Suspense>
      </div>
    </div>
  );
}
