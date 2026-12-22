"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  getDefaultVariant,
  type CatalogueCategoryMeta,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { getProductTier, MenuSectionsGrid } from "./menu-sections-grid";
import {
  buildShopFilterHref,
  ShopFilterBar,
} from "./shop-filter-bar";

export function ShopInstantCatalog({
  categories,
  allProducts,
  initialCategory = "all",
  initialTag = "all",
  initialSort = "featured",
  initialQuery = "",
}: {
  categories: readonly CatalogueCategoryMeta[];
  allProducts: readonly CatalogueProduct[];
  initialCategory?: string;
  initialTag?: string;
  initialSort?: string;
  initialQuery?: string;
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeTag, setActiveTag] = useState(
    initialTag === "under-100" ? "single-serve" : initialTag,
  );
  const [activeSort, setActiveSort] = useState(initialSort);
  const [activeQuery, setActiveQuery] = useState(initialQuery);

  const syncUrl = (next: {
    category: string;
    tag: string;
    sort: string;
    q: string;
  }) => {
    if (typeof window === "undefined") return;
    const href = buildShopFilterHref(next);
    window.history.replaceState(null, "", href);
  };

  const handleFilterChange = (patch: {
    category?: string;
    tag?: string;
    sort?: string;
    q?: string;
  }) => {
    const nextCategory = patch.category ?? activeCategory;
    const nextTag = patch.tag ?? activeTag;
    const nextSort = patch.sort ?? activeSort;
    const nextQuery = patch.q ?? activeQuery;

    setActiveCategory(nextCategory);
    setActiveTag(nextTag);
    setActiveSort(nextSort);
    setActiveQuery(nextQuery);
    syncUrl({
      category: nextCategory,
      tag: nextTag,
      sort: nextSort,
      q: nextQuery,
    });
  };

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of allProducts) {
      counts.set(p.categorySlug, (counts.get(p.categorySlug) ?? 0) + 1);
    }
    return counts;
  }, [allProducts]);

  const products = useMemo(() => {
    const qLower = activeQuery.trim().toLowerCase();
    const filtered = allProducts.filter((product) => {
      if (activeCategory !== "all" && product.categorySlug !== activeCategory) {
        return false;
      }

      if (activeTag === "single-serve") {
        const minPrice = Math.min(...product.variants.map((v) => v.amountPaise));
        if (minPrice >= 10000) return false;
      } else if (activeTag === "bestsellers") {
        if (!product.isFeatured) return false;
      } else if (
        activeTag === "classic" ||
        activeTag === "signature" ||
        activeTag === "exotic"
      ) {
        const tier = getProductTier(product);
        if (!tier || tier.toLowerCase() !== activeTag) return false;
      }

      if (qLower) {
        const searchable = [
          product.title,
          product.categoryTitle,
          product.shortDescription,
          ...product.flavourNotes,
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(qLower)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const minA = getDefaultVariant(a.variants)?.amountPaise ?? 0;
      const minB = getDefaultVariant(b.variants)?.amountPaise ?? 0;
      if (activeSort === "price-asc") return minA - minB;
      if (activeSort === "price-desc") return minB - minA;
      return a.featuredRank - b.featuredRank;
    });
  }, [allProducts, activeCategory, activeTag, activeSort, activeQuery]);

  return (
    <div className="mt-3.5 sm:mt-5">
      {/* Clean Desktop Split-Rail + Mobile Single Sleek Filter Rail */}
      <div className="mt-2 md:mt-6 md:grid md:grid-cols-[204px_minmax(0,1fr)] md:items-start md:gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside
          aria-label="Menu categories"
          className="hidden md:sticky md:top-24 md:flex md:flex-col md:gap-1 md:rounded-2xl md:border md:border-border md:bg-surface md:p-2.5"
        >
          <button
            type="button"
            onClick={() => handleFilterChange({ category: "all" })}
            aria-pressed={activeCategory === "all"}
            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors ${
              activeCategory === "all"
                ? "bg-navy text-ivory shadow-xs"
                : "text-navy hover:bg-background"
            }`}
          >
            <span className="truncate text-xs font-semibold">All Menu</span>
            <span
              className={`shrink-0 text-[11px] font-medium tabular-nums ${
                activeCategory === "all" ? "text-gold" : "text-cocoa"
              }`}
            >
              {allProducts.length}
            </span>
          </button>

          {categories.map((cat) => {
            const selected = activeCategory === cat.slug;
            const count = categoryCounts.get(cat.slug) ?? 0;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleFilterChange({ category: cat.slug })}
                aria-pressed={selected}
                className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  selected
                    ? "bg-navy text-ivory shadow-xs"
                    : "text-navy hover:bg-background"
                }`}
              >
                <span className="truncate text-xs font-semibold">
                  {cat.title}
                </span>
                <span
                  className={`shrink-0 text-[11px] font-medium tabular-nums ${
                    selected ? "text-gold" : "text-cocoa"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        <div className="min-w-0">
          {/* Quick Sort & Collection Chips (plus full-width sticky category pills on mobile) */}
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <ShopFilterBar
                categories={categories}
                activeCategory={activeCategory}
                activeTag={activeTag}
                activeSort={activeSort}
                activeQuery={activeQuery}
                routeMode="shop"
                hideCategories="desktop"
                onFilterChange={handleFilterChange}
              />
            </div>

            <div className="hidden shrink-0 items-center gap-1.5 md:flex">
              <button
                type="button"
                onClick={() =>
                  handleFilterChange({
                    tag: activeTag === "single-serve" ? "all" : "single-serve",
                  })
                }
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTag === "single-serve"
                    ? "border-navy bg-navy text-ivory"
                    : "border-border bg-surface text-navy hover:border-gold"
                }`}
              >
                Under ₹99
              </button>
              <button
                type="button"
                onClick={() =>
                  handleFilterChange({
                    tag: activeTag === "bestsellers" ? "all" : "bestsellers",
                  })
                }
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTag === "bestsellers"
                    ? "border-navy bg-navy text-ivory"
                    : "border-border bg-surface text-navy hover:border-gold"
                }`}
              >
                Bestsellers
              </button>
            </div>
          </div>

          {activeQuery || activeTag !== "all" ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-cocoa sm:text-sm">
              <p>
                Showing <strong className="text-navy">{products.length}</strong>{" "}
                {products.length === 1 ? "creation" : "creations"}
                {activeQuery ? (
                  <>
                    {" "}
                    for &ldquo;<strong className="text-navy">{activeQuery}</strong>&rdquo;
                  </>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() =>
                  handleFilterChange({
                    category: "all",
                    tag: "all",
                    sort: "featured",
                    q: "",
                  })
                }
                className="font-semibold text-navy underline hover:text-caramel"
              >
                Clear filters
              </button>
            </div>
          ) : null}

          {products.length > 0 ? (
            <MenuSectionsGrid
              products={products}
              categories={categories}
              activeCategory={activeCategory}
              grouped={activeSort === "featured"}
            />
          ) : (
            <div className="mt-6 rounded-2xl border border-border bg-surface p-8 text-center sm:p-10">
              <h2 className="font-display text-2xl font-medium text-navy">
                No matching creations
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-cocoa">
                Reset filters to view our full bakery menu, or request a custom celebration cake.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleFilterChange({
                      category: "all",
                      tag: "all",
                      sort: "featured",
                      q: "",
                    })
                  }
                  className="bakinfy-pressable inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-primary-foreground uppercase"
                >
                  View All Menu
                </button>
                <Link
                  href="/custom-cakes"
                  className="inline-flex min-h-11 items-center rounded-full border border-navy px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-navy uppercase hover:bg-navy hover:text-ivory"
                >
                  Custom Cake Quote
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
