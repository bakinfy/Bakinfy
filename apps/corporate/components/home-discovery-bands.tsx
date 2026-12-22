import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  getDefaultVariant,
  resolveOrderedGalleryMedia,
  type CatalogueCategoryMeta,
  type CatalogueProduct,
} from "../lib/catalogue-data";

interface CategoryTile {
  readonly key: string;
  readonly title: string;
  readonly priceLabel: string;
  readonly href: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

function resolveCategoryPhoto(
  category: CatalogueCategoryMeta,
  products: readonly CatalogueProduct[],
): { src: string; alt: string } {
  const candidates = products
    .filter((p) => p.categorySlug === category.slug)
    .sort((a, b) => {
      const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      return featDiff !== 0 ? featDiff : a.featuredRank - b.featuredRank;
    });

  for (const product of candidates) {
    const primary = resolveOrderedGalleryMedia(
      product.media,
      product.imageSrc,
      product.imageAlt,
    )[0];
    if (
      primary &&
      primary.type === "image" &&
      primary.url.trim().length > 0
    ) {
      return {
        src: primary.url,
        alt: primary.alt || `${category.title} by BAKINFY`,
      };
    }
  }

  return {
    src: category.imageSrc,
    alt: category.imageAlt || category.title,
  };
}

export function HomeCategoryStrip({
  categories,
  products,
  customCakesHref,
}: {
  categories: readonly CatalogueCategoryMeta[];
  products: readonly CatalogueProduct[];
  customCakesHref: string;
}) {
  const categoryTiles: CategoryTile[] = categories
    .filter((cat) => products.some((p) => p.categorySlug === cat.slug))
    .map((cat) => {
      const catProducts = products.filter((p) => p.categorySlug === cat.slug);
      const minPaise = catProducts.reduce((min, p) => {
        const prices = p.variants.map((v) => v.amountPaise);
        const low =
          prices.length > 0
            ? Math.min(...prices)
            : (getDefaultVariant(p.variants)?.amountPaise ?? Infinity);
        return Math.min(min, low);
      }, Infinity);
      const photo = resolveCategoryPhoto(cat, products);
      return {
        key: cat.slug,
        title: cat.title,
        priceLabel: Number.isFinite(minPaise)
          ? `From ${formatInrFromPaise(minPaise)}`
          : "Explore",
        href: `/categories/${cat.slug}`,
        imageSrc: photo.src,
        imageAlt: photo.alt,
      };
    });

  categoryTiles.push({
    key: "custom-cakes",
    title: "Custom Cakes",
    priceLabel: "By quote",
    href: customCakesHref,
    imageSrc: "/images/cat-custom-cakes.jpg",
    imageAlt: "Custom multi-tier 100% eggless celebration cake by BAKINFY",
  });

  if (categoryTiles.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="home-category-strip-heading"
      className="mx-auto w-full max-w-7xl px-4 pb-2 pt-7 sm:px-6 sm:pt-10 lg:px-8"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="home-category-strip-heading"
          className="font-display text-xl font-medium tracking-[-0.015em] text-navy sm:text-2xl"
        >
          What are you craving?
        </h2>
        <Link
          href="/shop"
          className="text-xs font-semibold tracking-[0.08em] text-cocoa uppercase hover:text-navy hover:underline"
        >
          View All
        </Link>
      </div>

      <ul className="bakinfy-no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible md:pb-0">
        {categoryTiles.map((tile, idx) => {
          const isDynamic =
            tile.imageSrc.startsWith("/api/media/") ||
            tile.imageSrc.startsWith("http");
          return (
            <li
              key={tile.key}
              className="w-[128px] shrink-0 snap-start sm:w-[152px] md:w-auto"
            >
              <Link href={tile.href} className="group block">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-xs transition-all duration-200 group-hover:border-gold group-hover:shadow-soft">
                  {isDynamic ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tile.imageSrc}
                      alt={tile.imageAlt}
                      loading={idx < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <Image
                      src={tile.imageSrc}
                      alt={tile.imageAlt}
                      fill
                      loading={idx < 4 ? "eager" : "lazy"}
                      sizes="(min-width: 768px) 20vw, 152px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <p className="mt-2 text-center font-sans text-xs font-semibold tracking-[-0.01em] text-navy transition-colors group-hover:text-caramel sm:text-sm">
                  {tile.title}
                </p>
                <p className="text-center text-[11px] font-medium text-cocoa tabular-nums">
                  {tile.priceLabel}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const PROMISE_PILLARS = [
  {
    key: "eggless",
    title: "100% Eggless Kitchen",
    caption: "Pure eggless sponges, mousses & creams.",
  },
  {
    key: "fresh",
    title: "Baked Fresh Daily",
    caption: "Handcrafted in small morning batches.",
  },
  {
    key: "delivery",
    title: "Delivery & Store Pickup",
    caption: "Scheduled doorstep slots or outlet pickup.",
  },
  {
    key: "ingredients",
    title: "Couverture & Real Fruit",
    caption: "Fine Belgian cocoa, cheese & seasonal fruit.",
  },
] as const;

function PromiseIcon({ kind }: { kind: (typeof PROMISE_PILLARS)[number]["key"] }) {
  switch (kind) {
    case "eggless":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="size-5" aria-hidden="true">
          <path d="M12 21c4.5 0 7-3.6 7-8.2C19 7.8 14.5 3.8 12 3c-2.5.8-7 4.8-7 9.8C5 17.4 7.5 21 12 21Z" />
          <path d="M12 9v8M9.5 13.5 12 11l2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "fresh":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="size-5" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v4.5l3 1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "delivery":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="size-5" aria-hidden="true">
          <path d="M4 7.5h11v9H4z" strokeLinejoin="round" />
          <path d="M15 10.5h3.2L20 13v3.5h-5" strokeLinejoin="round" />
          <circle cx="7.5" cy="17.5" r="1.5" />
          <circle cx="17" cy="17.5" r="1.5" />
        </svg>
      );
    case "ingredients":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="size-5" aria-hidden="true">
          <path d="m12 3 2.1 5.3L19.5 9l-4.1 3.7 1.1 5.5L12 15.6 7.5 18.2l1.1-5.5L4.5 9l5.4-.7L12 3Z" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function HomePromiseBand() {
  return (
    <section
      aria-labelledby="home-promise-heading"
      className="border-y border-border/80 bg-surface/70 py-8 sm:py-10"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="home-promise-heading"
            className="font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:text-3xl"
          >
            The BAKINFY Promise
          </h2>
          <p className="mt-1 text-xs text-cocoa sm:text-sm">
            Honest craft in every slice, baked fresh in Varanasi.
          </p>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {PROMISE_PILLARS.map((item) => (
            <li
              key={item.key}
              className="flex flex-col items-center rounded-2xl border border-border/60 bg-background/80 px-3 py-4 text-center sm:px-4 sm:py-5"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-full border border-gold/45 bg-surface text-navy">
                <PromiseIcon kind={item.key} />
              </span>
              <h3 className="mt-2.5 text-xs font-semibold tracking-[-0.01em] text-navy sm:text-sm">
                {item.title}
              </h3>
              <p className="mt-1 text-[11px] leading-4 text-cocoa sm:text-xs sm:leading-5">
                {item.caption}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
