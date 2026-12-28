"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { CatalogueProduct } from "../lib/catalogue-data";
import { ProductCard } from "./product-card";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

interface CatalogueApiItem {
  slug: string;
  title: string;
  categorySlug?: string;
  categoryTitle: string;
  shortDescription?: string;
  flavourNotes?: string[];
  imageSrc: string;
  imageAlt: string;
  startingPricePaise: number;
  variantId: string;
  variantLabel: string;
  packDetail: string;
  isFeatured: boolean;
}

function mapApiItemToProduct(item: CatalogueApiItem): CatalogueProduct {
  return {
    slug: item.slug,
    title: item.title,
    categorySlug: item.categorySlug ?? "",
    categoryTitle: item.categoryTitle,
    shortDescription: item.shortDescription ?? "",
    craftStory: "",
    flavourNotes: item.flavourNotes ?? [],
    craftAttribute: "Daily Bake",
    egglessGuarantee: "100% Eggless",
    storageNote: "",
    featuredRank: 99,
    isFeatured: item.isFeatured,
    imageSrc: item.imageSrc,
    imageAlt: item.imageAlt,
    variants: [
      {
        id: item.variantId,
        label: item.variantLabel,
        packDetail: item.packDetail,
        sampleSku: item.slug.toUpperCase(),
        amountPaise: item.startingPricePaise,
      },
    ],
  };
}

export function RecentlyViewedStrip({
  currentSlug,
  catalogProducts,
  contained = false,
}: {
  currentSlug?: string;
  catalogProducts?: readonly CatalogueProduct[];
  contained?: boolean;
}) {
  const { recentlyViewedSlugs, recordProductView } = useStorefront();
  const [lazyProducts, setLazyProducts] = useState<CatalogueProduct[] | null>(
    null,
  );
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (currentSlug) {
      recordProductView(currentSlug);
    }
    // recordProductView is stable enough for slug change tracking
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlug]);

  const neededSlugs = recentlyViewedSlugs.filter(
    (slug) => !currentSlug || slug !== currentSlug,
  );

  useEffect(() => {
    if (
      !hydrated ||
      catalogProducts ||
      lazyProducts !== null ||
      neededSlugs.length === 0
    ) {
      return;
    }
    let cancelled = false;
    fetch("/api/catalogue")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: { items?: CatalogueApiItem[] } } | null) => {
        if (cancelled) return;
        const rawItems = json?.data?.items ?? [];
        setLazyProducts(rawItems.map(mapApiItemToProduct));
      })
      .catch(() => {
        if (!cancelled) setLazyProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, catalogProducts, lazyProducts, neededSlugs.length]);

  if (!hydrated) {
    return null;
  }

  const sourceProducts = catalogProducts ?? lazyProducts ?? [];
  const items = neededSlugs
    .map((slug) => sourceProducts.find((product) => product.slug === slug))
    .filter((item): item is CatalogueProduct => Boolean(item))
    .slice(0, 4);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className={
        contained
          ? "mx-auto w-full max-w-7xl border-t border-border px-4 py-10 sm:px-6 lg:px-8"
          : "mt-14 border-t border-border pt-12"
      }
    >
      <h2
        id="recently-viewed-heading"
        className="font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:text-3xl"
      >
        Recently Viewed
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {items.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
