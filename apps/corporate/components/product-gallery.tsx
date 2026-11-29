"use client";

import { useState } from "react";
import Image from "next/image";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function isDynamicUrl(url: string): boolean {
  return url.startsWith("/api/media/") || url.startsWith("http");
}

export function ProductGallery({
  title,
  images,
  alt,
}: {
  title: string;
  images: readonly string[];
  alt: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeSrc = images[selectedIndex] ?? images[0] ?? "/images/hero-showcase.jpg";

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 ? (
        <div
          className="flex gap-2.5 sm:w-20 sm:flex-col"
          role="group"
          aria-label={`Gallery thumbnails for ${title}`}
        >
          {images.map((src, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={`${title}-thumb-${src}-${index}`}
                type="button"
                aria-label={`Show media ${index + 1} of ${title}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(index)}
                className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl border bg-surface transition-colors sm:w-20 ${
                  isSelected ? "border-navy ring-2 ring-gold" : "border-border hover:border-gold"
                }`}
              >
                {isVideoUrl(src) ? (
                  <video src={src} muted playsInline className="h-full w-full object-cover" />
                ) : isDynamicUrl(src) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={src}
                    alt={`${title} angle ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={src}
                    alt={`${title} angle ${index + 1}`}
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
        {isVideoUrl(activeSrc) ? (
          <video
            src={activeSrc}
            controls
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        ) : isDynamicUrl(activeSrc) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeSrc}
            alt={alt}
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src={activeSrc}
            alt={alt}
            fill
            priority
            sizes="(min-width: 1024px) 520px, 94vw"
            className="object-cover"
          />
        )}
        <span
          aria-label="100% Eggless"
          className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md border border-emerald-700/30 bg-surface/95 px-2.5 py-1 text-xs font-semibold text-emerald-800"
        >
          <span className="inline-flex size-3 items-center justify-center rounded-[2px] border border-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-700" />
          </span>
          <span>Eggless</span>
        </span>
      </div>
    </div>
  );
}
