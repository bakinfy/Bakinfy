import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { DeliveryPlatformBadges } from "../components/delivery-platform-badges";
import { HeroCarousel } from "../components/hero-carousel";
import {
  HomeCategoryStrip,
  HomePromiseBand,
} from "../components/home-discovery-bands";
import { HomeProductRail } from "../components/home-product-rail";
import { ArrowRightIcon } from "../components/icons";
import { JsonLd } from "../components/json-ld";
import { ProductCard } from "../components/product-card";
import { RecentlyViewedStrip } from "../components/recently-viewed-strip";
import type { CatalogueProduct } from "../lib/catalogue-data";
import {
  BAKINFY_CONTACT,
  getEcosystemLinks,
  VERIFIED_FAQ_TOPICS,
} from "../lib/corporate-data";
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
    "BAKINFY is India's 100% eggless artisan bakery brand, handcrafted fresh daily in Varanasi and expanding across India. Order Whole Cakes from ₹199, Cheesecakes, Cheesecake Slices, and Pastries online.",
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

const HOME_FAQ_IDS = new Set([
  "are-all-products-eggless",
  "guest-checkout",
  "custom-cake-quotations",
  "delivery-dates-and-fees",
]);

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

  const homeFaqs = VERIFIED_FAQ_TOPICS.flatMap((t) => t.items).filter((item) =>
    HOME_FAQ_IDS.has(item.id),
  );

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

      {/* 1. Editorial Hero Carousel */}
      <HeroCarousel slides={siteContent.heroSlides} />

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
                className="flex shrink-0 items-center gap-8 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap uppercase"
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
                className="flex shrink-0 items-center gap-8 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap uppercase"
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
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-cocoa uppercase">
              Curated Favorites
            </p>
            <h2
              id="bestsellers-heading"
              className="mt-1 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
            >
              Bestsellers
            </h2>
          </div>
          <Link
            href={links.shop}
            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline"
          >
            <span>Explore Full Menu</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-7">
          {bestsellers.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} eager />
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Whole Cakes Horizontal Rail */}
      <HomeProductRail
        id="home-whole-cakes-heading"
        eyebrow="Classic · Signature · Exotic"
        heading="Whole Cakes"
        subtitle={
          minCakePaise
            ? `250 g, 500 g & 1 kg · Starting from ${formatInrFromPaise(minCakePaise)}`
            : "Handcrafted 100% eggless celebration cakes."
        }
        ctaLabel={`View All ${wholeCakes.length}`}
        ctaHref={links.categoryUrl("cakes")}
        products={wholeCakes.slice(0, 10)}
      />

      {/* 7. Whole Cheesecakes Dark Navy Spotlight Band */}
      <HomeProductRail
        id="home-cheesecakes-heading"
        eyebrow="Slow-Set & Baked Velvety"
        heading="Whole Cheesecakes"
        subtitle={
          minCheesecakePaise
            ? `250 g, 500 g & 1 kg · Starting from ${formatInrFromPaise(minCheesecakePaise)}`
            : "100% eggless cream cheese creations."
        }
        ctaLabel={`View All ${wholeCheesecakes.length}`}
        ctaHref={links.categoryUrl("cheesecakes")}
        products={wholeCheesecakes}
        variant="dark"
      />

      {/* 8. Cheesecake Slices Horizontal Rail */}
      <HomeProductRail
        id="home-cheesecake-slices-heading"
        eyebrow="Chilled Single Serve"
        heading="Cheesecake Slices"
        subtitle={
          minSlicePaise
            ? `All ${cheesecakeSlices.length} gourmet flavours · ${formatInrFromPaise(minSlicePaise)} per slice`
            : "Generous 100% eggless cheesecake slices."
        }
        ctaLabel={`View All ${cheesecakeSlices.length}`}
        ctaHref={links.categoryUrl("cheesecake-slices")}
        products={cheesecakeSlices}
      />

      {/* 9. Fresh Pastries Horizontal Rail */}
      <HomeProductRail
        id="home-pastries-heading"
        eyebrow="Crafted Daily"
        heading="Fresh Pastries"
        subtitle={
          minPastryPaise
            ? `Single-serve favourites starting from ${formatInrFromPaise(minPastryPaise)}`
            : "Fresh daily 100% eggless pastries."
        }
        ctaLabel={`Explore All ${pastries.length}`}
        ctaHref={links.categoryUrl("pastries")}
        products={pastries.slice(0, 10)}
      />

      {/* 9. Full-Bleed Unboxed Custom Celebration Cakes Editorial Band */}
      <section
        aria-labelledby="home-custom-cakes-heading"
        className="border-y border-gold/25 bg-navy text-ivory"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
          <div className="px-4 py-10 sm:px-6 sm:py-14 lg:col-span-6 lg:px-8 lg:py-16 lg:pr-12">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
              Bespoke Studio · By Quote
            </p>
            <h2
              id="home-custom-cakes-heading"
              className="mt-2.5 text-balance font-display text-3xl font-medium tracking-[-0.02em] text-white sm:text-5xl"
            >
              Custom Celebration Cakes
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-ivory/85 sm:text-base sm:leading-7">
              From intimate birthdays to multi-tier wedding centrepieces — crafted 100% eggless to your flavour, weight, colour palette, and event date.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium tracking-[0.06em] text-ivory/80 uppercase">
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                Multi-Tier Designs
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                100% Eggless
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                Written Quote First
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href={links.customCakes}
                className="bakinfy-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:bg-ivory"
              >
                <span>Request Custom Quote</span>
                <ArrowRightIcon className="size-4" />
              </Link>
              <a
                href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I would like a quote for a 100% eggless custom celebration cake.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-xs font-semibold tracking-[0.12em] text-ivory/90 uppercase hover:text-gold hover:underline"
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

      {/* 9. Editorial Central Kitchen Story */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-6">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-cocoa uppercase">
              Our Central Kitchen
            </p>
            <h2 className="mt-2 text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl">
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
      </section>

      {/* 10. Order Your Way + Mini FAQ Preview + Partner Strip */}
      <section
        aria-label="Ways to order and quick answers"
        className="border-t border-border bg-surface/60 py-8 sm:py-12"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-cocoa uppercase">
                  Direct Storefront
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-navy">
                  Order Online or COD
                </h3>
                <p className="mt-1.5 text-sm text-cocoa">
                  Scheduled delivery or pickup with UPI, cards &amp; Cash on Delivery.
                </p>
              </div>
              <Link
                href={links.shop}
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:text-caramel hover:underline"
              >
                <span>Shop Direct</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-cocoa uppercase">
                  Instant Delivery Apps
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-navy">
                  Zomato &amp; Swiggy
                </h3>
                <p className="mt-1.5 text-sm text-cocoa">
                  Find BAKINFY fresh 100% eggless bakes on your preferred delivery app.
                </p>
              </div>
              <div className="mt-4">
                <DeliveryPlatformBadges variant="light" prefix="" />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-cocoa uppercase">
                  Personal Help
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-navy">
                  Order on WhatsApp
                </h3>
                <p className="mt-1.5 text-sm text-cocoa">
                  Quick help with flavours, messages, bulk trays &amp; custom quotes.
                </p>
              </div>
              <a
                href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent("Hello BAKINFY, I would like to place an order.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:text-caramel hover:underline"
              >
                <span>Chat on WhatsApp</span>
                <ArrowRightIcon className="size-3.5" />
              </a>
            </div>
          </div>

          {/* Mini FAQ Preview (4 real entries, zero extra JS) */}
          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-border pt-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-cocoa uppercase">
                Quick Answers
              </p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.02em] text-navy">
                Frequently Asked
              </h2>
              <p className="mt-2 text-sm text-cocoa">
                Everything about our 100% eggless kitchen, guest checkout &amp; custom cakes.
              </p>
              <Link
                href="/faq"
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline"
              >
                <span>View All FAQs</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-border border-y border-border lg:col-span-8">
              {homeFaqs.map((faq) => (
                <details key={faq.id} className="group py-3.5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-navy sm:text-base">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-lg leading-none text-cocoa transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 pr-6 text-sm leading-6 text-cocoa">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {/* Quiet Partner & Franchise Callout */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-navy px-6 py-5 text-ivory">
            <p className="text-sm text-ivory/90">
              <strong className="font-semibold text-gold">Partner With BAKINFY:</strong>{" "}
              Open a franchise outlet or stock 100% eggless pastries in your café or shop.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/partners"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:bg-ivory"
              >
                <span>Register Your Shop</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
              <Link
                href="/partners/login"
                className="inline-flex min-h-10 items-center text-xs font-semibold tracking-[0.1em] text-ivory/85 uppercase hover:text-gold hover:underline"
              >
                Partner Sign-In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Returning Visitor Resume Row (hidden until user views items) */}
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
