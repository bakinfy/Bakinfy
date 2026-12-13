import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { ShopInstantCatalog } from "../../components/shop-instant-catalog";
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
  const [resolved, { categories, products }] = await Promise.all([
    searchParams,
    fetchLiveCatalogue(),
  ]);

  const activeCategory =
    typeof resolved.category === "string" ? resolved.category : "all";
  const activeTag = typeof resolved.tag === "string" ? resolved.tag : "all";
  const activeSort =
    typeof resolved.sort === "string" ? resolved.sort : "featured";
  const activeQuery =
    typeof resolved.q === "string" ? resolved.q.trim() : "";

  return (
    <ShopInstantCatalog
      categories={categories}
      allProducts={products}
      initialCategory={activeCategory}
      initialTag={activeTag}
      initialSort={activeSort}
      initialQuery={activeQuery}
    />
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20 sm:pt-8 lg:px-8 lg:pb-24 lg:pt-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />

      <header className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:mt-4 sm:items-end">
        <div className="min-w-0">
          <h1 className="font-display text-[26px] leading-tight font-medium tracking-[-0.02em] text-navy sm:text-4xl lg:text-5xl">
            BAKINFY Menu
          </h1>
          <p className="mt-1 hidden max-w-xl text-sm text-cocoa sm:block">
            100% Eggless Whole Cakes, Fresh Pastries, Whole Cheesecakes &amp; Cheesecake Slices crafted fresh daily.
          </p>
        </div>

        <Link
          href="/custom-cakes"
          className="inline-flex h-8.5 shrink-0 items-center justify-center rounded-full border border-navy px-3 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-navy uppercase hover:bg-navy hover:text-ivory sm:min-h-10 sm:px-5 sm:text-xs sm:tracking-[0.08em]"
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
