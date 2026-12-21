import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { SkipLink } from "@bakinfy/ui";
import { CANONICAL_HOSTS } from "@bakinfy/utilities";
import {
  BAKINFY_BRAND,
  BAKINFY_CONTACT,
  CORPORATE_POLICY_LIST,
  getEcosystemLinks,
} from "../lib/corporate-data";
import { AdminRouteBypass } from "./admin-route-bypass";
import { BagDrawerServer } from "./bag-drawer-server";
import { DeliveryPlatformBadges } from "./delivery-platform-badges";
import { DesktopNavLinks } from "./desktop-nav";
import {
  CartClearanceSpacer,
  FloatingCheckoutBar,
} from "./floating-checkout-bar";
import { FloatingWhatsAppDongle } from "./floating-whatsapp-dongle";
import { FooterLegalMeta } from "./footer-legal-meta";
import {
  HeaderBagButton,
  HeaderLocationButton,
  HeaderSearchButton,
} from "./header-actions";
import { UserIcon } from "./icons";
import { LocationModal } from "./location-modal";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import { SearchModalServer } from "./search-modal-server";

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

function SocialBrandIcon({ label }: { label: string }) {
  switch (label) {
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="size-4.5" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5" aria-hidden="true">
          <path d="M13.5 21v-7.5H16l.5-3h-3V8.7c0-.9.3-1.5 1.6-1.5H16.6V4.5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2H7.7v3h2.5V21h3.3z" />
        </svg>
      );
    case "YouTube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8zM10 15.2V8.8L15.6 12 10 15.2z" />
        </svg>
      );
    case "X":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
          <path d="M18.2 3h3l-6.6 7.5L22.3 21h-6l-4.7-6.2L6.2 21h-3l7-8L2.7 3h6.2l4.2 5.6L18.2 3zm-1.1 16.2h1.7L8 4.7H6.2l10.9 14.5z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a14 14 0 0 1-5.8-4.9c-.6-.8-1.4-2-1.4-3.1 0-1.1.6-1.6.8-1.9.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.5 1.5.3.1.5.1.7-.1l.9-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.4.1.2.1 1-.1 1.6z" />
        </svg>
      );
  }
}

export function CorporateShell({ children }: { children: ReactNode }) {
  const links = getEcosystemLinks();

  // Single-row luxury navigation (The Hazelnut Factory minimalist discipline)
  const headerNav: NavItem[] = [
    { label: "Shop", href: links.shop },
    { label: "Cakes", href: links.categoryUrl("cakes") },
    { label: "Custom Cakes", href: links.customCakes },
    { label: "Our Kitchen", href: "/our-kitchen" },
    { label: "Locations", href: links.locations },
  ];

  const mobileNav: NavItem[] = [
    ...headerNav,
    { label: "Fresh Pastries", href: links.categoryUrl("pastries") },
    { label: "Whole Cheesecakes", href: links.categoryUrl("cheesecakes") },
    { label: "Cheesecake Slices", href: links.categoryUrl("cheesecake-slices") },
    { label: "Sign In / My Orders", href: "/account" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <Suspense fallback={<>{children}</>}>
      <AdminRouteBypass
        storefrontChrome={
          <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SkipLink />

      {/* Deep Navy Header Matching Footer */}
      <header className="bakinfy-glass-header-navy sticky top-0 z-40 border-b border-white/15 pt-[env(safe-area-inset-top)] text-ivory">
        <div className="mx-auto flex h-13 w-full max-w-7xl items-center justify-between gap-1.5 px-3 sm:h-[68px] sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-10 shrink-0 items-center rounded-md px-0.5 py-1 text-ivory sm:px-1"
          >
            <span className="font-display text-lg font-semibold tracking-[0.05em] text-ivory sm:text-3xl sm:tracking-[0.06em]">
              BAKINFY
            </span>
          </Link>

          <div className="flex min-w-0 items-center gap-1 sm:gap-5 lg:gap-6">
            <Suspense fallback={<div className="hidden h-11 w-96 lg:block" />}>
              <DesktopNavLinks items={headerNav} />
            </Suspense>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <div className="hidden sm:block">
                <HeaderLocationButton compact />
              </div>
              <HeaderSearchButton />
              <Link
                href="/account"
                aria-label="Sign in or view my orders"
                title="Sign In / My Account"
                className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2 text-ivory transition-colors hover:border-gold hover:text-gold sm:px-3"
              >
                <UserIcon className="size-4 shrink-0" />
                <span className="hidden text-xs font-medium whitespace-nowrap lg:inline">
                  Sign In
                </span>
              </Link>
              <HeaderBagButton />
              <Suspense fallback={null}>
                <MobileNavDrawer items={mobileNav} shopHref={links.shop} />
              </Suspense>
            </div>
          </div>
        </div>

        {/* Clean Mobile Location Sub-Bar (keeps main brand bar uncrowded on phones) */}
        <div className="border-t border-white/10 bg-[#122359] px-4 sm:hidden">
          <HeaderLocationButton fullWidth />
        </div>
      </header>

      <Suspense fallback={null}>
        <BagDrawerServer />
      </Suspense>
      <FloatingCheckoutBar />
      <FloatingWhatsAppDongle />
      <LocationModal />
      <Suspense fallback={null}>
        <SearchModalServer />
      </Suspense>

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </main>

      {/* Deep Navy Editorial Footer */}
      <footer className="bg-navy text-ivory">
        <div className="mx-auto w-full max-w-7xl px-4 pb-6 pt-7 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:gap-8 lg:flex-row lg:items-start">
            <div className="max-w-sm">
              <p className="font-display text-2xl font-medium italic tracking-[-0.01em] text-gold sm:text-4xl">
                Baked Fresh. Made With Love.
              </p>
              <p className="mt-1.5 text-xs leading-5 text-ivory/90 sm:mt-2.5 sm:text-sm sm:leading-6">
                {BAKINFY_BRAND.egglessNote} · {BAKINFY_BRAND.tagline}
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-ivory/75 sm:mt-1 sm:text-xs sm:leading-5">
                Official Storefront:{" "}
                <span className="text-ivory">{CANONICAL_HOSTS.corporate}</span>
              </p>
              <div className="mt-2.5 sm:mt-3">
                <DeliveryPlatformBadges variant="dark" prefix="Also available on:" />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-ivory sm:mt-4 sm:gap-x-5 sm:gap-y-2 sm:text-base">
                <a href={BAKINFY_CONTACT.emailHref} className="hover:text-gold">
                  {BAKINFY_CONTACT.email}
                </a>
                <a href={BAKINFY_CONTACT.phoneHref} className="hover:text-gold">
                  {BAKINFY_CONTACT.phoneDisplay}
                </a>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-2.5">
                {BAKINFY_CONTACT.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`BAKINFY on ${s.label} (${s.handle})`}
                    title={`${s.label} (${s.handle})`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-ivory transition-colors hover:border-gold hover:bg-gold hover:text-navy sm:size-10"
                  >
                    <SocialBrandIcon label={s.label} />
                  </a>
                ))}
                <a
                  href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I would like to place an order.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Order on WhatsApp with BAKINFY (${BAKINFY_CONTACT.phoneDisplay})`}
                  title={`Order on WhatsApp (${BAKINFY_CONTACT.phoneDisplay})`}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-gold bg-gold px-3.5 py-1 text-xs font-semibold text-navy transition-colors hover:bg-ivory sm:min-h-10 sm:px-4 sm:py-1.5"
                >
                  <SocialBrandIcon label="WhatsApp" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-2 sm:gap-8 lg:max-w-3xl lg:grid-cols-4">
              <div>
                <h2 className="text-xs font-semibold tracking-[0.14em] text-gold uppercase sm:text-sm">
                  Shop
                </h2>
                <ul className="mt-2 flex flex-col gap-0.5 text-[13px] text-ivory/90 sm:mt-3 sm:gap-1.5 sm:text-sm">
                  <li>
                    <Link href={links.shop} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      All Menu
                    </Link>
                  </li>
                  <li>
                    <Link href={links.categoryUrl("cakes")} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Whole Cakes
                    </Link>
                  </li>
                  <li>
                    <Link href={links.categoryUrl("pastries")} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Fresh Pastries
                    </Link>
                  </li>
                  <li>
                    <Link href={links.categoryUrl("cheesecakes")} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Whole Cheesecakes
                    </Link>
                  </li>
                  <li>
                    <Link href={links.categoryUrl("cheesecake-slices")} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Cheesecake Slices
                    </Link>
                  </li>
                  <li>
                    <Link href={links.customCakes} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Custom Cakes
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold tracking-[0.14em] text-gold uppercase sm:text-sm">
                  Bakery
                </h2>
                <ul className="mt-2 flex flex-col gap-0.5 text-[13px] text-ivory/90 sm:mt-3 sm:gap-1.5 sm:text-sm">
                  <li>
                    <Link href="/our-kitchen" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Our Kitchen
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Our Story
                    </Link>
                  </li>
                  <li>
                    <Link href="/faq" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      FAQ
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Contact
                    </Link>
                  </li>
                  <li>
                    <Link href="/track-order" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Track Order
                    </Link>
                  </li>
                  <li>
                    <Link href="/account" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Sign In / My Orders
                    </Link>
                  </li>
                  <li>
                    <Link href={links.locations} className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Locations
                    </Link>
                  </li>
                  <li>
                    <Link href="/partners" className="inline-flex min-h-7 items-center hover:text-gold sm:min-h-8">
                      Partners &amp; Franchise
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold tracking-[0.14em] text-gold uppercase sm:text-sm">
                  Policies
                </h2>
                <ul className="mt-2 flex flex-col gap-0.5 text-xs text-ivory/90 sm:mt-3 sm:gap-2 sm:text-sm">
                  {CORPORATE_POLICY_LIST.map((policy) => (
                    <li key={policy.slug}>
                      <Link
                        href={`/policies/${policy.slug}`}
                        className="inline-flex min-h-7 items-center leading-snug hover:text-gold sm:min-h-8"
                      >
                        {policy.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <Suspense
                fallback={
                  <div>
                    <h2 className="text-xs font-semibold tracking-[0.14em] text-gold uppercase sm:text-sm">
                      Company
                    </h2>
                    <div className="mt-2 sm:mt-3">
                      <h3 className="text-[11px] font-semibold tracking-[0.08em] text-ivory uppercase sm:text-xs">
                        Copyright &amp; Address
                      </h3>
                      <p className="mt-1 text-[11px] leading-4 text-ivory/80 sm:mt-2 sm:text-sm sm:leading-5">
                        © 2026 BAKINFY · 100% Eggless Artisan Bakery · Varanasi, India
                      </p>
                    </div>
                  </div>
                }
              >
                <FooterLegalMeta />
              </Suspense>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pb-1 pt-4 text-center sm:mt-10 sm:pb-3 sm:pt-7">
            <p
              aria-hidden="true"
              className="select-none bg-gradient-to-b from-ivory/35 via-ivory/18 to-ivory/[0.06] bg-clip-text font-display text-[clamp(2.4rem,13vw,11.5rem)] font-semibold leading-[0.98] tracking-[0.08em] text-transparent sm:tracking-[0.11em]"
            >
              BAKINFY
            </p>
          </div>
          <CartClearanceSpacer />
        </div>
      </footer>
    </div>
      }
    >
      {children}
    </AdminRouteBypass>
    </Suspense>
  );
}
