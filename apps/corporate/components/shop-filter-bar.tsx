"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  CloseIcon,
} from "./icons";

export const SHOP_COLLECTION_FILTERS = [
  { id: "all", label: "All Collections" },
  { id: "classic", label: "Classic Range" },
  { id: "signature", label: "Signature Range" },
  { id: "exotic", label: "Exotic & Fusion" },
  { id: "single-serve", label: "Single-Serve (₹39–₹79)" },
  { id: "bestsellers", label: "Bestsellers" },
] as const;

export const SHOP_SORT_OPTIONS = [
  { id: "featured", label: "Organised by Menu" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
] as const;

export interface ShopFilterCategoryItem {
  slug: string;
  title: string;
}

export function buildShopFilterHref(params: {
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

function SortArrowsIcon({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m7 15 5 5 5-5" />
      <path d="m7 9 5-5 5 5" />
    </svg>
  );
}

export function ShopFilterBar({
  categories,
  activeCategory,
  activeTag = "all",
  activeSort = "featured",
  activeQuery = "",
  routeMode = "shop",
  hideCategories = false,
  onFilterChange,
}: {
  categories: readonly ShopFilterCategoryItem[];
  activeCategory: string;
  activeTag?: string;
  activeSort?: string;
  activeQuery?: string;
  routeMode?: "shop" | "category-page";
  hideCategories?: boolean | "desktop";
  onFilterChange?: (next: {
    category?: string;
    tag?: string;
    sort?: string;
  }) => void;
}) {
  const router = useRouter();
  const [openSheet, setOpenSheet] = useState<"sort" | "collection" | null>(null);

  useEffect(() => {
    if (!openSheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSheet(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSheet]);

  const normalizedTag = activeTag === "under-100" ? "single-serve" : activeTag;
  const activeSortMeta =
    SHOP_SORT_OPTIONS.find((s) => s.id === activeSort) ?? SHOP_SORT_OPTIONS[0];
  const activeCollectionMeta =
    SHOP_COLLECTION_FILTERS.find((c) => c.id === normalizedTag) ??
    SHOP_COLLECTION_FILTERS[0];

  const isSortActive = activeSort !== "featured";
  const isCollectionActive = normalizedTag !== "all";

  // Bakingo-style pinning: move active category right after Sort & Collection on mobile/desktop
  const orderedCategories =
    activeCategory !== "all"
      ? [
          ...categories.filter((c) => c.slug === activeCategory),
          ...categories.filter((c) => c.slug !== activeCategory),
        ]
      : categories;

  const getCategoryHref = (slug: string) => {
    if (routeMode === "category-page") {
      return slug === "all" ? "/shop" : `/categories/${slug}`;
    }
    return buildShopFilterHref({
      category: slug,
      tag: normalizedTag,
      sort: activeSort,
      q: activeQuery,
    });
  };

  const applyFilter = (next: { category?: string; tag?: string; sort?: string }) => {
    setOpenSheet(null);
    if (onFilterChange) {
      onFilterChange(next);
      return;
    }
    router.push(
      buildShopFilterHref({
        category: next.category ?? activeCategory,
        tag: next.tag ?? normalizedTag,
        sort: next.sort ?? activeSort,
        q: activeQuery,
      }),
    );
  };

  return (
    <>
      {/* Single sleek horizontal rail — inspired by Bakingo mobile filter bar */}
      <div className="relative mt-3 sm:mt-5">
        <div
          className="bakinfy-no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto py-0.5 pr-7 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:pr-0"
          role="region"
          aria-label="Filter and sort menu"
        >
          {/* 1. Sort Chip (opens clean bottom sheet on phone / modal on desktop) */}
          <button
            type="button"
            onClick={() => setOpenSheet("sort")}
            aria-haspopup="dialog"
            aria-expanded={openSheet === "sort"}
            className={`inline-flex h-8.5 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9.5 sm:px-3.5 sm:text-[13px] ${
              isSortActive
                ? "border-navy bg-gold/25 text-navy"
                : "border-border bg-surface text-navy hover:border-gold"
            }`}
          >
            <SortArrowsIcon className="size-3.5 shrink-0 text-navy" />
            <span>{isSortActive ? activeSortMeta.label : "Sort"}</span>
          </button>

          {/* 2. Collections Chip (replaces bulky second row of range pills on phone) */}
          <button
            type="button"
            onClick={() => setOpenSheet("collection")}
            aria-haspopup="dialog"
            aria-expanded={openSheet === "collection"}
            className={`inline-flex h-8.5 shrink-0 items-center gap-1 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9.5 sm:px-3.5 sm:text-[13px] ${
              isCollectionActive
                ? "border-navy bg-gold/25 text-navy"
                : "border-border bg-surface text-navy hover:border-gold"
            }`}
          >
            <span>
              {isCollectionActive ? activeCollectionMeta.label : "Collections"}
            </span>
            <ChevronDownIcon className="size-3.5 shrink-0 opacity-75" />
          </button>

          {hideCategories !== true ? (
            <div
              className={
                hideCategories === "desktop"
                  ? "flex flex-nowrap items-center gap-2 md:hidden"
                  : "flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-2.5"
              }
            >
              <span
                aria-hidden="true"
                className="mx-0.5 h-4 w-px shrink-0 bg-border"
              />

              {/* 3. Category Pills inline on the same single rail */}
              {onFilterChange ? (
                <>
                  <button
                    type="button"
                    onClick={() => applyFilter({ category: "all" })}
                    className={`inline-flex h-8.5 shrink-0 items-center rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9.5 sm:px-3.5 sm:text-[13px] ${
                      activeCategory === "all"
                        ? "border-navy bg-navy text-ivory"
                        : "border-border bg-surface text-navy hover:border-gold"
                    }`}
                  >
                    All Menu
                  </button>
                  {orderedCategories.map((cat) => {
                    const selected = activeCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => applyFilter({ category: cat.slug })}
                        className={`inline-flex h-8.5 shrink-0 items-center rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9.5 sm:px-3.5 sm:text-[13px] ${
                          selected
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-surface text-navy hover:border-gold"
                        }`}
                      >
                        {cat.title}
                      </button>
                    );
                  })}
                </>
              ) : (
                <>
                  <Link
                    href={getCategoryHref("all")}
                    className={`inline-flex h-8.5 shrink-0 items-center rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9.5 sm:px-3.5 sm:text-[13px] ${
                      activeCategory === "all"
                        ? "border-navy bg-navy text-ivory"
                        : "border-border bg-surface text-navy hover:border-gold"
                    }`}
                  >
                    All Menu
                  </Link>

                  {orderedCategories.map((cat) => {
                    const selected = activeCategory === cat.slug;
                    return (
                      <Link
                        key={cat.slug}
                        href={getCategoryHref(cat.slug)}
                        className={`inline-flex h-8.5 shrink-0 items-center rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9.5 sm:px-3.5 sm:text-[13px] ${
                          selected
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-surface text-navy hover:border-gold"
                        }`}
                      >
                        {cat.title}
                      </Link>
                    );
                  })}
                </>
              )}
            </div>
          ) : null}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent sm:hidden"
        />
      </div>

      {/* Bottom Sheet (mobile) / Clean Centered Popover (desktop) — never clipped by scroll rail */}
      {openSheet ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenSheet(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              openSheet === "sort" ? "Sort Menu" : "Filter by Collection"
            }
            className="bakinfy-glass-enter w-full max-w-md rounded-t-2xl border border-border bg-surface p-5 pb-7 shadow-lifted sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <p className="text-xs font-bold tracking-[0.14em] text-cocoa uppercase">
                {openSheet === "sort" ? "Sort By" : "Filter by Collection"}
              </p>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpenSheet(null)}
                className="inline-flex size-8 items-center justify-center rounded-full border border-border text-navy hover:border-gold"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            {openSheet === "sort" ? (
              <ul className="mt-3 divide-y divide-border/70">
                {SHOP_SORT_OPTIONS.map((opt) => {
                  const selected = activeSort === opt.id;
                  return (
                    <li key={opt.id}>
                      <button
                        type="button"
                        onClick={() => applyFilter({ sort: opt.id })}
                        className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left text-sm font-medium text-navy hover:text-caramel"
                      >
                        <span className={selected ? "font-bold text-navy" : ""}>
                          {opt.label}
                        </span>
                        {selected ? (
                          <CheckCircleIcon className="size-4.5 shrink-0 text-navy" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="mt-3 divide-y divide-border/70">
                {SHOP_COLLECTION_FILTERS.map((chip) => {
                  const selected = normalizedTag === chip.id;
                  return (
                    <li key={chip.id}>
                      <button
                        type="button"
                        onClick={() => applyFilter({ tag: chip.id })}
                        className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left text-sm font-medium text-navy hover:text-caramel"
                      >
                        <span className={selected ? "font-bold text-navy" : ""}>
                          {chip.label}
                        </span>
                        {selected ? (
                          <CheckCircleIcon className="size-4.5 shrink-0 text-navy" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
