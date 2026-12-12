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
      return [
        ...products.filter((p) => p.isFeatured),
        ...products.filter((p) => !p.isFeatured),
      ].slice(0, MAX_CARDS_PER_TAB);
    }
    return products
      .filter((p) => p.categorySlug === activeTab)
      .sort((a, b) => a.featuredRank - b.featuredRank)
      .slice(0, MAX_CARDS_PER_TAB);
  }, [activeTab, products]);

  const activeHref =
    activeTab === "bestsellers"
      ? "/shop"
      : `/shop?category=${encodeURIComponent(activeTab)}`;
  const activeLabel =
    tabs.find((t) => t.id === activeTab)?.label ?? "Menu";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="featured-creations-heading"
          className="font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
        >
          Signature Creations
        </h2>

        <Link
          href={activeHref}
          className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline"
        >
          <span>Shop {activeTab === "bestsellers" ? "Full Menu" : activeLabel}</span>
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>

      {/* Quiet Editorial Tabs */}
      <div
        role="tablist"
        aria-label="Browse menu highlights by category"
        className="bakinfy-no-scrollbar mt-5 flex flex-nowrap items-center gap-5 overflow-x-auto border-b border-border/70 pb-0.5 sm:gap-7"
      >
        {tabs.map((tab) => {
          const isSelected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 pb-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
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

      <ul className="mt-7 grid grid-cols-2 gap-3.5 sm:mt-10 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-7">
        {visibleProducts.map((product, index) => (
          <li key={product.slug}>
            <ProductCard product={product} eager={index < 4} />
          </li>
        ))}
      </ul>
    </div>
  );
}
