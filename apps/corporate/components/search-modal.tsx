"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { SearchIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

export interface SearchableCatalogueItem {
  slug: string;
  title: string;
  categoryTitle: string;
  shortDescription: string;
  flavourNotes: readonly string[];
  imageSrc: string;
  imageAlt: string;
  startingPricePaise: number;
  variantId: string;
  variantLabel: string;
  packDetail: string;
  isFeatured?: boolean;
}

const SEARCH_PLACEHOLDERS = [
  'Search "Belgian Chocolate Cake"…',
  'Search "Cheesecake Slice ₹79"…',
  'Search "Lotus Biscoff Pastry"…',
  'Search "Red Velvet Cake"…',
  'Search "Fresh Fruit Cake"…',
] as const;

const POPULAR_SEARCH_TAGS = [
  "Red Velvet",
  "Chocolate Truffle",
  "Belgian Chocolate",
  "Lotus Biscoff",
  "Cheesecake",
  "Pastry",
] as const;

export function SearchModal({
  products,
}: {
  products: readonly SearchableCatalogueItem[];
}) {
  const {
    isSearchOpen,
    setSearchOpen,
    bagItems,
    addToBag,
    updateBagQuantity,
  } = useStorefront();
  const [query, setQuery] = useState("");
  const [hintIdx, setHintIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isSearchOpen || query.trim().length > 0) return;
    const id = window.setInterval(() => {
      setHintIdx((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [isSearchOpen, query]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSearchOpen, setSearchOpen]);

  const trimmed = query.trim();
  const matches = useMemo(() => {
    if (!trimmed) {
      const featured = products.filter((p) => p.isFeatured);
      return (featured.length > 0 ? featured : products).slice(0, 6);
    }
    const q = trimmed.toLowerCase();
    return products
      .filter((item) =>
        [
          item.title,
          item.categoryTitle,
          item.shortDescription,
          ...item.flavourNotes,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [products, trimmed]);

  if (!isSearchOpen) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSearchOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search BAKINFY menu"
      className="fixed inset-0 z-50 flex flex-col bg-navy/45 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setSearchOpen(false);
        }
      }}
    >
      <div className="border-b border-border bg-surface shadow-2xl">
        <div className="mx-auto w-full max-w-5xl px-4 pb-5 pt-4 sm:px-6">
          <form onSubmit={handleSubmit} role="search" className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-cocoa" />
              <label htmlFor="instant-bakinfy-search" className="sr-only">
                Search cakes, cheesecakes, and pastries
              </label>
              <input
                ref={inputRef}
                id="instant-bakinfy-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={SEARCH_PLACEHOLDERS[hintIdx]}
                className="block min-h-12 w-full rounded-xl border border-navy/25 bg-background pl-11 pr-10 text-base text-navy placeholder:text-cocoa/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-1.5 py-0.5 text-xs font-semibold text-cocoa hover:text-navy"
                >
                  ✕
                </button>
              ) : null}
            </div>

            <button
              type="submit"
              className="bakinfy-pressable hidden min-h-12 shrink-0 items-center rounded-xl bg-primary px-5 text-xs font-semibold tracking-[0.08em] text-primary-foreground uppercase sm:inline-flex"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="inline-flex min-h-12 shrink-0 items-center rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-navy hover:border-gold"
            >
              Close
            </button>
          </form>

          {/* Quick Popular Search Pills */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold tracking-[0.08em] text-cocoa uppercase">
              Popular:
            </span>
            {POPULAR_SEARCH_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setQuery(tag);
                  inputRef.current?.focus();
                }}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-navy transition-colors hover:border-gold hover:bg-navy hover:text-ivory"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Instant Matching Results */}
          <div className="mt-4 max-h-[58dvh] overflow-y-auto">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-cocoa uppercase">
                {trimmed ? `Results for "${trimmed}"` : "Popular Bestsellers"}
              </p>
              {trimmed ? (
                <Link
                  href={`/search?q=${encodeURIComponent(trimmed)}`}
                  onClick={() => setSearchOpen(false)}
                  className="text-xs font-semibold text-navy underline hover:text-caramel"
                >
                  View all results →
                </Link>
              ) : null}
            </div>

            {matches.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((item) => {
                  const isDynamic =
                    item.imageSrc.startsWith("/api/media/") ||
                    item.imageSrc.startsWith("http");
                  const matchingBagItem = item.variantId
                    ? bagItems.find(
                        (b) =>
                          b.slug === item.slug &&
                          b.variantId === item.variantId &&
                          !b.cakeMessage,
                      )
                    : undefined;
                  const qty = matchingBagItem?.quantity ?? 0;

                  return (
                    <div
                      key={item.slug}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-background p-2.5 transition-colors hover:border-gold"
                    >
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                          {isDynamic ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageSrc}
                              alt={item.imageAlt}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Image
                              src={item.imageSrc}
                              alt={item.imageAlt}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-navy sm:text-sm">
                            {item.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-cocoa">
                            {item.categoryTitle}
                          </p>
                          {item.startingPricePaise > 0 ? (
                            <p className="mt-0.5 font-sans text-sm font-bold tracking-[-0.015em] text-navy tabular-nums">
                              {formatInrFromPaise(item.startingPricePaise)}{" "}
                              <span className="text-[10px] font-medium tracking-normal text-cocoa">
                                · {item.variantLabel}
                              </span>
                            </p>
                          ) : null}
                        </div>
                      </Link>

                      {item.startingPricePaise > 0 && item.variantId ? (
                        qty > 0 && matchingBagItem ? (
                          <div className="inline-flex h-8 shrink-0 items-center rounded-full border border-navy bg-navy text-xs font-semibold text-ivory shadow-xs">
                            <button
                              type="button"
                              aria-label={`Decrease quantity for ${item.title}`}
                              onClick={() => updateBagQuantity(matchingBagItem.key, -1)}
                              className="inline-flex size-8 items-center justify-center rounded-l-full hover:bg-white/10"
                            >
                              −
                            </button>
                            <span className="min-w-4 text-center font-mono text-[11px]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${item.title}`}
                              onClick={() => updateBagQuantity(matchingBagItem.key, 1)}
                              className="inline-flex size-8 items-center justify-center rounded-r-full hover:bg-white/10"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              addToBag(
                                {
                                  slug: item.slug,
                                  title: item.title,
                                  imageSrc: item.imageSrc,
                                  variantId: item.variantId,
                                  variantLabel: item.variantLabel,
                                  packDetail: item.packDetail,
                                  unitPricePaise: item.startingPricePaise,
                                },
                                1,
                                false,
                              )
                            }
                            aria-label={`Add ${item.title} (${item.variantLabel}) to cart`}
                            className="bakinfy-pressable inline-flex min-h-8 shrink-0 items-center rounded-full border border-navy bg-surface px-3 text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-ivory"
                          >
                            + Add
                          </button>
                        )
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-background p-6 text-center text-sm text-cocoa">
                No exact menu match for &ldquo;{trimmed}&rdquo;.{" "}
                <Link
                  href="/custom-cakes"
                  onClick={() => setSearchOpen(false)}
                  className="font-semibold text-navy underline"
                >
                  Request a Custom Cake Quote →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
