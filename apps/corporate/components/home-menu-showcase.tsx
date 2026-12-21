"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  CatalogueCategoryMeta,
  CatalogueProduct,
} from "../lib/catalogue-data";
import { ArrowRightIcon } from "./icons";
import { ProductCard } from "./product-card";

const MAX_CARDS_PER_TAB = 8;

export function HomeMenuShowcase({
  categories,
  products,
}: {
  categories: readonly CatalogueCategoryMeta[];
  products: readonly CatalogueProduct[];
}) {
  const [activeTab, setActiveTab] = useState<string>("bestsellers");

  const tabs = useMemo(() => {
    const validCategories = categories.filter((c) =>
      products.some((p) => p.categorySlug === c.slug),
    );
    return [
      { id: "bestsellers", label: "Bestsellers" },
      ...validCategories.map((c) => ({ id: c.slug, label: c.title })),
    ];
  }, [categories, products]);

  const visibleProducts = useMemo(() => {
    if (activeTab === "bestsellers") {
      // Interleave across all live categories so Bestsellers mixes Cakes, Pastries, Cheesecakes & Slices
      const buckets = categories
        .map((cat) =>
          products
            .filter((p) => p.categorySlug === cat.slug)
            .sort((a, b) => {
              const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
              return featDiff !== 0 ? featDiff : a.featuredRank - b.featuredRank;
            }),
        )
        .filter((list) => list.length > 0);

      const mixed: CatalogueProduct[] = [];
      const seen = new Set<string>();
      let round = 0;
      while (mixed.length < MAX_CARDS_PER_TAB) {
        let addedInRound = false;
        for (const bucket of buckets) {
          const candidate = bucket[round];
          if (candidate && !seen.has(candidate.slug)) {
            seen.add(candidate.slug);
            mixed.push(candidate);
            addedInRound = true;
            if (mixed.length >= MAX_CARDS_PER_TAB) break;
          }
        }
        if (!addedInRound) break;
        round += 1;
      }
      return mixed;
    }
    return products
      .filter((p) => p.categorySlug === activeTab)
      .sort((a, b) => a.featuredRank - b.featuredRank)
      .slice(0, MAX_CARDS_PER_TAB);
  }, [activeTab, categories, products]);

  const activeHref =
    activeTab === "bestsellers"
      ? "/shop"
      : `/shop?category=${encodeURIComponent(activeTab)}`;
  const activeLabel =
    tabs.find((t) => t.id === activeTab)?.label ?? "Menu";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
        <div>
          <h2
            id="featured-creations-heading"
            className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
          >
            Signature Creations
          </h2>
          <p className="mt-1 text-sm text-cocoa sm:mt-1.5 sm:text-base">
            100% Eggless Whole Cakes, Fresh Pastries &amp; Cheesecakes crafted daily.
          </p>
        </div>

        <Link
          href={activeHref}
          className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline sm:min-h-11"
        >
          <span>{activeTab === "bestsellers" ? "Explore Full Menu" : `Shop ${activeLabel}`}</span>
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>

      {/* Quiet Editorial Tabs with clear mobile right fade cue & auto-scroll into view */}
      <div className="relative mt-3 sm:mt-4">
        <div
          role="tablist"
          aria-label="Browse menu highlights by category"
          className="bakinfy-no-scrollbar flex flex-nowrap items-center gap-4 overflow-x-auto border-b border-border/70 pb-0.5 pr-10 sm:gap-7 sm:pr-0"
        >
          {tabs.map((tab) => {
            const isSelected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={(event) => {
                  setActiveTab(tab.id);
                  event.currentTarget.scrollIntoView({
                    behavior: "smooth",
                    inline: "center",
                    block: "nearest",
                  });
                }}
                className={`min-h-9 shrink-0 border-b-2 pb-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-10 sm:pb-2 sm:text-sm ${
                  isSelected
                    ? "border-navy text-navy"
                    : "border-transparent text-cocoa hover:text-navy"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background via-background/80 to-transparent sm:hidden"
        />
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-7">
        {visibleProducts.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} eager />
          </li>
        ))}
      </ul>
    </div>
  );
}
