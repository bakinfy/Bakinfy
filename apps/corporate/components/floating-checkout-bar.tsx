"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { ArrowRightIcon } from "./icons";
import { useStorefront, useStorefrontData } from "./storefront-provider";

const noopSubscribe = () => () => {};

const HIDDEN_PREFIXES = [
  "/checkout",
  "/products/",
  "/admin",
  "/partners",
  "/invoice",
  "/order/",
] as const;

export function CartClearanceSpacer() {
  const pathname = usePathname();
  const { totalBagCount } = useStorefrontData();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  if (!hydrated || totalBagCount <= 0) {
    return null;
  }

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return <div aria-hidden="true" className="h-24 w-full shrink-0" />;
}

function CheckoutBarButton() {
  const [opening, setOpening] = useState(false);

  return (
    <Link
      href="/checkout"
      prefetch={true}
      aria-busy={opening}
      onClick={(e) => {
        e.stopPropagation();
        setOpening(true);
      }}
      className="bakinfy-pressable inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-navy shadow-soft"
    >
      <span>{opening ? "Opening…" : "Checkout"}</span>
      <ArrowRightIcon className="size-3.5" />
    </Link>
  );
}

export function FloatingCheckoutBar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    totalBagCount,
    subtotalPaise,
    setBagOpen,
    isBagOpen,
    isSearchOpen,
    isMobileNavOpen,
    isLocationModalOpen,
  } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const isHidden =
    !hydrated ||
    totalBagCount <= 0 ||
    isBagOpen ||
    isSearchOpen ||
    isMobileNavOpen ||
    isLocationModalOpen ||
    HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  // Pre-warm /checkout immediately when the user adds an item so tap-to-checkout is instant
  useEffect(() => {
    if (!hydrated || totalBagCount <= 0) return;
    router.prefetch("/checkout");
  }, [hydrated, totalBagCount, router]);

  if (isHidden) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
      <div
        role="region"
        aria-label="Quick checkout bar"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) return;
          setBagOpen(true);
        }}
        className="pointer-events-auto flex w-full max-w-md cursor-pointer items-center justify-between gap-2 rounded-2xl border border-gold/40 bg-navy p-2 pl-4 text-ivory shadow-elevated transition-colors hover:border-gold/70"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setBagOpen(true);
          }}
          aria-label={`View cart, ${totalBagCount} ${totalBagCount === 1 ? "item" : "items"}, ${formatInrFromPaise(subtotalPaise)}`}
          className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
        >
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-xs font-medium whitespace-nowrap text-gold">
              <span>
                {totalBagCount} {totalBagCount === 1 ? "item" : "items"} · View cart
              </span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="size-3 shrink-0" aria-hidden="true">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </p>
            <p className="font-sans text-[17px] font-bold tracking-[-0.015em] text-white tabular-nums">
              {formatInrFromPaise(subtotalPaise)}{" "}
              <span className="text-[11px] font-normal tracking-normal text-ivory/75">
                incl. taxes
              </span>
            </p>
          </div>
        </button>

        <CheckoutBarButton key={pathname} />
      </div>
    </div>
  );
}
