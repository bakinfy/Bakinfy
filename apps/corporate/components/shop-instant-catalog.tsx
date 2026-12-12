"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  getDefaultVariant,
  type CatalogueCategoryMeta,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { MapPinIcon } from "./icons";
import { getProductTier, MenuSectionsGrid } from "./menu-sections-grid";
import {
  buildShopFilterHref,
  ShopFilterBar,
} from "./shop-filter-bar";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

function CategoryThumb({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const isDynamic = src.startsWith("/api/media/") || src.startsWith("http");
  if (isDynamic) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <Image
      src={src || "/images/cat-cakes.jpg"}
      alt={alt}
      fill
      sizes="48px"
      className="object-cover"
    />
  );
}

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
  const { selectedLocation, setLocationModalOpen } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const loc = hydrated ? selectedLocation : null;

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

  const defaultThumb = categories[0]?.imageSrc || "/images/cat-cakes.jpg";

  return (
    <div className="mt-3.5 sm:mt-5">
      {/* Live Location & Delivery Availability Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs shadow-2xs">
        <div className="flex min-w-0 items-center gap-2">
          <MapPinIcon className="size-4 shrink-0 text-caramel" />
          {loc ? (
            <p className="truncate font-medium text-navy">
              {loc.mode === "pickup" ? (
                <>
                  Pickup at <strong>{loc.label}</strong>{" "}
                  <span className="text-emerald-700">· ₹0 Same-Day</span>
                </>
              ) : (
                <>
                  Delivering to{" "}
                  <strong>
                    {loc.label}
                    {loc.pincode ? ` (${loc.pincode})` : ""}
                  </strong>{" "}
                  <span className="text-emerald-700">
                    ·{" "}
                    {loc.deliveryFeePaise === 0
                      ? "Free Delivery"
                      : typeof loc.deliveryFeePaise === "number"
                        ? `${formatInrFromPaise(loc.deliveryFeePaise)} Delivery`
                        : "Available"}{" "}
                    · Fresh Today
                  </span>
                </>
              )}
            </p>
          ) : (
            <p className="truncate text-cocoa">
              Select your pincode or shop pickup for delivery fees &amp; today&apos;s slots.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setLocationModalOpen(true)}
          className="shrink-0 font-semibold text-navy underline hover:text-caramel"
        >
          {loc ? "Change" : "Set Location"}
        </button>
      </div>

      {/* Mobile Visual Category Rail (< md) — keeps 2-column product grid full width */}
      <div
        role="region"
        aria-label="Browse categories"
        className="bakinfy-no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1 md:hidden"
      >
        <button
          type="button"
          onClick={() => handleFilterChange({ category: "all" })}
          aria-pressed={activeCategory === "all"}
          className={`flex w-18 shrink-0 flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-colors ${
            activeCategory === "all"
              ? "border-navy bg-navy text-ivory shadow-xs"
              : "border-border bg-surface text-navy"
          }`}
        >
          <span className="relative size-10 overflow-hidden rounded-lg bg-background">
            <CategoryThumb src={defaultThumb} alt="All Menu" />
          </span>
          <span className="line-clamp-2 text-[10px] font-semibold leading-tight">
            All ({allProducts.length})
          </span>
        </button>

        {categories.map((cat) => {
          const selected = activeCategory === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleFilterChange({ category: cat.slug })}
              aria-pressed={selected}
              className={`flex w-18 shrink-0 flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-colors ${
                selected
                  ? "border-navy bg-navy text-ivory shadow-xs"
                  : "border-border bg-surface text-navy"
              }`}
            >
              <span className="relative size-10 overflow-hidden rounded-lg bg-background">
                <CategoryThumb src={cat.imageSrc} alt={cat.title} />
              </span>
              <span className="line-clamp-2 text-[10px] font-semibold leading-tight">
                {cat.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Split-Rail Master-Detail Layout (md+) */}
      <div className="mt-4 md:mt-6 md:grid md:grid-cols-[204px_minmax(0,1fr)] md:items-start md:gap-6 lg:grid-cols-[224px_minmax(0,1fr)]">
        <aside
          aria-label="Menu categories"
          className="hidden md:sticky md:top-24 md:flex md:flex-col md:gap-1.5 md:rounded-2xl md:border md:border-border md:bg-surface md:p-2.5"
        >
          <button
            type="button"
            onClick={() => handleFilterChange({ category: "all" })}
            aria-pressed={activeCategory === "all"}
            className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
              activeCategory === "all"
                ? "bg-navy text-ivory shadow-xs"
                : "text-navy hover:bg-background"
            }`}
          >
            <span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-background">
              <CategoryThumb src={defaultThumb} alt="All Menu" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">
                All Menu
              </span>
              <span
                className={`block text-[10px] ${
                  activeCategory === "all" ? "text-gold" : "text-cocoa"
                }`}
              >
                {allProducts.length} items
              </span>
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
                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  selected
                    ? "bg-navy text-ivory shadow-xs"
                    : "text-navy hover:bg-background"
                }`}
              >
                <span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-background">
                  <CategoryThumb src={cat.imageSrc} alt={cat.title} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">
                    {cat.title}
                  </span>
                  <span
                    className={`block text-[10px] ${
                      selected ? "text-gold" : "text-cocoa"
                    }`}
                  >
                    {count} {count === 1 ? "item" : "items"}
                  </span>
                </span>
              </button>
            );
          })}
        </aside>

        <div className="min-w-0">
          {/* Quick Sort & Collection Chips + Single-Serve Shortcuts */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ShopFilterBar
              categories={categories}
              activeCategory={activeCategory}
              activeTag={activeTag}
              activeSort={activeSort}
              activeQuery={activeQuery}
              routeMode="shop"
              hideCategories
              onFilterChange={handleFilterChange}
            />

            <div className="hidden items-center gap-1.5 sm:flex">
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
