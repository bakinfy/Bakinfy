import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import {
  getProductTier,
  MenuSectionsGrid,
} from "../../components/menu-sections-grid";
import { fetchLiveCatalogue } from "../../lib/live-catalogue";

export const metadata: Metadata = {
  title: "Shop Cakes, Cheesecakes & Pastries",
  description:
    "Browse BAKINFY's 100% eggless Whole Cakes, Fresh Pastries, Whole Cheesecakes, and Cheesecake Slices crafted fresh daily.",
  alternates: {
    canonical: "/shop",
  },
};

const QUICK_FILTERS = [
  { id: "all", label: "All Collections" },
  { id: "classic", label: "Classic Range" },
  { id: "signature", label: "Signature Range" },
  { id: "exotic", label: "Exotic & Fusion" },
  { id: "single-serve", label: "Single-Serve (₹39–₹79)" },
  { id: "bestsellers", label: "Bestsellers" },
] as const;

const SORT_OPTIONS = [
  { id: "featured", label: "Organised by Menu" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
] as const;

function buildShopHref(params: {
  category: string;
  tag: string;
  sort: string;
  q: string;
}) {
  const sp = new URLSearchParams();
  if (params.category && params.category !== "all") {
    sp.set("category", params.category);
  }
  if (params.tag && params.tag !== "all") sp.set("tag", params.tag);
  if (params.sort && params.sort !== "featured") sp.set("sort", params.sort);
  if (params.q) sp.set("q", params.q);
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

async function ShopCatalogueContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const activeCategory =
    typeof resolved.category === "string" ? resolved.category : "all";
  const activeTag = typeof resolved.tag === "string" ? resolved.tag : "all";
  const activeSort =
    typeof resolved.sort === "string" ? resolved.sort : "featured";
  const activeQuery =
    typeof resolved.q === "string" ? resolved.q.trim().toLowerCase() : "";

  const { categories, products: allProducts } = await fetchLiveCatalogue();
  const filtered = allProducts.filter((product) => {
    if (activeCategory !== "all" && product.categorySlug !== activeCategory) {
      return false;
    }

    if (activeTag === "single-serve" || activeTag === "under-100") {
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

    if (activeQuery) {
      const searchable = [
        product.title,
        product.categoryTitle,
        product.shortDescription,
        ...product.flavourNotes,
      ]
        .join(" ")
        .toLowerCase();
      if (!searchable.includes(activeQuery)) return false;
    }
    return true;
  });

  const products = [...filtered].sort((a, b) => {
    const minA = a.variants[0]?.amountPaise ?? 0;
    const minB = b.variants[0]?.amountPaise ?? 0;
    if (activeSort === "price-asc") return minA - minB;
    if (activeSort === "price-desc") return minB - minA;
    return a.featuredRank - b.featuredRank;
  });

  return (
    <>
      {/* Sleek Dark Navy Category Tab Bar (horizontally scrollable on mobile) */}
      <nav
        aria-label="Menu categories"
        className="mt-5 overflow-x-auto rounded-2xl bg-navy px-4 py-1 text-ivory sm:mt-8"
      >
        <div className="flex min-w-max items-center gap-5 sm:gap-6">
          <Link
            href="/shop"
            className={`relative inline-flex min-h-13 items-center text-xs font-semibold tracking-[0.12em] uppercase transition-colors ${
              activeCategory === "all"
                ? "text-gold"
                : "text-ivory/85 hover:text-gold"
            }`}
          >
            <span>All Menu</span>
            {activeCategory === "all" ? (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-0.5 bg-gold"
              />
            ) : null}
          </Link>

          {categories.map((category) => {
            const isSelected = activeCategory === category.slug;
            return (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className={`relative inline-flex min-h-13 items-center text-xs font-semibold tracking-[0.12em] uppercase transition-colors ${
                  isSelected ? "text-gold" : "text-ivory/85 hover:text-gold"
                }`}
              >
                <span>{category.title}</span>
                {isSelected ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-gold"
                  />
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Collection Filters + Sort Bar */}
      <div className="mt-4 flex flex-col gap-3 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          aria-label="Collection filters"
        >
          {QUICK_FILTERS.map((chip) => {
            const isSelected =
              activeTag === chip.id ||
              (chip.id === "single-serve" && activeTag === "under-100");
            return (
              <Link
                key={chip.id}
                href={buildShopHref({
                  category: activeCategory,
                  tag: chip.id,
                  sort: activeSort,
                  q: activeQuery,
                })}
                className={`inline-flex min-h-9 shrink-0 items-center rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "bg-navy text-ivory"
                    : "border border-border bg-surface text-navy hover:border-gold"
                }`}
              >
                {chip.label}
              </Link>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Sort menu"
        >
          <span className="text-xs font-medium text-cocoa">View:</span>
          {SORT_OPTIONS.map((opt) => {
            const isSelected = activeSort === opt.id;
            return (
              <Link
                key={opt.id}
                href={buildShopHref({
                  category: activeCategory,
                  tag: activeTag,
                  sort: opt.id,
                  q: activeQuery,
                })}
                className={`inline-flex min-h-9 items-center rounded-md px-2.5 text-xs font-semibold ${
                  isSelected
                    ? "bg-gold/25 text-navy"
                    : "text-cocoa hover:text-navy"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </div>
      </div>

      {activeQuery ? (
        <div className="mt-6 flex items-center justify-between text-sm text-cocoa">
          <p>
            Filtered by &ldquo;
            <span className="font-semibold text-navy">{activeQuery}</span>&rdquo;
            ({products.length} {products.length === 1 ? "item" : "items"})
          </p>
          <Link href="/shop" className="font-semibold text-navy underline">
            Clear filter
          </Link>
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
        <div className="mt-10 rounded-2xl border border-border bg-surface p-10 text-center">
          <h2 className="font-display text-2xl font-medium text-navy">
            No matching creations
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-cocoa">
            Reset to view our full bakery menu, or request a custom celebration
            cake.
          </p>
          <Link
            href="/shop"
            className="bakinfy-pressable mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-primary-foreground uppercase"
          >
            View All Menu
          </Link>
        </div>
      )}
    </>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />

      <header className="mt-4 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-navy sm:text-5xl lg:text-6xl">
            BAKINFY Menu
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cocoa sm:text-base">
            100% Eggless Whole Cakes, Fresh Pastries, Whole Cheesecakes &amp; Cheesecake Slices crafted fresh daily.
          </p>
        </div>

        <Link
          href="/custom-cakes"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-navy px-5 py-2 text-xs font-semibold tracking-[0.1em] text-navy uppercase hover:bg-navy hover:text-ivory"
        >
          Custom Cakes
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
            Loading menu…
          </div>
        }
      >
        <ShopCatalogueContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
