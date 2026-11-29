"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getProductBySlug } from "../lib/catalogue-data";
import { ProductCard } from "./product-card";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

export function RecentlyViewedStrip({ currentSlug }: { currentSlug: string }) {
  const { recentlyViewedSlugs, recordProductView } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    recordProductView(currentSlug);
    // recordProductView is stable enough for slug change tracking
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlug]);

  if (!hydrated) {
    return null;
  }

  const items = recentlyViewedSlugs
    .filter((slug) => slug !== currentSlug)
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 4);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="mt-14 border-t border-border pt-12"
    >
      <h2
        id="recently-viewed-heading"
        className="font-display text-3xl font-medium tracking-[-0.02em] text-navy"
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
