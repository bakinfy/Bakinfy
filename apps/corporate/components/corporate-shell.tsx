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
  HeaderSearchButton,
} from "./header-actions";
import { UserIcon } from "./icons";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import { SearchModalServer } from "./search-modal-server";

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
  children?: readonly { label: string; href: string }[];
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

  // Single-row luxury navigation (consistent category names across site)
  const headerNav: NavItem[] = [
    { label: "Shop", href: links.shop },
    { label: "Whole Cakes", href: links.categoryUrl("cakes") },
    { label: "Custom Cakes", href: links.customCakes },
    { label: "Our Kitchen", href: "/our-kitchen" },
    { label: "Locations", href: links.locations },
  ];

  const mobileNav: NavItem[] = [
    {
      label: "Shop",
      href: links.shop,
      children: [
        { label: "Whole Cakes", href: links.categoryUrl("cakes") },
        { label: "Fresh Pastries", href: links.categoryUrl("pastries") },
        { label: "Whole Cheesecakes", href: links.categoryUrl("cheesecakes") },
        { label: "Cheesecake Slices", href: links.categoryUrl("cheesecake-slices") },
      ],
    },
    { label: "Custom Cakes", href: links.customCakes },
    { label: "Our Kitchen", href: "/our-kitchen" },
    { label: "Locations", href: links.locations },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Sign In", href: "/account" },
  ];

  return (
    <Suspense fallback={<>{children}</>}>
      <AdminRouteBypass
        storefrontChrome={
          <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SkipLink />

      {/* Deep Navy Quiet-Luxury Header Matching Footer */}
      <header className="bakinfy-glass-header-navy sticky top-0 z-40 border-b border-gold/25 pt-[env(safe-area-inset-top)] text-ivory">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-[76px] sm:gap-5 sm:px-6 lg:h-20 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center py-1 text-ivory transition-opacity hover:opacity-90"
          >
            <span className="font-display text-[22px] font-semibold tracking-[0.14em] text-ivory sm:text-[26px] lg:text-[28px] lg:tracking-[0.16em]">
              BAKINFY
            </span>
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-6 lg:gap-8">
            <Suspense fallback={<div className="hidden h-11 w-96 lg:block" />}>
              <DesktopNavLinks items={headerNav} />
            </Suspense>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2 lg:gap-3">
              <HeaderSearchButton />
              <Link
                href="/account"
                aria-label="Sign in or view my orders"
                title="Sign In / My Account"
                className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-2 text-ivory/90 transition-colors hover:text-gold"
              >
                <UserIcon className="size-[19px] shrink-0" />
                <span className="hidden text-[11px] font-medium tracking-[0.12em] whitespace-nowrap uppercase xl:inline">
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
      </header>

      <Suspense fallback={null}>
        <BagDrawerServer />
      </Suspense>
      <FloatingCheckoutBar />
      <FloatingWhatsAppDongle />
      <Suspense fallback={null}>
        <SearchModalServer />
      </Suspense>

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </main>

      {/* Deep Navy Editorial Footer Matching Header */}
      <footer className="border-t border-gold/25 bg-navy text-ivory">
        <div className="mx-auto w-full max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pb-10 sm:pt-12 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:gap-10 lg:flex-row lg:items-start">
            <div className="max-w-sm">
              <p className="font-display text-2xl font-medium italic tracking-[-0.01em] text-gold sm:text-[34px] sm:leading-tight">
                Baked Fresh. Made With Love.
              </p>
              <p className="mt-2 text-xs leading-5 text-ivory/85 sm:mt-3 sm:text-sm sm:leading-6">
                {BAKINFY_BRAND.egglessNote} · {BAKINFY_BRAND.tagline}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-ivory/70 sm:text-xs sm:leading-5">
                Official Storefront:{" "}
                <span className="text-ivory/95">{CANONICAL_HOSTS.corporate}</span>
              </p>
              <div className="mt-3 sm:mt-4">
                <DeliveryPlatformBadges variant="dark" prefix="Also available on:" />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm font-medium text-ivory/95 sm:mt-5">
                <a href={BAKINFY_CONTACT.emailHref} className="transition-colors hover:text-gold">
                  {BAKINFY_CONTACT.email}
                </a>
                <a href={BAKINFY_CONTACT.phoneHref} className="transition-colors hover:text-gold">
                  {BAKINFY_CONTACT.phoneDisplay}
                </a>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-1 sm:mt-5 sm:gap-2">
                {BAKINFY_CONTACT.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`BAKINFY on ${s.label} (${s.handle})`}
                    title={`${s.label} (${s.handle})`}
                    className="inline-flex size-10 items-center justify-center rounded-md text-ivory/80 transition-colors hover:text-gold"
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
                  className="ml-1 inline-flex min-h-9 items-center gap-2 rounded-md border border-gold/65 bg-transparent px-3.5 py-1.5 text-xs font-medium tracking-[0.04em] text-gold transition-colors hover:bg-gold hover:text-navy sm:min-h-10 sm:px-4"
                >
                  <SocialBrandIcon label="WhatsApp" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Mobile accordions for Shop, Bakery, Policies + Single Company block */}
            <div className="flex flex-col gap-0 sm:hidden">
              <details className="group border-b border-white/15 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <span>Shop</span>
                  <span className="text-sm text-ivory/70 transition-transform group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-2.5 flex flex-col gap-1 text-[13px] text-ivory/90">
                  <li><Link href={links.shop} className="inline-flex min-h-8 items-center hover:text-gold">All Menu</Link></li>
                  <li><Link href={links.categoryUrl("cakes")} className="inline-flex min-h-8 items-center hover:text-gold">Whole Cakes</Link></li>
                  <li><Link href={links.categoryUrl("pastries")} className="inline-flex min-h-8 items-center hover:text-gold">Fresh Pastries</Link></li>
                  <li><Link href={links.categoryUrl("cheesecakes")} className="inline-flex min-h-8 items-center hover:text-gold">Whole Cheesecakes</Link></li>
                  <li><Link href={links.categoryUrl("cheesecake-slices")} className="inline-flex min-h-8 items-center hover:text-gold">Cheesecake Slices</Link></li>
                  <li><Link href={links.customCakes} className="inline-flex min-h-8 items-center hover:text-gold">Custom Cakes</Link></li>
                </ul>
              </details>
              <details className="group border-b border-white/15 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <span>Bakery</span>
                  <span className="text-sm text-ivory/70 transition-transform group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-2.5 flex flex-col gap-1 text-[13px] text-ivory/90">
                  <li><Link href="/our-kitchen" className="inline-flex min-h-8 items-center hover:text-gold">Our Kitchen</Link></li>
                  <li><Link href="/about" className="inline-flex min-h-8 items-center hover:text-gold">Our Story</Link></li>
                  <li><Link href="/faq" className="inline-flex min-h-8 items-center hover:text-gold">FAQ</Link></li>
                  <li><Link href="/contact" className="inline-flex min-h-8 items-center hover:text-gold">Contact</Link></li>
                  <li><Link href="/track-order" className="inline-flex min-h-8 items-center hover:text-gold">Track Order</Link></li>
                  <li><Link href="/account" className="inline-flex min-h-8 items-center hover:text-gold">Sign In</Link></li>
                  <li><Link href={links.locations} className="inline-flex min-h-8 items-center hover:text-gold">Locations</Link></li>
                  <li><Link href="/partners" className="inline-flex min-h-8 items-center hover:text-gold">Partners &amp; Franchise</Link></li>
                </ul>
              </details>
              <details className="group border-b border-white/15 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <span>Policies</span>
                  <span className="text-sm text-ivory/70 transition-transform group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-2.5 flex flex-col gap-1 text-xs text-ivory/90">
                  {CORPORATE_POLICY_LIST.map((policy) => (
                    <li key={policy.slug}>
                      <Link href={`/policies/${policy.slug}`} className="inline-flex min-h-8 items-center leading-snug hover:text-gold">
                        {policy.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
              <details className="group border-b border-white/15 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <span>Company</span>
                  <span className="text-sm text-ivory/70 transition-transform group-open:rotate-45">+</span>
                </summary>
                <Suspense
                  fallback={
                    <p className="mt-2.5 text-xs leading-5 text-ivory/80">
                      © 2026 BAKINFY · 100% Eggless Artisan Bakery · Varanasi, India
                    </p>
                  }
                >
                  <FooterLegalMeta hideHeading />
                </Suspense>
              </details>
            </div>

            <div className="hidden gap-x-6 gap-y-7 sm:grid sm:grid-cols-2 sm:gap-9 lg:max-w-3xl lg:grid-cols-4">
              <div>
                <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase sm:text-xs">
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
                <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase sm:text-xs">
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
                <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase sm:text-xs">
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
                    <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase sm:text-xs">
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

          <div className="mt-6 border-t border-gold/20 pb-0.5 pt-4 text-center sm:mt-10 sm:pb-2 sm:pt-6">
            <p
              aria-hidden="true"
              className="select-none bg-gradient-to-b from-ivory/28 via-ivory/14 to-ivory/[0.04] bg-clip-text font-display text-[clamp(2.5rem,9.5vw,7rem)] font-semibold leading-none tracking-[0.18em] text-transparent"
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
