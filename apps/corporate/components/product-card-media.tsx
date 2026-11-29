"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export function ProductCardMedia({
  slug,
  title,
  images,
  alt,
  eager = false,
}: {
  slug: string;
  title: string;
  images: readonly string[];
  alt: string;
  eager?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentSrc = images[activeIndex] ?? images[0] ?? "/images/hero-showcase.jpg";

  return (
    <div className="relative aspect-square w-full overflow-hidden bg-background">
      <Link href={`/products/${slug}`} className="block size-full">
        <Image
          src={currentSrc}
          alt={alt}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 46vw, 92vw"
          className="bakinfy-card-media object-cover"
        />
      </Link>

      {images.length > 1 ? (
        <div
          className="bakinfy-glass-dark absolute bottom-2.5 right-2.5 z-10 flex items-center rounded-full border border-white/25 px-1.5"
          role="group"
          aria-label={`Photos for ${title}`}
        >
          {images.map((src, index) => (
            <button
              key={`${slug}-dot-${src}`}
              type="button"
              aria-label={`View photo ${index + 1} of ${title}`}
              aria-pressed={index === activeIndex}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setActiveIndex(index);
              }}
              className="inline-flex size-7 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  index === activeIndex ? "w-4 bg-gold" : "w-2 bg-white/70"
                }`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
