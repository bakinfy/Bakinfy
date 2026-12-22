"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  isUnoptimizedMediaUrl,
  type CatalogueMediaItem,
} from "../lib/catalogue-data";
import { ProductPrefetchLink } from "./product-prefetch-link";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function isDynamicUrl(url: string): boolean {
  return isUnoptimizedMediaUrl(url);
}

export function ProductCardMediaCarousel({
  slug,
  title,
  media,
  eager = false,
}: {
  slug: string;
  title: string;
  media: readonly CatalogueMediaItem[];
  eager?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [galleryEngaged, setGalleryEngaged] = useState(false);

  const rafRef = useRef<number | null>(null);
  const handleScroll = () => {
    if (!galleryEngaged) setGalleryEngaged(true);
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || track.clientWidth <= 0) return;
      const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
      if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < media.length) {
        setActiveIndex(nextIdx);
      }
    });
  };

  const scrollTo = (index: number) => {
    setGalleryEngaged(true);
    const clamped = Math.max(0, Math.min(media.length - 1, index));
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (track && track.clientWidth > 0) {
      track.scrollTo({
        left: clamped * track.clientWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <div
      className="relative h-full w-full"
      onMouseEnter={() => {
        if (!galleryEngaged) setGalleryEngaged(true);
      }}
      onTouchStart={() => {
        if (!galleryEngaged) setGalleryEngaged(true);
      }}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        style={{ touchAction: "pan-x pan-y" }}
        className="bakinfy-no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none"
      >
        {media.map((item, idx) => {
          const isVideo = item.type === "video" || isVideoUrl(item.url);
          const dynamic = isDynamicUrl(item.url);
          const shouldRenderMedia = idx === 0 || galleryEngaged;

          if (!shouldRenderMedia) {
            return (
              <div
                key={`${slug}-card-media-${item.id}-${idx}`}
                aria-hidden="true"
                className="relative block h-full w-full shrink-0 snap-center snap-always bg-surface"
              />
            );
          }

          return (
            <ProductPrefetchLink
              key={`${slug}-card-media-${item.id}-${idx}`}
              href={`/products/${slug}`}
              eager={eager && idx === 0}
              tabIndex={-1}
              aria-hidden="true"
              className="relative block h-full w-full shrink-0 snap-center snap-always"
            >
              {isVideo ? (
                <video
                  src={item.url}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="bakinfy-card-media h-full w-full object-cover"
                />
              ) : dynamic ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.url}
                  alt={item.alt || title}
                  loading={eager && idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className="bakinfy-card-media h-full w-full select-none object-cover"
                />
              ) : (
                <Image
                  src={item.url}
                  alt={item.alt || title}
                  fill
                  loading={eager && idx === 0 ? "eager" : "lazy"}
                  draggable={false}
                  sizes="(min-width: 1280px) 290px, (min-width: 1024px) 31vw, 46vw"
                  className="bakinfy-card-media select-none object-cover"
                />
              )}
            </ProductPrefetchLink>
          );
        })}
      </div>

      {/* Swipe / scroll dots + desktop arrow controls */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          scrollTo(activeIndex > 0 ? activeIndex - 1 : media.length - 1);
        }}
        aria-label={`Previous photo of ${title}`}
        className="hidden lg:inline-flex lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-150 absolute left-2 top-1/2 z-10 size-7 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-sm font-bold text-navy shadow-soft hover:bg-surface"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          scrollTo(activeIndex < media.length - 1 ? activeIndex + 1 : 0);
        }}
        aria-label={`Next photo of ${title}`}
        className="hidden lg:inline-flex lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-150 absolute right-2 top-1/2 z-10 size-7 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-sm font-bold text-navy shadow-soft hover:bg-surface"
      >
        ›
      </button>

      <div className="pointer-events-auto absolute bottom-1.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-navy/80 px-1.5 py-0.5 sm:bottom-2 sm:px-2 sm:py-1">
        {media.map((item, idx) => (
          <button
            key={`${slug}-card-dot-${item.id}-${idx}`}
            type="button"
            aria-label={`View photo ${idx + 1} of ${media.length} for ${title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              scrollTo(idx);
            }}
            className={`h-1 rounded-full transition-all sm:h-1.5 ${
              idx === activeIndex ? "w-3 bg-gold" : "w-1 bg-white/70 sm:w-1.5"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
