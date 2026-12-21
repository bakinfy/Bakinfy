import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "../components/hero-carousel";
import {
  HomeCategoryStrip,
  HomePromiseBand,
} from "../components/home-discovery-bands";
import { HomeMenuShowcase } from "../components/home-menu-showcase";
import { ArrowRightIcon } from "../components/icons";
import { JsonLd } from "../components/json-ld";
import { RecentlyViewedStrip } from "../components/recently-viewed-strip";
import { getEcosystemLinks } from "../lib/corporate-data";
import {
  fetchLiveCatalogue,
  fetchLiveDeliverySummary,
  fetchLiveInvoiceProfile,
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

async function LiveHomeContent() {
  const links = getEcosystemLinks();
  const [
    { categories, products },
    siteContent,
    invoiceProfile,
    deliverySummary,
  ] = await Promise.all([
    fetchLiveCatalogue(),
    fetchLiveSiteContent(),
    fetchLiveInvoiceProfile(),
    fetchLiveDeliverySummary(),
  ]);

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

      {/* 1. Clean Editorial Hero */}
      <HeroCarousel slides={siteContent.heroSlides} />

      {/* 2. Sleek Visual Category Photo Strip */}
      <HomeCategoryStrip
        categories={categories}
        products={products}
        customCakesHref={links.customCakes}
      />

      {/* 3. Signature Creations */}
      <section
        aria-labelledby="featured-creations-heading"
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
      >
        <HomeMenuShowcase categories={categories} products={products} />
      </section>

      {/* 4. 4-Pillar Trust Strip */}
      <HomePromiseBand />

      {/* 5. Slim Bespoke Custom Cake Ribbon */}
      <section className="bg-navy py-8 text-ivory sm:py-10">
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

      {/* 4. Editorial Kitchen Story + Quiet Partner Link */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
              Our Central Kitchen
            </p>
            <h2 className="mt-2.5 text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl">
              {kitchenHeading}
            </h2>
            <p className="mt-3 text-sm leading-6 text-cocoa sm:text-base">
              {siteContent.kitchenSection.description}
            </p>

            <ul className="mt-6 divide-y divide-border border-y border-border">
              {siteContent.kitchenSection.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 py-3.5 text-sm font-medium text-navy sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-gold"
                  />
                  <span>{point}</span>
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
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="object-cover"
                />
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-sm">
          <p className="text-cocoa">
            <strong className="font-semibold text-navy">Partner With BAKINFY:</strong>{" "}
            Open a franchise outlet or stock 100% eggless pastries in your café or shop.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/partners"
              className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:text-caramel hover:underline"
            >
              <span>Register Your Shop</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
            <span aria-hidden="true" className="text-border">
              |
            </span>
            <Link
              href="/partners/login"
              className="inline-flex min-h-10 items-center text-xs font-semibold tracking-[0.1em] text-cocoa uppercase hover:text-navy hover:underline"
            >
              Partner Sign-In
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Returning Visitor Resume Row (hidden until user views items) */}
      <RecentlyViewedStrip catalogProducts={products} contained />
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
