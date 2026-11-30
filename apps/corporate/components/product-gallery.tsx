"use client";

import { useState } from "react";
import Image from "next/image";
import type { CatalogueMediaItem } from "../lib/catalogue-data";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function isDynamicUrl(url: string): boolean {
  return url.startsWith("/api/media/") || url.startsWith("http");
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
  const activeItem =
    items[selectedIndex] ??
    items[0] ?? {
      id: "fallback",
      type: "image" as const,
      url: "/images/hero-showcase.jpg",
      alt,
    };
  const activeIsVideo =
    activeItem.type === "video" || isVideoUrl(activeItem.url);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {items.length > 1 ? (
        <div
          className="flex gap-2.5 overflow-x-auto pb-1 sm:w-20 sm:flex-col sm:overflow-visible sm:pb-0"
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
                onClick={() => setSelectedIndex(index)}
                className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl border bg-surface transition-colors sm:w-20 ${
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

      <div className="relative aspect-square w-full flex-1 overflow-hidden rounded-2xl border border-border bg-surface">
        {activeIsVideo ? (
          <video
            key={activeItem.url}
            src={activeItem.url}
            controls
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        ) : isDynamicUrl(activeItem.url) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeItem.url}
            alt={activeItem.alt || alt}
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src={activeItem.url}
            alt={activeItem.alt || alt}
            fill
            priority
            sizes="(min-width: 1024px) 520px, 94vw"
            className="object-cover"
          />
        )}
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
      </div>
    </div>
  );
}
