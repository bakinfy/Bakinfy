"use client";

import { useState } from "react";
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

export function HeroCarousel({ slides }: { slides?: readonly HeroSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = activeSlides[activeIndex % activeSlides.length] ?? activeSlides[0];
  if (!slide) return null;

  const mediaUrl = slide.mediaUrl ?? slide.imageSrc ?? "/images/hero-showcase.jpg";
  const mediaAlt = slide.mediaAlt ?? slide.imageAlt ?? slide.headlineStart;
  const isVideo = slide.mediaType === "video";
  const isDynamic = mediaUrl.startsWith("/api/media/") || mediaUrl.startsWith("http");

  return (
    <section
      aria-label="Featured bakery showcase"
      className="relative w-full overflow-hidden bg-navy text-ivory"
    >
      <div className="relative min-h-[500px] w-full sm:min-h-[560px] lg:min-h-[620px]">
        {isVideo ? (
          <video
            src={mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : isDynamic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaUrl}
            alt={mediaAlt}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <Image
            src={mediaUrl}
            alt={mediaAlt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        {slide.showTextOverlay === false ? (
          <>
            <Link
              href={slide.ctaHref || "/shop"}
              aria-label={mediaAlt || "View collection"}
              className="absolute inset-0 z-10"
            />
            {activeSlides.length > 1 ? (
              <div className="relative z-20 mx-auto flex min-h-[500px] w-full max-w-7xl items-end justify-center px-4 pb-6 sm:min-h-[560px] lg:min-h-[620px]">
                <div className="flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-sm" role="tablist" aria-label="Hero slides">
                  {activeSlides.map((item, index) => (
                    <button
                      key={`${item.headlineItalic}-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={index === activeIndex}
                      aria-label={`Slide ${index + 1}`}
                      onClick={() => setActiveIndex(index)}
                      className={`h-2.5 rounded-full transition-all ${
                        index === activeIndex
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
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
            />
            <div className="relative z-10 mx-auto flex min-h-[500px] w-full max-w-7xl flex-col justify-end px-4 pb-12 pt-20 sm:min-h-[560px] sm:px-6 sm:pb-16 lg:min-h-[620px] lg:px-8 lg:pb-20">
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

                  <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
                    {activeSlides.map((item, index) => (
                      <button
                        key={`${item.headlineItalic}-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={index === activeIndex}
                        aria-label={`Slide ${index + 1}: ${item.headlineStart} ${item.headlineItalic}`}
                        onClick={() => setActiveIndex(index)}
                        className={`h-2.5 rounded-full transition-all ${
                          index === activeIndex
                            ? "w-8 bg-gold"
                            : "w-2.5 bg-white/45 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
