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
      { id: "bestsellers", label: "Signature Bestsellers" },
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
    tabs.find((t) => t.id === activeTab)?.label ?? "Full Menu";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-caramel uppercase">
            100% Eggless · Order Instant
          </p>
          <h2
            id="featured-creations-heading"
            className="mt-1 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-5xl"
          >
            Signature Creations
          </h2>
        </div>

        <Link
          href={activeHref}
          className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:text-caramel hover:underline"
        >
          <span>View All {activeTab === "bestsellers" ? "Menu" : activeLabel}</span>
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>

      {/* Interactive Category Tabs */}
      <div
        role="tablist"
        aria-label="Browse menu highlights by category"
        className="bakinfy-no-scrollbar mt-5 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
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
              className={`min-h-10 shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                isSelected
                  ? "border-navy bg-navy text-ivory shadow-xs"
                  : "border-border bg-background text-navy hover:border-gold"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {visibleProducts.map((product, index) => (
          <li key={product.slug}>
            <ProductCard product={product} eager={index < 4} />
          </li>
        ))}
      </ul>
    </div>
  );
}
