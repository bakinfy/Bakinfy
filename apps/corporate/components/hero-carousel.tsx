"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "./icons";

interface HeroSlide {
  headlineStart: string;
  headlineItalic: string;
  microLine: string;
  ctaLabel: string;
  ctaHref: string;
  mediaType?: "image" | "video";
  mediaUrl?: string;
  mediaAlt?: string;
  imageSrc?: string;
  imageAlt?: string;
  showTextOverlay?: boolean;
}

const DEFAULT_HERO_SLIDES: readonly HeroSlide[] = [
  {
    headlineStart: "Baked Fresh.",
    headlineItalic: "Made With Love.",
    microLine: "100% Eggless · Premium Cakes • Cheesecakes • Pastries",
    ctaLabel: "Explore Menu",
    ctaHref: "/shop",
    mediaType: "image",
    mediaUrl: "/images/hero-showcase.jpg",
    mediaAlt: "Bakinfy 100% eggless chocolate truffle layer cake",
  },
  {
    headlineStart: "Velvety layers,",
    headlineItalic: "baked eggless.",
    microLine: "Whole Cheesecakes & Cheesecake Slices at ₹79 · Order Direct or on Zomato & Swiggy",
    ctaLabel: "Shop Cheesecakes",
    ctaHref: "/categories/cheesecakes",
    mediaType: "image",
    mediaUrl: "/images/cat-tiramisu.jpg",
    mediaAlt: "Bakinfy 100% eggless gourmet cheesecake collection",
  },
  {
    headlineStart: "Fresh pastries,",
    headlineItalic: "crafted daily.",
    microLine: "Classic ₹39–₹49 · Signature ₹59–₹69 · Exotic ₹69–₹79",
    ctaLabel: "Explore Pastries",
    ctaHref: "/categories/pastries",
    mediaType: "image",
    mediaUrl: "/images/cat-pastries.jpg",
    mediaAlt: "Bakinfy 100% eggless fresh pastries plated daily",
  },
];

const AUTO_ADVANCE_MS = 4500;

export function HeroCarousel({ slides }: { slides?: readonly HeroSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = activeSlides.length;
  const safeIndex = activeIndex % slideCount;
  const slide = activeSlides[safeIndex] ?? activeSlides[0];

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused]);

  if (!slide) return null;

  return (
    <section
      aria-label="Featured bakery showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="group relative w-full overflow-hidden bg-navy text-ivory"
    >
      <div className="relative min-h-[550px] w-full sm:min-h-[620px] lg:min-h-[680px]">
        {activeSlides.map((item, idx) => {
          const itemUrl =
            item.mediaUrl ?? item.imageSrc ?? "/images/hero-showcase.jpg";
          const itemAlt =
            item.mediaAlt ?? item.imageAlt ?? item.headlineStart;
          const isVideo = item.mediaType === "video";
          const isDynamic =
            itemUrl.startsWith("/api/media/") || itemUrl.startsWith("http");
          const isCurrent = idx === safeIndex;

          return (
            <div
              key={`${item.headlineItalic}-${itemUrl}-${idx}`}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ${
                isCurrent ? "z-0 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              {isVideo ? (
                <video
                  src={itemUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover object-center"
                />
              ) : isDynamic ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={itemUrl}
                  alt={itemAlt}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <Image
                  src={itemUrl}
                  alt={itemAlt}
                  fill
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              )}
            </div>
          );
        })}

        {slideCount > 1 ? (
          <>
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous hero slide"
              className="absolute left-3 top-1/2 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-lg text-white backdrop-blur-xs transition-opacity hover:bg-black/55 sm:left-5 sm:size-11 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next hero slide"
              className="absolute right-3 top-1/2 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-lg text-white backdrop-blur-xs transition-opacity hover:bg-black/55 sm:right-5 sm:size-11 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              ›
            </button>
          </>
        ) : null}

        {slide.showTextOverlay === false ? (
          <>
            <Link
              href={slide.ctaHref || "/shop"}
              aria-label={slide.mediaAlt || slide.imageAlt || "View collection"}
              className="absolute inset-0 z-10"
            />
            {slideCount > 1 ? (
              <div className="relative z-20 mx-auto flex min-h-[550px] w-full max-w-7xl items-end justify-center px-4 pb-6 sm:min-h-[620px] lg:min-h-[680px]">
                <div
                  className="flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-sm"
                  role="tablist"
                  aria-label="Hero slides"
                >
                  {activeSlides.map((item, index) => (
                    <button
                      key={`${item.headlineItalic}-dot-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={index === safeIndex}
                      aria-label={`Slide ${index + 1}`}
                      onClick={() => setActiveIndex(index)}
                      className={`h-2.5 rounded-full transition-all ${
                        index === safeIndex
                          ? "w-8 bg-gold"
                          : "w-2.5 bg-white/55 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
            />
            <div className="relative z-10 mx-auto flex min-h-[550px] w-full max-w-7xl flex-col justify-end px-4 pb-12 pt-20 sm:min-h-[620px] sm:px-6 sm:pb-16 lg:min-h-[680px] lg:px-8 lg:pb-20">
              <div className="max-w-xl">
                <h1 className="text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-6xl lg:text-7xl">
                  {slide.headlineStart}{" "}
                  <span className="italic text-[#F3D8A0]">{slide.headlineItalic}</span>
                </h1>

                {slide.microLine ? (
                  <p className="mt-4 text-sm font-medium tracking-[0.04em] text-ivory/95 drop-shadow-sm sm:text-base">
                    — {slide.microLine}
                  </p>
                ) : null}

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link
                    href={slide.ctaHref || "/shop"}
                    className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-xs font-semibold tracking-[0.12em] text-navy uppercase"
                  >
                    <span>{slide.ctaLabel || "Explore Menu"}</span>
                    <ArrowRightIcon className="size-4" />
                  </Link>

                  {slideCount > 1 ? (
                    <div
                      className="flex items-center gap-2"
                      role="tablist"
                      aria-label="Hero slides"
                    >
                      {activeSlides.map((item, index) => (
                        <button
                          key={`${item.headlineItalic}-dot-${index}`}
                          type="button"
                          role="tab"
                          aria-selected={index === safeIndex}
                          aria-label={`Slide ${index + 1}: ${item.headlineStart} ${item.headlineItalic}`}
                          onClick={() => setActiveIndex(index)}
                          className={`h-2.5 rounded-full transition-all ${
                            index === safeIndex
                              ? "w-8 bg-gold"
                              : "w-2.5 bg-white/45 hover:bg-white/80"
                          }`}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
