"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { isUnoptimizedMediaUrl } from "../lib/catalogue-data";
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
    mediaUrl: "/images/hero-slide-cakes.jpg",
    mediaAlt: "Bakinfy 100% eggless Belgian chocolate ganache truffle cake with gold leaf",
  },
  {
    headlineStart: "Velvety layers,",
    headlineItalic: "baked eggless.",
    microLine: "Slices ₹79 · Whole cakes from ₹249 · Handcrafted Daily",
    ctaLabel: "Shop Cheesecakes",
    ctaHref: "/categories/cheesecakes",
    mediaType: "image",
    mediaUrl: "/images/hero-slide-cheesecakes.jpg",
    mediaAlt: "Bakinfy 100% eggless Lotus Biscoff cheesecake and fresh berry cheesecake slice",
  },
  {
    headlineStart: "Fresh pastries,",
    headlineItalic: "crafted daily.",
    microLine: "Classic ₹39–₹49 · Signature ₹59 · Exotic ₹69",
    ctaLabel: "Explore Pastries",
    ctaHref: "/categories/pastries",
    mediaType: "image",
    mediaUrl: "/images/hero-slide-pastries.jpg",
    mediaAlt: "Bakinfy 100% eggless Belgian chocolate, red velvet, and rasmalai fresh pastries",
  },
];

const AUTO_ADVANCE_MS = 4500;

export function HeroCarousel({
  slides,
  openingAnswer,
}: {
  slides?: readonly HeroSlide[];
  openingAnswer?: string;
}) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = activeSlides.length;
  const safeIndex = activeIndex % slideCount;

  const scrollToSlide = useCallback(
    (index: number) => {
      const target = ((index % slideCount) + slideCount) % slideCount;
      activeIndexRef.current = target;
      setActiveIndex(target);
      const track = trackRef.current;
      if (track && track.clientWidth > 0) {
        track.scrollTo({
          left: target * track.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [slideCount],
  );

  const rafRef = useRef<number | null>(null);
  const handleTrackScroll = () => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || track.clientWidth <= 0) return;
      const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
      if (
        nextIdx !== activeIndexRef.current &&
        nextIdx >= 0 &&
        nextIdx < slideCount
      ) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    });
  };

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      scrollToSlide((activeIndexRef.current + 1) % slideCount);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused, scrollToSlide]);

  if (slideCount === 0) return null;

  return (
    <section
      aria-label="Featured bakery showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onTouchCancel={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="group relative w-full overflow-hidden bg-navy text-ivory"
    >
      {/* Finger-swipeable horizontal scroll-snap track */}
      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        style={{ touchAction: "pan-x pan-y" }}
        className="bakinfy-no-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none"
      >
        {activeSlides.map((slide, idx) => {
          const itemUrl =
            slide.mediaUrl ?? slide.imageSrc ?? "/images/hero-slide-cakes.jpg";
          const itemAlt =
            slide.mediaAlt ?? slide.imageAlt ?? slide.headlineStart;
          const isVideo = slide.mediaType === "video";
          const isDynamic = isUnoptimizedMediaUrl(itemUrl);

          return (
            <div
              key={`${slide.headlineItalic}-${itemUrl}-${idx}`}
              className="relative min-h-[500px] w-full shrink-0 snap-center snap-always sm:min-h-[580px] lg:min-h-[650px]"
            >
              {isVideo ? (
                <video
                  src={itemUrl}
                  poster="/images/hero-slide-cakes.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : isDynamic ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={itemUrl}
                  alt={itemAlt}
                  draggable={false}
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[72%_center] sm:object-center"
                />
              ) : (
                <Image
                  src={itemUrl}
                  alt={itemAlt}
                  fill
                  draggable={false}
                  preload={idx === 0}
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  sizes="100vw"
                  className="pointer-events-none select-none object-cover object-[72%_center] sm:object-center"
                />
              )}

              {slide.showTextOverlay === false ? (
                <Link
                  href={slide.ctaHref || "/shop"}
                  aria-label={itemAlt || "View collection"}
                  draggable={false}
                  className="absolute inset-0 z-10"
                />
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/55 to-black/15"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3/4 bg-gradient-to-r from-black/55 via-black/20 to-transparent"
                  />
                  <div className="relative z-10 mx-auto flex min-h-[500px] w-full max-w-7xl flex-col justify-end px-4 pb-12 pt-16 sm:min-h-[580px] sm:px-8 sm:pb-14 lg:min-h-[650px] lg:px-20 lg:pb-16">
                    <div className="max-w-xl">
                      {idx === 0 ? (
                        <h1 className="bakinfy-hero-shadow text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-white sm:text-6xl lg:text-7xl">
                          {slide.headlineStart}{" "}
                          <span className="italic text-gold-bright">{slide.headlineItalic}</span>
                        </h1>
                      ) : (
                        <p className="bakinfy-hero-shadow text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-white sm:text-6xl lg:text-7xl">
                          {slide.headlineStart}{" "}
                          <span className="italic text-gold-bright">{slide.headlineItalic}</span>
                        </p>
                      )}

                      {idx === 0 && openingAnswer ? (
                        <p className="mt-4 max-w-lg text-[13px] font-medium leading-5 text-ivory/95 drop-shadow-sm sm:text-base sm:leading-6">
                          {openingAnswer}
                        </p>
                      ) : slide.microLine ? (
                        <p className="mt-4 text-sm font-medium text-ivory/95 drop-shadow-sm sm:text-base">
                          {slide.microLine}
                        </p>
                      ) : null}

                      <div className="mt-7 flex flex-wrap items-center gap-5">
                        <Link
                          href={slide.ctaHref || "/shop"}
                          className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-navy"
                        >
                          <span>{slide.ctaLabel || "Explore Menu"}</span>
                          <ArrowRightIcon className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop prev/next hover arrows */}
      {slideCount > 1 ? (
        <>
          <button
            type="button"
            onClick={() => scrollToSlide(safeIndex - 1)}
            aria-label="Previous slide"
            className="hidden lg:inline-flex lg:opacity-75 lg:hover:opacity-100 transition-opacity duration-150 absolute left-3 top-1/2 z-20 size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(safeIndex + 1)}
            aria-label="Next slide"
            className="hidden lg:inline-flex lg:opacity-75 lg:hover:opacity-100 transition-opacity duration-150 absolute right-3 top-1/2 z-20 size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden="true">
              <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Bottom centered slide indicator dots */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center sm:bottom-5">
            <div
              className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-black/45 px-2 py-0.5"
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
                  onClick={() => scrollToSlide(index)}
                  className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-gold"
                >
                  <span
                    className={`block h-2 rounded-full transition-colors transition-opacity sm:h-2.5 ${
                      index === safeIndex
                        ? "w-7 bg-gold sm:w-8"
                        : "w-2 bg-white/55 hover:bg-white sm:w-2.5"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
