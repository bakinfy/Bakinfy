"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import {
  filterCatalogueProducts,
  getDefaultVariant,
} from "../lib/catalogue-data";
import { SearchIcon } from "./icons";

export function HeaderSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const trimmed = query.trim();
  const matches = trimmed ? filterCatalogueProducts({ query: trimmed }).slice(0, 6) : [];

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setIsOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <div ref={containerRef} className="relative w-full flex-1 lg:max-w-md">
      <form onSubmit={handleSubmit} role="search">
        <label htmlFor="header-live-search" className="sr-only">
          Search cakes, cheesecakes, and pastries
        </label>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-cocoa" />
          <input
            id="header-live-search"
            type="search"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsOpen(true);
            }}
            placeholder="Search cakes, cheesecakes, pastries…"
            className="block h-10 w-full rounded-lg border border-ivory/25 bg-surface pl-10 pr-4 text-sm text-navy placeholder:text-cocoa/70"
          />
        </div>
      </form>

      {isOpen && trimmed.length > 0 ? (
        <div className="bakinfy-glass-floating bakinfy-glass-enter absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/60 p-4">
          {matches.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {matches.map((item) => {
                  const defaultVariant = getDefaultVariant(item.variants);
                  return (
                    <Link
                      key={item.slug}
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-border bg-background p-2 transition-colors hover:border-gold"
                    >
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                        <Image
                          src={item.imageSrc}
                          alt={item.imageAlt}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-navy">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-cocoa">
                          {item.categoryTitle} ·{" "}
                          {defaultVariant
                            ? formatInrFromPaise(defaultVariant.amountPaise)
                            : ""}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-3 border-t border-border pt-2.5 text-center">
                <Link
                  href={`/search?q=${encodeURIComponent(trimmed)}`}
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-semibold text-navy underline"
                >
                  See all matching results
                </Link>
              </div>
            </>
          ) : (
            <p className="py-3 text-center text-xs text-cocoa">
              No matching items for &ldquo;{trimmed}&rdquo;.{" "}
              <Link
                href="/custom-cakes"
                onClick={() => setIsOpen(false)}
                className="font-semibold text-navy underline"
              >
                Request a custom cake
              </Link>
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
