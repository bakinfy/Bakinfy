import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DeliveryPlatformBadges } from "../components/delivery-platform-badges";
import { HeroCarousel } from "../components/hero-carousel";
import { ArrowRightIcon } from "../components/icons";
import { JsonLd } from "../components/json-ld";
import { ProductCard } from "../components/product-card";
import { BAKINFY_CONTACT, getEcosystemLinks } from "../lib/corporate-data";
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
    "BAKINFY is India's 100% eggless artisan bakery brand, handcrafted fresh daily in Varanasi and expanding across India. Order Whole Cakes from ₹249, Cheesecakes, Cheesecake Slices (₹79), and Pastries (₹39).",
  alternates: {
    canonical: "/",
  },
};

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

  const featuredProducts = [
    ...products.filter((p) => p.isFeatured),
    ...products.filter((p) => !p.isFeatured),
  ].slice(0, 4);

  const collectionCards = [
    ...categories.map((cat) => ({
      slug: cat.slug,
      title: cat.title,
      badge: cat.badge,
      imageSrc: cat.imageSrc,
      imageAlt: cat.imageAlt,
      href: links.categoryUrl(cat.slug),
    })),
    {
      slug: "custom-cakes",
      title: "Custom Cakes",
      badge: "Bespoke",
      imageSrc: "/images/cat-custom-cakes.jpg",
      imageAlt:
        "Two-tier minimalist ivory celebration cake accented with champagne gold and white florals",
      href: links.customCakes,
    },
  ];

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

      {/* 1. Full-Bleed Editorial Hero */}
      <HeroCarousel slides={siteContent.heroSlides} />

      {/* Direct-Order Brand Trust Bar */}
      <section
        aria-label="Why choose BAKINFY"
        className="border-b border-border bg-surface/80"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-medium text-navy">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-2 rounded-full bg-emerald-600" aria-hidden="true" />
              100% Dedicated Eggless Kitchen
            </span>
            <span className="hidden text-border sm:inline" aria-hidden="true">|</span>
            <span>Fresh Small-Batch Bakes Daily</span>
            <span className="hidden text-border md:inline" aria-hidden="true">|</span>
            <span className="hidden md:inline">Varanasi Launch · Expanding Pan-India</span>
          </div>
          <a
            href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I would like to order fresh eggless cakes.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center rounded-full border border-navy px-3.5 py-1 text-[11px] font-semibold text-navy hover:bg-navy hover:text-ivory"
          >
            Order on WhatsApp
          </a>
        </div>
      </section>

      {/* 2. Clean Portrait Category Showcase */}
      <section
        aria-labelledby="collections-heading"
        className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="collections-heading"
              className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
            >
              100% Eggless Cakes,{" "}
              <span className="italic text-caramel">Crafted Fresh Daily</span>
            </h2>
            <p className="mt-2 text-sm text-cocoa sm:text-base">
              Whole Cakes (250 g / 500 g / 1 kg), Cheesecakes, Cheesecake Slices (₹79), and Pastries (from ₹39).
            </p>
            <div className="mt-3">
              <DeliveryPlatformBadges variant="light" prefix="Order on:" />
            </div>
          </div>
          <Link
            href={links.shop}
            aria-label="Browse all BAKINFY eggless cake and pastry collections"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline"
          >
            <span>Explore Full Menu</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-5">
          {collectionCards.map((category) => {
            const isVideoCatImg = /\.(mp4|webm|mov)(\?|$)/i.test(
              category.imageSrc,
            );
            const isDynamicCatImg =
              category.imageSrc.startsWith("/api/media/") ||
              category.imageSrc.startsWith("http");
            return (
              <li key={category.slug}>
                <Link href={category.href} className="group block">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface">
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
                  </div>
                  <h3 className="mt-3.5 font-display text-xl font-medium text-navy group-hover:text-caramel">
                    {category.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-cocoa">{category.badge}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. Signature Creations Grid */}
      <section
        aria-labelledby="featured-creations-heading"
        className="border-t border-border bg-surface py-10 sm:py-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="featured-creations-heading"
              className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
            >
              Signature Creations
            </h2>
            <Link
              href={links.shop}
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline"
            >
              <span>Shop Full Menu</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {featuredProducts.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Slim Bespoke Custom Cake Ribbon */}
      <section className="bg-navy py-10 text-ivory">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-5 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-display text-2xl font-medium tracking-[-0.01em] text-white sm:text-3xl">
            Celebrating something bespoke?{" "}
            <span className="italic text-gold">Design your custom tier cake.</span>
          </p>
          <Link
            href={links.customCakes}
            className="bakinfy-pressable inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase"
          >
            <span>Request Quote</span>
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </section>

      {/* 5. Editorial Kitchen Story Split */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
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

            <ul className="mt-8 divide-y divide-border border-y border-border">
              {siteContent.kitchenSection.points.map((point) => (
                <li key={point} className="py-4 text-sm font-medium text-navy sm:text-base">
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-8">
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

      {/* 6. B2B Partners, Franchise & Retail Stockist Network */}
      <section
        aria-labelledby="partners-home-heading"
        className="border-t border-border bg-surface/65 py-16 lg:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-caramel uppercase">
                B2B &amp; Franchise Distribution
              </p>
              <h2
                id="partners-home-heading"
                className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
              >
                Partner With <span className="italic text-caramel">BAKINFY</span>
              </h2>
              <p className="mt-2 text-sm leading-6 text-cocoa sm:text-base">
                Open a BAKINFY Franchise Outlet or stock our 100% eggless cakes, fresh pastries, and cheesecakes in your café or shop with direct Central Kitchen supply and WhatsApp/portal ordering.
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

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-background p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-caramel uppercase">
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
              <p className="text-[11px] font-semibold tracking-[0.12em] text-caramel uppercase">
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
              <p className="text-[11px] font-semibold tracking-[0.12em] text-caramel uppercase">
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

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background px-5 py-4 text-xs">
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
