"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

const HIDDEN_PREFIXES = [
  "/admin",
  "/checkout",
  "/invoice",
  "/partners/portal",
  "/order/",
  "/products/",
] as const;

function formatProductSlugTitle(pathname: string): string | null {
  if (!pathname.startsWith("/products/")) return null;
  const slug = pathname.slice("/products/".length).split("/")[0] ?? "";
  if (!slug) return null;
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function buildWhatsAppOrderMessage(params: {
  pathname: string;
  locationLabel: string | null;
  bagSummary: string | null;
}): string {
  const areaLine = params.locationLabel
    ? `• Area / Pincode: ${params.locationLabel}`
    : "• Area / Pincode:";

  if (params.bagSummary) {
    return [
      "Hi BAKINFY! I would like to place this order on WhatsApp:",
      `• Items: ${params.bagSummary}`,
      areaLine,
      "• Delivery Date & Slot:",
      "Please help me confirm!",
    ].join("\n");
  }

  const productTitle = formatProductSlugTitle(params.pathname);
  if (productTitle) {
    return [
      `Hi BAKINFY! I want to order: ${productTitle} (100% Eggless)`,
      "• Weight / Size (250g / 500g / 1kg): 500 g",
      areaLine,
      "• Delivery Date & Slot:",
      "Please share total & confirm!",
    ].join("\n");
  }

  if (params.pathname.startsWith("/custom-cakes")) {
    return [
      "Hi BAKINFY! I want a quote for a 100% eggless Custom Celebration Cake:",
      "• Occasion & Weight / Tiers:",
      "• Event Date:",
      areaLine,
      "• Flavour & Design Brief:",
    ].join("\n");
  }

  return [
    "Hi BAKINFY! I want to order a fresh 100% eggless cake/dessert.",
    "• Cake / Flavour:",
    "• Weight (250g / 500g / 1kg): 500 g",
    areaLine,
    "Please share options & help me order!",
  ].join("\n");
}

export function FloatingWhatsAppDongle() {
  const pathname = usePathname();
  const {
    bagItems,
    totalBagCount,
    selectedLocation,
    isBagOpen,
    isSearchOpen,
    isLocationModalOpen,
    isMobileNavOpen,
  } = useStorefront();

  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  if (!hydrated) {
    return null;
  }

  if (
    HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    isBagOpen ||
    isSearchOpen ||
    isLocationModalOpen ||
    isMobileNavOpen
  ) {
    return null;
  }

  const bagSummary =
    bagItems.length > 0
      ? bagItems
          .map((item) => `${item.title} (${item.variantLabel}) x${item.quantity}`)
          .join(", ")
      : null;

  const locationLabel = selectedLocation
    ? selectedLocation.pincode
      ? `${selectedLocation.label} (${selectedLocation.pincode})`
      : selectedLocation.label
    : null;

  const message = buildWhatsAppOrderMessage({
    pathname,
    locationLabel,
    bagSummary,
  });

  const whatsappUrl = `${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(message)}`;
  const hasActiveCheckoutBar = totalBagCount > 0;

  if (hasActiveCheckoutBar) {
    return null;
  }

  return (
    <div className="fixed right-[calc(0.75rem+env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 flex items-center sm:right-[calc(1.25rem+env(safe-area-inset-right))] sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))]">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order from WhatsApp with pre-filled message"
        title="Order from WhatsApp"
        className="bakinfy-pressable inline-flex size-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-elevated ring-2 ring-white/90 hover:bg-[#1ebe5d] sm:size-11"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-5 sm:size-5.5"
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a14 14 0 0 1-5.8-4.9c-.6-.8-1.4-2-1.4-3.1 0-1.1.6-1.6.8-1.9.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.5 1.5.3.1.5.1.7-.1l.9-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.4.1.2.1 1-.1 1.6z" />
        </svg>
      </a>
    </div>
  );
}
