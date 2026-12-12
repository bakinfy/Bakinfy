import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DeliveryPlatformBadges } from "../components/delivery-platform-badges";
import { HeroCarousel } from "../components/hero-carousel";
import { HomeMenuShowcase } from "../components/home-menu-showcase";
import { ArrowRightIcon } from "../components/icons";
import { JsonLd } from "../components/json-ld";
import { LocationAvailabilityBar } from "../components/location-availability-bar";
import { ProductCard } from "../components/product-card";
import { getEcosystemLinks } from "../lib/corporate-data";
import {
  fetchLiveCatalogue,
  fetchLiveDeliverySummary,
  fetchLiveInvoiceProfile,
  fetchLivePartnerProgram,
  fetchLiveSiteContent,
} from "../lib/live-catalogue";
import { buildBakeryLocalBusinessJsonLd } from "../lib/seo-schema";

export const metadata: Metadata = {
  title: "BAKINFY — 100% Eggless Bakery in India | Cakes, Cheesecakes & Pastries",
  description:
    "BAKINFY is India's 100% eggless artisan bakery brand, handcrafted fresh daily in Varanasi and expanding across India. Order Whole Cakes, Cheesecakes, Cheesecake Slices, and Pastries online.",
  alternates: {
    canonical: "/",
  },
};

const QUICK_CRAVING_LINKS = [
  { label: "Bestsellers", href: "/shop?tag=bestsellers" },
  { label: "Single-Serve Treats", href: "/shop?tag=single-serve" },
  { label: "Whole Cakes", href: "/shop?category=cakes" },
  { label: "Fresh Pastries", href: "/shop?category=pastries" },
  { label: "Cheesecakes", href: "/shop?category=cheesecakes" },
  { label: "Custom Celebration", href: "/custom-cakes" },
] as const;

const HOME_TRUST_PILLARS = [
  "100% Eggless Kitchen",
  "Handcrafted Fresh Daily",
  "Same-Day Varanasi Delivery & ₹0 Pickup",
  "Instant UPI & Card Checkout",
] as const;

async function LiveHomeContent() {
  const links = getEcosystemLinks();
  const [
    { categories, products },
    siteContent,
    partnerProgram,
    invoiceProfile,
    deliverySummary,
  ] = await Promise.all([
    fetchLiveCatalogue(),
    fetchLiveSiteContent(),
    fetchLivePartnerProgram(),
    fetchLiveInvoiceProfile(),
    fetchLiveDeliverySummary(),
  ]);

  const categoryCounts = new Map<string, number>();
  for (const product of products) {
    categoryCounts.set(
      product.categorySlug,
      (categoryCounts.get(product.categorySlug) ?? 0) + 1,
    );
  }

  const singleServeTreats = products
    .filter((p) => {
      const minPrice = Math.min(...p.variants.map((v) => v.amountPaise));
      return minPrice > 0 && minPrice < 10_000;
    })
    .slice(0, 4);

  const collectionCards = categories.map((cat) => ({
    slug: cat.slug,
    title: cat.title,
    badge: cat.badge,
    count: categoryCounts.get(cat.slug) ?? 0,
    imageSrc: cat.imageSrc,
    imageAlt: cat.imageAlt,
    href: links.categoryUrl(cat.slug),
  }));

  const kitchenImgSrc = siteContent.kitchenSection.imageSrc;
  const isDynamicKitchenImg =
    kitchenImgSrc.startsWith("/api/media/") || kitchenImgSrc.startsWith("http");

  const kitchenHeading =
    siteContent.kitchenSection.heading === "Baked Fresh. Made With Love."
      ? "Handcrafted 100% Eggless — Varanasi Central Kitchen to India"
      : siteContent.kitchenSection.heading;

  return (
    <>
      <JsonLd
        data={buildBakeryLocalBusinessJsonLd({
          profile: invoiceProfile,
          areas: deliverySummary.areas,
          outlets: deliverySummary.outlets,
        })}
      />

      {/* 1. Editorial Hero + Trust & Live Location Bar */}
      <HeroCarousel slides={siteContent.heroSlides} />

      <section
        aria-label="Storefront guarantees and delivery availability"
        className="border-b border-border bg-background/95"
      >
        <div className="mx-auto w-full max-w-7xl space-y-2.5 px-4 py-3.5 sm:px-6 lg:px-8">
          <ul className="bakinfy-no-scrollbar flex flex-nowrap items-center gap-3 overflow-x-auto text-[11px] font-semibold text-navy sm:flex-wrap sm:justify-between sm:text-xs">
            {HOME_TRUST_PILLARS.map((item) => (
              <li
                key={item}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap"
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <LocationAvailabilityBar />
        </div>
      </section>

      {/* 2. Shop by Category + Quick Craving Shortcuts */}
      <section
        aria-labelledby="collections-heading"
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="collections-heading"
              className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
            >
              100% Eggless Cakes,{" "}
              <span className="italic text-cocoa">Crafted Fresh Daily</span>
            </h2>
            <p className="mt-1.5 text-sm text-cocoa sm:text-base">
              Explore artisanal celebration cakes, cheesecakes, slices, and fresh daily pastries.
            </p>
            <div className="mt-3">
              <DeliveryPlatformBadges variant="light" prefix="Order on:" />
            </div>
          </div>
          <Link
            href={links.shop}
            aria-label="Browse all BAKINFY eggless cake and pastry collections"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:underline"
          >
            <span>Explore Full Menu</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        {/* Bakingo-style Quick Craving Pills */}
        <div className="bakinfy-no-scrollbar mt-5 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          {QUICK_CRAVING_LINKS.map((chip) => (
            <Link
              key={chip.href}
              href={chip.href}
              className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-navy whitespace-nowrap transition-colors hover:border-navy hover:bg-navy hover:text-ivory"
            >
              {chip.label}
            </Link>
          ))}
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {collectionCards.map((category, idx) => {
            const isOddLast =
              collectionCards.length % 2 === 1 &&
              idx === collectionCards.length - 1;
            const isVideoCatImg = /\.(mp4|webm|mov)(\?|$)/i.test(
              category.imageSrc,
            );
            const isDynamicCatImg =
              category.imageSrc.startsWith("/api/media/") ||
              category.imageSrc.startsWith("http");
            return (
              <li
                key={category.slug}
                className={isOddLast ? "col-span-2 lg:col-span-1" : undefined}
              >
                <Link href={category.href} className="group block">
                  <div
                    className={`relative w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-2xs transition-all group-hover:border-gold group-hover:shadow-soft ${
                      isOddLast
                        ? "aspect-[16/9] lg:aspect-[4/5]"
                        : "aspect-[4/5]"
                    }`}
                  >
                    {isVideoCatImg ? (
                      <video
                        src={category.imageSrc}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="bakinfy-card-media h-full w-full object-cover"
                      />
                    ) : isDynamicCatImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={category.imageSrc}
                        alt={category.imageAlt}
                        className="bakinfy-card-media h-full w-full object-cover"
                      />
                    ) : (
                      <Image
                        src={category.imageSrc}
                        alt={category.imageAlt}
                        fill
                        loading="eager"
                        sizes="(max-width: 640px) 48vw, (max-width: 1024px) 31vw, 240px"
                        className="bakinfy-card-media object-cover"
                      />
                    )}
                    {category.count > 0 ? (
                      <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-navy/85 px-2.5 py-0.5 text-[10px] font-semibold text-gold backdrop-blur-xs">
                        {category.count} {category.count === 1 ? "item" : "items"}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2.5 font-sans text-[15px] font-semibold tracking-[-0.015em] text-navy sm:text-[17px]">
                    {category.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-cocoa">{category.badge}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. Interactive Signature Creations Showcase (Tabs + 8 Cards) */}
      <section
        aria-labelledby="featured-creations-heading"
        className="border-t border-border bg-surface py-10 sm:py-14 lg:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <HomeMenuShowcase categories={categories} products={products} />
        </div>
      </section>

      {/* 4. Daily Single-Serve Treats Under ₹99 (Theobroma / Blinkit Impulse Band) */}
      {singleServeTreats.length > 0 ? (
        <section
          aria-labelledby="daily-treats-heading"
          className="border-t border-border bg-background py-10 sm:py-14 lg:py-16"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
                  Daily Indulgence
                </p>
                <h2
                  id="daily-treats-heading"
                  className="mt-1 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
                >
                  Single-Serve Treats{" "}
                  <span className="italic text-cocoa">Under ₹99</span>
                </h2>
              </div>
              <Link
                href="/shop?tag=single-serve"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:underline"
              >
                <span>Shop All Treats</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
              {singleServeTreats.map((product) => (
                <li key={product.slug}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 5. Visual Custom Celebration Cake Spotlight */}
      <section className="bg-navy py-10 text-ivory sm:py-12">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-gold/30 bg-navy/60 lg:col-span-5">
            <Image
              src="/images/cat-custom-cakes.jpg"
              alt="Minimalist two-tier 100% eggless celebration cake by BAKINFY"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
              Bespoke Celebration Studio
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.01em] text-white sm:text-4xl">
              Celebrating something bespoke?{" "}
              <span className="italic text-gold">Design your custom tier cake.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ivory/85">
              Share your event date, flavour preference, and inspiration photo for custom 100% eggless birthday, wedding, and anniversary cakes crafted in Varanasi.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-ivory/90">
              {["Birthdays", "Weddings", "Anniversaries", "Baby Showers"].map((occ) => (
                <span
                  key={occ}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1"
                >
                  {occ}
                </span>
              ))}
            </div>
            <div className="mt-6">
              <Link
                href={links.customCakes}
                className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase"
              >
                <span>Request Custom Cake Quote</span>
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Editorial Kitchen Story Split */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
              Our Central Kitchen
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl">
              {kitchenHeading}
            </h2>
            <p className="mt-3 text-sm leading-6 text-cocoa sm:text-base">
              {siteContent.kitchenSection.description}
            </p>

            <ul className="mt-6 divide-y divide-border border-y border-border">
              {siteContent.kitchenSection.points.map((point) => (
                <li key={point} className="py-3.5 text-sm font-medium text-navy sm:text-base">
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <Link
                href="/our-kitchen"
                className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-primary-foreground uppercase"
              >
                <span>Inside Our Kitchen</span>
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
              {isDynamicKitchenImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={kitchenImgSrc}
                  alt={siteContent.kitchenSection.imageAlt}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image
                  src={kitchenImgSrc}
                  alt={siteContent.kitchenSection.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Compact B2B Partners, Franchise & Retail Stockist Network */}
      <section
        aria-labelledby="partners-home-heading"
        className="border-t border-border bg-surface/65 py-12 lg:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
                B2B &amp; Franchise Distribution
              </p>
              <h2
                id="partners-home-heading"
                className="mt-1.5 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
              >
                Partner With BAKINFY
              </h2>
              <p className="mt-2 text-sm leading-6 text-cocoa">
                Open a BAKINFY Franchise Outlet or stock our 100% eggless cakes, pastries, and cheesecakes in your café or retail counter.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/partners"
                className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-primary-foreground uppercase"
              >
                <span>Register Your Shop</span>
                <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                href="/partners/login"
                className="inline-flex min-h-11 items-center rounded-full border border-navy px-5 py-2.5 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:bg-navy hover:text-ivory"
              >
                Partner Sign-In
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-background p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-cocoa uppercase">
                Franchise Outlet
              </p>
              <h3 className="mt-1 font-display text-2xl font-medium text-navy">
                Branded BAKINFY Store
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-cocoa">
                Daily fresh cake, cheesecake &amp; pastry dispatches from our Central Kitchen with GST billing.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-background p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-cocoa uppercase">
                Café &amp; HoReCa
              </p>
              <h3 className="mt-1 font-display text-2xl font-medium text-navy">
                Café / Restaurant Counter
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-cocoa">
                Chilled morning drops of ready-to-serve pastries &amp; cheesecake slices with zero baking overhead.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-background p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-cocoa uppercase">
                Retail Stockist
              </p>
              <h3 className="mt-1 font-display text-2xl font-medium text-navy">
                Chiller &amp; Shop Stockist
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-cocoa">
                Register your shop with Google Maps pin and reorder effortlessly on the portal, WhatsApp, or phone.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background px-5 py-4 text-xs">
            <span className="text-cocoa">
              <strong className="text-navy">Partner Desk:</strong> Register online with your Google Maps pin or reach us directly for immediate B2B onboarding.
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`${partnerProgram.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I want to enquire about Partner / Franchise supply.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center rounded-full border border-navy px-4 font-semibold text-navy hover:bg-navy hover:text-ivory"
              >
                WhatsApp Partner Desk
              </a>
              <a
                href={partnerProgram.phoneHref}
                className="inline-flex min-h-9 items-center rounded-full border border-border bg-surface px-4 font-semibold text-navy hover:border-gold"
              >
                Call {partnerProgram.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function CorporateHomePage() {
  return (
    <Suspense fallback={<div className="min-h-[600px] bg-background" />}>
      <LiveHomeContent />
    </Suspense>
  );
}
