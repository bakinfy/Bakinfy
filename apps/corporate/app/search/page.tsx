import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { SearchIcon } from "../../components/icons";
import { ProductCard } from "../../components/product-card";
import { fetchLiveCatalogue } from "../../lib/live-catalogue";

export const metadata: Metadata = {
  title: "Search Bakery Menu",
  description:
    "Search 100% eggless Whole Cakes, Cheesecakes, Cheesecake Slices, and Fresh Pastries at BAKINFY.",
  alternates: {
    canonical: "/search",
  },
};

async function SearchResultsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const query = typeof resolved.q === "string" ? resolved.q.trim() : "";
  const { products } = await fetchLiveCatalogue();
  const normalized = query.toLowerCase();
  const results = normalized
    ? products.filter((product) =>
        [
          product.title,
          product.categoryTitle,
          product.shortDescription,
          ...product.flavourNotes,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalized),
      )
    : products;

  return (
    <>
      <form action="/search" method="get" className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="catalogue-search-q" className="sr-only">
          Search products by name, category, or flavour
        </label>
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-cocoa" />
          <input
            id="catalogue-search-q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search chocolate, red velvet, biscoff, cheesecake, pastry…"
            className="block min-h-12 w-full rounded-lg border border-border bg-surface py-3 pl-10 pr-4 text-base text-navy placeholder:text-cocoa/70"
          />
        </div>
        <button
          type="submit"
          className="bakinfy-pressable inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          Search
        </button>
      </form>

      <p className="mt-6 text-sm text-cocoa">
        {query ? (
          <>
            <span className="font-semibold text-navy">{results.length}</span>{" "}
            {results.length === 1 ? "result" : "results"} for{" "}
            <span className="font-semibold text-navy">&ldquo;{query}&rdquo;</span>
          </>
        ) : (
          <>
            Showing all{" "}
            <span className="font-semibold text-navy">{results.length}</span>{" "}
            catalogue items
          </>
        )}
      </p>

      {results.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4 lg:gap-6">
          {results.map((product, index) => (
            <li key={product.slug}>
              <ProductCard product={product} eager={index < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center">
          <h2 className="font-display text-2xl font-medium text-navy">
            No items found for &ldquo;{query}&rdquo;
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-cocoa">
            Try searching for chocolate, espresso, almond, berry, or browse our full
            menu.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="bakinfy-pressable inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Browse full menu
            </Link>
            <Link
              href="/custom-cakes"
              className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-navy"
            >
              Request a Custom Cake
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />

      <header className="mt-6 max-w-2xl border-b border-border pb-8">
        <h1 className="text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl">
          Search Our Bakery Menu
        </h1>
        <p className="mt-3 text-base leading-7 text-cocoa">
          Filter across signature cakes, patisserie slices, chilled desserts, and
          brownie gift boxes.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-sm text-cocoa">
            Searching bakery catalogue...
          </div>
        }
      >
        <SearchResultsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
