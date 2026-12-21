"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { ArrowRightIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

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
  const { totalBagCount } = useStorefront();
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
      onClick={() => setOpening(true)}
      className="bakinfy-pressable inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-semibold tracking-[0.08em] text-navy uppercase shadow-soft"
    >
      <span>{opening ? "Opening…" : "Checkout"}</span>
      <ArrowRightIcon className="size-3.5" />
    </Link>
  );
}

export function FloatingCheckoutBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalBagCount, subtotalPaise, setBagOpen } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const isHidden =
    !hydrated ||
    totalBagCount <= 0 ||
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
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div
        role="region"
        aria-label="Quick checkout bar"
        className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-navy px-4 py-2.5 text-ivory shadow-elevated"
      >
        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="min-w-0 text-left"
        >
          <p className="text-[11px] font-semibold tracking-[0.08em] text-gold uppercase">
            {totalBagCount} {totalBagCount === 1 ? "item" : "items"} in cart · View
          </p>
          <p className="font-sans text-[17px] font-bold tracking-[-0.015em] text-white tabular-nums">
            {formatInrFromPaise(subtotalPaise)}{" "}
            <span className="text-[11px] font-normal tracking-normal text-ivory/75">
              incl. taxes
            </span>
          </p>
        </button>

        <CheckoutBarButton key={pathname} />
      </div>
    </div>
  );
}
