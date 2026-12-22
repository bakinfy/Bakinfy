"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import {
  isUnoptimizedMediaUrl,
  type CatalogueMediaItem,
} from "../lib/catalogue-data";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function isDynamicUrl(url: string): boolean {
  return isUnoptimizedMediaUrl(url);
}

function GallerySlideContent({
  item,
  index,
  title,
  alt,
  priority,
}: {
  item: CatalogueMediaItem;
  index: number;
  title: string;
  alt: string;
  priority: boolean;
}) {
  const isVideo = item.type === "video" || isVideoUrl(item.url);

  if (isVideo) {
    return (
      <video
        src={item.url}
        controls
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
    );
  }

  if (isDynamicUrl(item.url)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.url}
        alt={item.alt || `${title} — view ${index + 1}` || alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className="h-full w-full select-none object-cover"
      />
    );
  }

  return (
    <Image
      src={item.url}
      alt={item.alt || `${title} — view ${index + 1}` || alt}
      fill
      priority={priority}
      draggable={false}
      sizes="(min-width: 1024px) 520px, 94vw"
      className="select-none object-cover"
    />
  );
}

export function ProductGallery({
  title,
  media,
  images,
  alt,
  badgeLabel = "Eggless",
}: {
  title: string;
  media?: readonly CatalogueMediaItem[];
  images?: readonly string[];
  alt: string;
  badgeLabel?: string | null;
}) {
  const items: CatalogueMediaItem[] =
    media && media.length > 0
      ? [...media]
      : (images ?? ["/images/hero-showcase.jpg"]).map((url, index) => ({
          id: `${title}-item-${index}`,
          type: isVideoUrl(url) ? "video" : "image",
          url,
          alt,
          isPrimary: index === 0,
        }));

  const [selectedIndex, setSelectedIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, nextIndex));
      setSelectedIndex(clamped);
      const track = trackRef.current;
      if (track && track.clientWidth > 0) {
        track.scrollTo({
          left: clamped * track.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [items.length],
  );

  const rafRef = useRef<number | null>(null);
  const handleTrackScroll = () => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || track.clientWidth <= 0) return;
      const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
      if (nextIdx !== selectedIndex && nextIdx >= 0 && nextIdx < items.length) {
        setSelectedIndex(nextIdx);
      }
    });
  };

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {items.length > 1 ? (
        <div
          className="bakinfy-no-scrollbar flex min-w-0 gap-2.5 overflow-x-auto pb-1 pr-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-visible sm:pb-0 sm:pr-0"
          role="group"
          aria-label={`Gallery thumbnails for ${title}`}
        >
          {items.map((item, index) => {
            const isSelected = index === selectedIndex;
            const thumbIsVideo = item.type === "video" || isVideoUrl(item.url);
            return (
              <button
                key={`${title}-thumb-${item.id}-${index}`}
                type="button"
                aria-label={`Show ${thumbIsVideo ? "video" : "photo"} ${index + 1} of ${title}`}
                aria-pressed={isSelected}
                onClick={() => scrollToIndex(index)}
                className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl border bg-surface transition-colors sm:w-20 ${
                  isSelected
                    ? "border-navy ring-2 ring-gold"
                    : "border-border hover:border-gold"
                }`}
              >
                {thumbIsVideo ? (
                  <>
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center bg-navy/35 text-[10px] font-bold text-white"
                    >
                      ▶
                    </span>
                  </>
                ) : isDynamicUrl(item.url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.alt || `${title} angle ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={item.alt || `${title} angle ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="group relative aspect-[4/5] w-full flex-1 overflow-hidden rounded-2xl border border-border bg-surface">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${title} image gallery`}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              scrollToIndex(selectedIndex + 1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              scrollToIndex(selectedIndex - 1);
            }
          }}
          style={{ touchAction: "pan-x pan-y" }}
          className="bakinfy-no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none"
        >
          {items.map((item, index) => (
            <div
              key={`${title}-slide-${item.id}-${index}`}
              className="relative h-full w-full shrink-0 snap-center snap-always"
            >
              <GallerySlideContent
                item={item}
                index={index}
                title={title}
                alt={alt}
                priority={index === 0}
              />
            </div>
          ))}
        </div>

        {badgeLabel ? (
          <span
            aria-label={`100% ${badgeLabel}`}
            className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md border border-emerald-700/30 bg-surface/95 px-2.5 py-1 text-xs font-semibold text-emerald-800"
          >
            <span className="inline-flex size-3 items-center justify-center rounded-[2px] border border-emerald-700">
              <span className="size-1.5 rounded-full bg-emerald-700" />
            </span>
            <span>{badgeLabel}</span>
          </span>
        ) : null}

        {items.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() =>
                scrollToIndex(
                  selectedIndex > 0 ? selectedIndex - 1 : items.length - 1,
                )
              }
              aria-label={`Previous image of ${title}`}
              className="hidden lg:inline-flex lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 absolute left-3 top-1/2 size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-navy shadow-soft transition-opacity hover:border-gold"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() =>
                scrollToIndex(
                  selectedIndex < items.length - 1 ? selectedIndex + 1 : 0,
                )
              }
              aria-label={`Next image of ${title}`}
              className="hidden lg:inline-flex lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 absolute right-3 top-1/2 size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-navy shadow-soft transition-opacity hover:border-gold"
            >
              ›
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
