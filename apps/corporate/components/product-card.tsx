import Image from "next/image";
import Link from "next/link";
import {
  resolveOrderedGalleryMedia,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { ProductCardMediaCarousel } from "./product-card-media";
import { ProductCardQuickAdd } from "./product-card-quick-add";

/**
 * Bakingo-inspired luxury product card:
 * - Compact 2-column density on phones (`aspect-[4/3]`, tight padding, veg eggless indicator)
 * - Generous editorial breathing room on tablet/desktop (`sm:aspect-square`, `sm:p-4 lg:p-5`)
 * - Swipeable/scrollable image carousel when multiple photos exist + interactive size pills (`250g / 500g / 1kg`)
 */
export function ProductCard({
  product,
  eager = false,
}: {
  product: CatalogueProduct;
  eager?: boolean;
}) {
  const orderedMedia = resolveOrderedGalleryMedia(
    product.media,
    product.imageSrc,
    product.imageAlt,
  );
  const primaryMedia = orderedMedia[0]!;
  const mediaUrl = primaryMedia.url;
  const isVideo =
    primaryMedia.type === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(mediaUrl);
  const isDynamicMedia =
    mediaUrl.startsWith("/api/media/") || mediaUrl.startsWith("http");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-gold sm:rounded-2xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-background sm:aspect-square">
        {orderedMedia.length > 1 ? (
          <ProductCardMediaCarousel
            slug={product.slug}
            title={product.title}
            media={orderedMedia}
            eager={eager}
          />
        ) : (
          <Link
            href={`/products/${product.slug}`}
            tabIndex={-1}
            aria-hidden="true"
            className="block h-full w-full"
          >
            {isVideo ? (
              <video
                src={mediaUrl}
                muted
                loop
                autoPlay
                playsInline
                className="bakinfy-card-media h-full w-full object-cover"
              />
            ) : isDynamicMedia ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mediaUrl}
                alt={primaryMedia.alt || product.imageAlt}
                loading={eager ? "eager" : "lazy"}
                decoding="async"
                className="bakinfy-card-media h-full w-full object-cover"
              />
            ) : (
              <Image
                src={mediaUrl}
                alt={primaryMedia.alt || product.imageAlt}
                fill
                loading={eager ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 46vw, 46vw"
                className="bakinfy-card-media object-cover"
              />
            )}
          </Link>
        )}

        {/* 100% Eggless (Veg) badge + optional Bestseller tag */}
        <span
          title="100% Eggless"
          aria-label="100% Eggless"
          className="pointer-events-none absolute right-2 top-2 z-10 inline-flex size-4 items-center justify-center rounded-[3px] border border-emerald-700 bg-white/95 shadow-xs sm:right-2.5 sm:top-2.5 sm:size-4.5"
        >
          <span className="size-2 rounded-full bg-emerald-600" />
        </span>

        {product.isFeatured ? (
          <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-navy/95 px-2 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-gold uppercase sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
            Bestseller
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4 lg:p-5">
        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.25rem] font-display text-[15px] leading-[1.2] font-medium text-navy group-hover:text-caramel sm:min-h-[3.1rem] sm:text-xl sm:leading-snug">
            {product.title}
          </h3>
        </Link>

        <ProductCardQuickAdd
          slug={product.slug}
          title={product.title}
          imageSrc={mediaUrl}
          variants={product.variants}
        />
      </div>
    </article>
  );
}
