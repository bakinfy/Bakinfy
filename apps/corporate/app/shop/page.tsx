import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import {
  getProductTier,
  MenuSectionsGrid,
} from "../../components/menu-sections-grid";
import { ShopFilterBar } from "../../components/shop-filter-bar";
import { getDefaultVariant } from "../../lib/catalogue-data";
import { fetchLiveCatalogue } from "../../lib/live-catalogue";

export const metadata: Metadata = {
  title: "Shop Cakes, Cheesecakes & Pastries",
  description:
    "Browse BAKINFY's 100% eggless Whole Cakes, Fresh Pastries, Whole Cheesecakes, and Cheesecake Slices crafted fresh daily.",
  alternates: {
    canonical: "/shop",
  },
};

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
    const minA = getDefaultVariant(a.variants)?.amountPaise ?? 0;
    const minB = getDefaultVariant(b.variants)?.amountPaise ?? 0;
    if (activeSort === "price-asc") return minA - minB;
    if (activeSort === "price-desc") return minB - minA;
    return a.featuredRank - b.featuredRank;
  });

  return (
    <>
      <ShopFilterBar
        categories={categories}
        activeCategory={activeCategory}
        activeTag={activeTag}
        activeSort={activeSort}
        activeQuery={activeQuery}
        routeMode="shop"
      />

      {activeQuery ? (
        <div className="mt-4 flex items-center justify-between text-xs text-cocoa sm:text-sm">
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
        <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center sm:p-10">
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
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-4 sm:px-6 sm:pb-14 sm:pt-8 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />

      <header className="mt-2.5 flex items-center justify-between gap-3 sm:mt-4 sm:items-end">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:text-4xl lg:text-5xl">
            BAKINFY Menu
          </h1>
          <p className="mt-1 hidden max-w-xl text-sm text-cocoa sm:block">
            100% Eggless Whole Cakes, Fresh Pastries, Whole Cheesecakes &amp; Cheesecake Slices crafted fresh daily.
          </p>
        </div>

        <Link
          href="/custom-cakes"
          className="inline-flex h-8.5 shrink-0 items-center justify-center rounded-full border border-navy px-3.5 text-[11px] font-semibold tracking-[0.08em] text-navy uppercase hover:bg-navy hover:text-ivory sm:min-h-10 sm:px-5 sm:text-xs"
        >
          Custom Cakes
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="mt-6 grid animate-pulse grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-border bg-surface sm:rounded-2xl"
              >
                <div className="aspect-[4/5] w-full bg-background/80" />
                <div className="space-y-2.5 p-3 sm:p-4">
                  <div className="h-4 w-4/5 rounded bg-background" />
                  <div className="h-4 w-1/2 rounded bg-background" />
                  <div className="h-9 w-full rounded-lg bg-background" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <ShopCatalogueContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
