import Image from "next/image";
import {
  resolveOrderedGalleryMedia,
  type CatalogueProduct,
} from "../lib/catalogue-data";
import { ProductCardMediaCarousel } from "./product-card-media";
import { ProductCardQuickAdd } from "./product-card-quick-add";
import { ProductPrefetchLink } from "./product-prefetch-link";

/**
 * Bakingo-inspired luxury product card:
 * - True 4:5 portrait photo framing across mobile 2-column & desktop grids (matches uploaded 4:5 cake photos without top/bottom cropping)
 * - Soft editorial card elevation, swipeable image carousel, veg eggless indicator, and interactive size pills (`250g / 500g / 1kg`)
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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/80 bg-surface shadow-[0_2px_10px_rgba(24,45,113,0.04)] transition-all duration-200 hover:border-gold hover:shadow-[0_10px_28px_rgba(24,45,113,0.10)] sm:rounded-2xl">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-background">
        {orderedMedia.length > 1 ? (
          <ProductCardMediaCarousel
            slug={product.slug}
            title={product.title}
            media={orderedMedia}
            eager={eager}
          />
        ) : (
          <ProductPrefetchLink
            href={`/products/${product.slug}`}
            eager={eager}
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
                sizes="(min-width: 1280px) 290px, (min-width: 1024px) 31vw, 46vw"
                className="bakinfy-card-media object-cover"
              />
            )}
          </ProductPrefetchLink>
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
          <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-navy/90 px-2 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-gold uppercase shadow-xs backdrop-blur-xs sm:left-3 sm:top-3 sm:px-2.5 sm:py-0.5 sm:text-[10px]">
            Bestseller
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <ProductPrefetchLink
          href={`/products/${product.slug}`}
          eager={eager}
          className="block"
        >
          <h3 className="line-clamp-2 min-h-[2.25rem] font-sans text-[13px] leading-[1.3] font-semibold tracking-[-0.015em] text-navy transition-colors group-hover:text-caramel sm:min-h-[2.75rem] sm:text-[17px] sm:leading-[1.3]">
            {product.title}
          </h3>
        </ProductPrefetchLink>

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
