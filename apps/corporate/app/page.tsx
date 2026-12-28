import { preload } from "react-dom";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { DeliveryPlatformBadges } from "../components/delivery-platform-badges";
import { HeroCarousel } from "../components/hero-carousel";
import {
  formatHomeAeoStats,
  HomeEditorialGuide,
  HomeFaqSection,
  HomeHowToSection,
} from "../components/home-aeo-sections";
import {
  HomeCategoryStrip,
  HomePromiseBand,
} from "../components/home-discovery-bands";
import { HomeProductRail } from "../components/home-product-rail";
import { ArrowRightIcon } from "../components/icons";
import { JsonLd } from "../components/json-ld";
import { ProductCard } from "../components/product-card";
import { RecentlyViewedStrip } from "../components/recently-viewed-strip";
import {
  isUnoptimizedMediaUrl,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { BAKINFY_CONTACT, getEcosystemLinks } from "../lib/corporate-data";
import {
  fetchLiveCatalogue,
  fetchLiveDeliverySummary,
  fetchLiveInvoiceProfile,
  fetchLiveSiteContent,
} from "../lib/live-catalogue";
import { buildBakeryLocalBusinessJsonLd } from "../lib/seo-schema";

export const metadata: Metadata = {
  title: "Bakinfy — 100% Eggless Bakery, Cakes & Pastries | Varanasi",
  description:
    "Order 100% eggless cakes, cheesecakes, slices (₹79), and pastries (from ₹39) from Bakinfy in Varanasi. Scheduled 10 AM–10 PM delivery, pickup, or COD.",
  alternates: {
    canonical: "/",
  },
};

function getMinPricePaise(products: readonly CatalogueProduct[]): number | null {
  let min = Infinity;
  for (const product of products) {
    for (const variant of product.variants) {
      if (variant.amountPaise < min) {
        min = variant.amountPaise;
      }
    }
  }
  return Number.isFinite(min) ? min : null;
}

function pickBestsellers(
  products: readonly CatalogueProduct[],
  categorySlugs: readonly string[],
  limit = 8,
): CatalogueProduct[] {
  const buckets = categorySlugs
    .map((slug) =>
      products
        .filter((p) => p.categorySlug === slug)
        .sort((a, b) => {
          const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
          return featDiff !== 0 ? featDiff : a.featuredRank - b.featuredRank;
        }),
    )
    .filter((list) => list.length > 0);

  const mixed: CatalogueProduct[] = [];
  const seen = new Set<string>();
  let round = 0;
  while (mixed.length < limit) {
    let added = false;
    for (const bucket of buckets) {
      const candidate = bucket[round];
      if (candidate && !seen.has(candidate.slug)) {
        seen.add(candidate.slug);
        mixed.push(candidate);
        added = true;
        if (mixed.length >= limit) break;
      }
    }
    if (!added) break;
    round += 1;
  }
  return mixed;
}

const PROMISE_TICKER_ITEMS = [
  "100% Eggless Kitchen",
  "Freshly Baked Daily",
  "Scheduled Delivery & Pickup",
  "Cash on Delivery Available",
  "Handcrafted in Varanasi",
] as const;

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

  const wholeCakes = products
    .filter((p) => p.categorySlug === "cakes")
    .sort((a, b) => a.featuredRank - b.featuredRank);
  const pastries = products
    .filter((p) => p.categorySlug === "pastries")
    .sort((a, b) => a.featuredRank - b.featuredRank);
  const wholeCheesecakes = products
    .filter((p) => p.categorySlug === "cheesecakes")
    .sort((a, b) => a.featuredRank - b.featuredRank);
  const cheesecakeSlices = products
    .filter((p) => p.categorySlug === "cheesecake-slices")
    .sort((a, b) => a.featuredRank - b.featuredRank);

  const bestsellers = pickBestsellers(
    products,
    categories.map((c) => c.slug),
    8,
  );

  const minCakePaise = getMinPricePaise(wholeCakes);
  const minPastryPaise = getMinPricePaise(pastries);
  const minCheesecakePaise = getMinPricePaise(wholeCheesecakes);
  const minSlicePaise = getMinPricePaise(cheesecakeSlices);

  const aeoStats = formatHomeAeoStats({
    totalProducts: products.length,
    categoryCount: categories.length,
    wholeCakesCount: wholeCakes.length,
    pastriesCount: pastries.length,
    wholeCheesecakesCount: wholeCheesecakes.length,
    cheesecakeSlicesCount: cheesecakeSlices.length,
    minCakePaise,
    minPastryPaise,
    minCheesecakePaise,
    minSlicePaise,
  });

  const firstHeroSlide = siteContent.heroSlides[0];
  if (
    firstHeroSlide &&
    firstHeroSlide.mediaType !== "video" &&
    firstHeroSlide.mediaUrl &&
    isUnoptimizedMediaUrl(firstHeroSlide.mediaUrl)
  ) {
    preload(firstHeroSlide.mediaUrl, { as: "image", fetchPriority: "high" });
  }

  const openingAnswer = `Bakinfy is a 100% eggless artisan bakery in Varanasi, Uttar Pradesh, India. We bake fresh cakes, cheesecakes, slices, and pastries daily for families, celebrations, and local cafés. Our live menu offers ${aeoStats.totalProducts} eggless items across ${aeoStats.categoryCount} categories. Order online at www.bakinfy.com for 10 AM to 10 PM delivery, ₹0 store pickup, or custom quotes.`;

  const kitchenImgSrc = siteContent.kitchenSection.imageSrc;
  const isDynamicKitchenImg = isUnoptimizedMediaUrl(kitchenImgSrc);

  return (
    <>
      <JsonLd
        data={buildBakeryLocalBusinessJsonLd({
          profile: invoiceProfile,
          areas: deliverySummary.areas,
          outlets: deliverySummary.outlets,
        })}
      />

      {/* 1. Editorial Hero Carousel */}
      <HeroCarousel
        slides={siteContent.heroSlides}
        openingAnswer={openingAnswer}
      />

      {/* 2. Smooth Continuous Promise Ticker */}
      <div
        role="region"
        aria-label="BAKINFY guarantees"
        className="bakinfy-marquee-viewport overflow-hidden border-b border-gold/25 bg-navy py-2.5 text-ivory"
      >
        <div className="bakinfy-marquee-track">
          <div className="flex shrink-0 items-center gap-8 pr-8">
            {PROMISE_TICKER_ITEMS.map((item) => (
              <span
                key={`ticker-a-${item}`}
                className="flex shrink-0 items-center gap-8 text-xs font-medium whitespace-nowrap text-ivory/90"
              >
                <span>{item}</span>
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
              </span>
            ))}
          </div>
          <div aria-hidden="true" className="flex shrink-0 items-center gap-8 pr-8">
            {PROMISE_TICKER_ITEMS.map((item) => (
              <span
                key={`ticker-b-${item}`}
                className="flex shrink-0 items-center gap-8 text-xs font-medium whitespace-nowrap text-ivory/90"
              >
                <span>{item}</span>
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Visual Category Discovery Strip (all 4 visible on mobile) */}
      <HomeCategoryStrip categories={categories} products={products} />

      {/* 4. Bestsellers Showcase Grid */}
      <section
        aria-labelledby="bestsellers-heading"
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
          <h2
            id="bestsellers-heading"
            className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
          >
            Which eggless bakes are bestsellers?
          </h2>
          <Link
            href={links.shop}
            className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-navy hover:text-caramel hover:underline"
          >
            <span>Explore full menu</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-7">
          {bestsellers.map((product, idx) => (
            <li key={product.slug}>
              <ProductCard product={product} eager={idx < 2} />
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Menu Section Heading (groups all 4 product rails semantically as H3s) */}
      <div className="mx-auto w-full max-w-7xl border-t border-border px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl">
          What is on the Bakinfy menu?
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-cocoa sm:text-base">
          Browse {aeoStats.wholeCakesCount} whole cakes, {aeoStats.wholeCheesecakesCount} whole cheesecakes, {aeoStats.cheesecakeSlicesCount} cheesecake slices, and {aeoStats.pastriesCount} fresh pastries baked 100% eggless.
        </p>
      </div>

      {/* 5a. Whole Cakes Horizontal Rail */}
      <HomeProductRail
        id="home-whole-cakes-heading"
        eyebrow="Classic · Signature · Exotic"
        heading="Whole Cakes"
        headingAs="h3"
        subtitle={
          minCakePaise
            ? `250 g, 500 g & 1 kg · Starting from ${formatInrFromPaise(minCakePaise)}`
            : "Handcrafted 100% eggless celebration cakes."
        }
        ctaLabel={`View All ${wholeCakes.length}`}
        ctaHref={links.categoryUrl("cakes")}
        products={wholeCakes.slice(0, 10)}
      />

      {/* 5b. Whole Cheesecakes Dark Navy Spotlight Band */}
      <HomeProductRail
        id="home-cheesecakes-heading"
        heading="Whole Cheesecakes"
        headingAs="h3"
        subtitle={
          minCheesecakePaise
            ? `250 g, 500 g and 1 kg, starting from ${formatInrFromPaise(minCheesecakePaise)}`
            : "100% eggless cream cheese cakes."
        }
        ctaLabel={`View ${wholeCheesecakes.length} Cheesecakes`}
        ctaHref={links.categoryUrl("cheesecakes")}
        products={wholeCheesecakes}
        variant="dark"
      />

      {/* 5c. Cheesecake Slices Horizontal Rail */}
      <HomeProductRail
        id="home-cheesecake-slices-heading"
        heading="Cheesecake Slices"
        headingAs="h3"
        subtitle={
          minSlicePaise
            ? `All ${cheesecakeSlices.length} flavours at ${formatInrFromPaise(minSlicePaise)} per slice`
            : "Single-serve 100% eggless cheesecake slices."
        }
        ctaLabel={`View ${cheesecakeSlices.length} Slices`}
        ctaHref={links.categoryUrl("cheesecake-slices")}
        products={cheesecakeSlices}
      />

      {/* 5d. Fresh Pastries Horizontal Rail */}
      <HomeProductRail
        id="home-pastries-heading"
        heading="Fresh Pastries"
        headingAs="h3"
        subtitle={
          minPastryPaise
            ? `Single-serve pastries starting from ${formatInrFromPaise(minPastryPaise)}`
            : "Daily baked 100% eggless pastries."
        }
        ctaLabel={`Explore All ${pastries.length}`}
        ctaHref={links.categoryUrl("pastries")}
        products={pastries.slice(0, 10)}
      />

      {/* 6. Full-Bleed Unboxed Custom Celebration Cakes Editorial Band */}
      <section
        aria-labelledby="home-custom-cakes-heading"
        className="border-y border-gold/25 bg-navy text-ivory"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
          <div className="px-4 py-10 sm:px-6 sm:py-14 lg:col-span-6 lg:px-8 lg:py-16 lg:pr-12">
            <h2
              id="home-custom-cakes-heading"
              className="text-balance font-display text-3xl font-medium tracking-[-0.02em] text-white sm:text-5xl"
            >
              How do custom celebration cakes work?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-ivory/85 sm:text-base sm:leading-7">
              From intimate birthdays to multi-tier wedding centrepieces, crafted 100% eggless to your flavour, weight, colour palette, and event date.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-ivory/85">
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                Multi-tier designs
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                100% eggless
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                Written quote first
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href={links.customCakes}
                className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-navy hover:bg-ivory"
              >
                <span>Request custom quote</span>
                <ArrowRightIcon className="size-4" />
              </Link>
              <a
                href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I would like a quote for a 100% eggless custom celebration cake.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-medium text-ivory/90 hover:text-gold hover:underline"
              >
                Discuss on WhatsApp
              </a>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[420px]">
            <Image
              src="/images/cat-custom-cakes.jpg"
              alt="Custom multi-tier ivory and gold 100% eggless celebration cake by BAKINFY"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4-Pillar Trust Strip */}
      <HomePromiseBand />

      {/* 9. Partner With BAKINFY Editorial Split */}
      <section
        aria-labelledby="home-partner-heading"
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-6">
            <h2
              id="home-partner-heading"
              className="text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
            >
              How can cafés and shops partner with Bakinfy?
            </h2>
            <p className="mt-3 text-sm leading-6 text-cocoa sm:text-base">
              Open a franchise outlet or stock 100% eggless pastries, cakes, and cheesecakes in your café or shop.
            </p>

            <ul className="mt-6 divide-y divide-border border-y border-border">
              <li className="flex items-start gap-2.5 py-3.5 text-sm font-medium text-navy sm:text-base">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                <span>Franchise outlets, cafés, restaurants &amp; retail stockists</span>
              </li>
              <li className="flex items-start gap-2.5 py-3.5 text-sm font-medium text-navy sm:text-base">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                <span>100% eggless cakes, cheesecakes &amp; pastries supplied fresh from Varanasi</span>
              </li>
              <li className="flex items-start gap-2.5 py-3.5 text-sm font-medium text-navy sm:text-base">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                <span>Apply online and order directly through your approved partner portal</span>
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/partners"
                className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                <span>Register as partner</span>
                <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                href="/partners/login"
                className="bakinfy-pressable inline-flex min-h-11 items-center rounded-full border border-navy/25 bg-surface px-6 py-2.5 text-sm font-semibold text-navy hover:border-navy hover:bg-navy hover:text-ivory"
              >
                Partner sign in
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
      </section>

      {/* 10. Order Your Way */}
      <section
        aria-label="Ways to order"
        className="border-t border-border bg-surface/60 py-8 sm:py-12"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="flex flex-col justify-between py-6 first:pt-0 md:px-6 md:py-2 md:first:pl-0">
              <div>
                <p className="font-display text-2xl font-medium text-navy">
                  Order Online or COD
                </p>
                <p className="mt-1.5 text-sm leading-6 text-cocoa">
                  Scheduled delivery or pickup with UPI, cards, and Cash on Delivery.
                </p>
              </div>
              <Link
                href={links.shop}
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-navy hover:text-caramel hover:underline"
              >
                <span>Shop direct</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between py-6 md:px-6 md:py-2">
              <div>
                <p className="font-display text-2xl font-medium text-navy">
                  Zomato &amp; Swiggy
                </p>
                <p className="mt-1.5 text-sm leading-6 text-cocoa">
                  Order Bakinfy 100% eggless bakes on your preferred delivery app.
                </p>
              </div>
              <div className="mt-4">
                <DeliveryPlatformBadges variant="light" prefix="" />
              </div>
            </div>

            <div className="flex flex-col justify-between py-6 last:pb-0 md:px-6 md:py-2 md:last:pr-0">
              <div>
                <p className="font-display text-2xl font-medium text-navy">
                  Order on WhatsApp
                </p>
                <p className="mt-1.5 text-sm leading-6 text-cocoa">
                  Quick help with flavours, messages, bulk trays, and custom quotes.
                </p>
              </div>
              <a
                href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I would like to place an order.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-navy hover:text-caramel hover:underline"
              >
                <span>Chat on WhatsApp</span>
                <ArrowRightIcon className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Editorial Guide (Why choose Bakinfy) */}
      <HomeEditorialGuide stats={aeoStats} />

      {/* 12. HowTo Section + JSON-LD */}
      <HomeHowToSection />

      {/* 13. Full FAQ Section + matching FAQPage JSON-LD */}
      <HomeFaqSection stats={aeoStats} />

      {/* 11. Returning Visitor Resume Row (hidden until user views items) */}
      <RecentlyViewedStrip catalogProducts={products} contained />
    </>
  );
}

export default function CorporateHomePage() {
  return <LiveHomeContent />;
}
