import type { Metadata } from "next";
import Link from "next/link";
import { BAKINFY_CONTACT } from "../../lib/corporate-data";

export const metadata: Metadata = {
  title: "You're Offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-navy font-display text-4xl font-semibold text-ivory shadow-soft">
        B
      </div>
      <h1 className="mt-6 font-display text-3xl font-medium text-navy sm:text-4xl">
        You&apos;re offline right now
      </h1>
      <p className="mt-2.5 max-w-sm text-sm leading-6 text-cocoa">
        Check your internet connection to browse fresh 100% eggless cakes, or reach our kitchen directly by call or WhatsApp.
      </p>
      <div className="mt-7 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Link
          href="/"
          className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Try again
        </Link>
        <a
          href={BAKINFY_CONTACT.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-full border border-navy/25 bg-surface px-5 py-2.5 text-sm font-semibold text-navy hover:border-navy hover:bg-navy hover:text-ivory"
        >
          WhatsApp
        </a>
        <a
          href={BAKINFY_CONTACT.phoneHref}
          className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-full border border-navy/25 bg-surface px-5 py-2.5 text-sm font-semibold text-navy hover:border-navy hover:bg-navy hover:text-ivory"
        >
          Call
        </a>
      </div>
    </div>
  );
}
