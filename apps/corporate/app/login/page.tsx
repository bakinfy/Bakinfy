import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSupabaseCustomerAuthStatus } from "@bakinfy/backend";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { CustomerLoginClient } from "../../components/customer-login-client";
import {
  getVerifiedCustomerSession,
  sanitizeCustomerNextPath,
} from "../../lib/customer-session";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to BAKINFY with Google or Email OTP to view order history and GST invoices, or continue directly with Guest Checkout.",
  robots: { index: false, follow: true },
};

async function CustomerLoginContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const nextPath = sanitizeCustomerNextPath(
    typeof sp.next === "string" ? sp.next : undefined,
  );
  const initialError = typeof sp.error === "string" ? sp.error : undefined;

  const session = await getVerifiedCustomerSession();
  if (session) {
    redirect(nextPath);
  }

  const authStatus = getSupabaseCustomerAuthStatus();
  const phoneOtpEnabled = process.env.NEXT_PUBLIC_ENABLE_PHONE_OTP === "true";

  return (
    <CustomerLoginClient
      supabaseConfigured={authStatus.supabaseConfigured}
      missingEnvKeys={authStatus.missingEnvKeys}
      initialError={initialError}
      nextPath={nextPath}
      phoneOtpEnabled={phoneOtpEnabled}
    />
  );
}

export default function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:py-20">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sign In" }]} />

      <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <span className="inline-block rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
          Optional Customer Account · Instant Sign-In
        </span>
        <h1 className="mt-4 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl">
          Sign In to BAKINFY
        </h1>
        <p className="mt-2 text-sm leading-6 text-cocoa">
          Track all past cake orders, download GST invoices, and auto-fill
          Varanasi checkout details — or order straight as a guest.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 h-56 animate-pulse rounded-xl bg-background" />
          }
        >
          <CustomerLoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
