"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getProductBySlug, type CatalogueProduct } from "../lib/catalogue-data";
import { ProductCard } from "./product-card";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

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

  if (!hydrated) {
    return null;
  }

  const items = recentlyViewedSlugs
    .filter((slug) => !currentSlug || slug !== currentSlug)
    .map(
      (slug) =>
        catalogProducts?.find((product) => product.slug === slug) ??
        getProductBySlug(slug),
    )
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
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
