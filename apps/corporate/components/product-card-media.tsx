"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const activeIndexRef = useRef(0);
  const programmaticTargetRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [galleryEngaged, setGalleryEngaged] = useState(false);

  const commitIndex = useCallback((nextIdx: number) => {
    if (activeIndexRef.current === nextIdx) return;
    activeIndexRef.current = nextIdx;
    setActiveIndex(nextIdx);
  }, []);

  const syncFromTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const rawIdx = Math.round(track.scrollLeft / track.clientWidth);
    const clamped = Math.max(0, Math.min(media.length - 1, rawIdx));
    if (programmaticTargetRef.current !== null) {
      const targetLeft = programmaticTargetRef.current * track.clientWidth;
      if (Math.abs(track.scrollLeft - targetLeft) <= 2) {
        programmaticTargetRef.current = null;
        if (programmaticTimerRef.current !== null) {
          window.clearTimeout(programmaticTimerRef.current);
          programmaticTimerRef.current = null;
        }
        commitIndex(clamped);
      }
      return;
    }
    commitIndex(clamped);
  }, [commitIndex, media.length]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  const handleScroll = () => {
    if (!galleryEngaged) setGalleryEngaged(true);
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      syncFromTrack();
    });
  };

  const scrollTo = (index: number) => {
    setGalleryEngaged(true);
    const clamped = Math.max(0, Math.min(media.length - 1, index));
    commitIndex(clamped);
    const track = trackRef.current;
    if (track && track.clientWidth > 0) {
      programmaticTargetRef.current = clamped;
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = window.setTimeout(() => {
        programmaticTargetRef.current = null;
        programmaticTimerRef.current = null;
        syncFromTrack();
      }, 650);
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

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-navy/80 px-1.5 py-1 sm:bottom-2 sm:px-2"
      >
        {media.map((item, idx) => (
          <span
            key={`${slug}-card-dot-${item.id}-${idx}`}
            className={`h-1 rounded-full transition-all sm:h-1.5 ${
              idx === activeIndex ? "w-3 bg-gold" : "w-1 bg-white/70 sm:w-1.5"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
