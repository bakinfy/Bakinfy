import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import type { CatalogueProduct } from "../lib/catalogue-data";
import { ProductCardQuickAdd } from "./product-card-quick-add";

/**
 * Bakingo-inspired luxury product card:
 * - Compact 2-column density on phones (`aspect-[4/3]`, tight padding, veg eggless indicator)
 * - Generous editorial breathing room on tablet/desktop (`sm:aspect-square`, `sm:p-4 lg:p-5`)
 * - 1-tap quick-add bottom bar with starting INR price & pack weight
 */
export function ProductCard({
  product,
  eager = false,
}: {
  product: CatalogueProduct;
  eager?: boolean;
}) {
  const defaultVariant = product.variants[0];
  const primaryMedia =
    product.media?.find((m) => m.isPrimary) ?? product.media?.[0] ?? null;
  const mediaUrl = primaryMedia?.url ?? product.imageSrc;
  const isVideo =
    primaryMedia?.type === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(mediaUrl);
  const isDynamicMedia =
    mediaUrl.startsWith("/api/media/") || mediaUrl.startsWith("http");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-gold sm:rounded-2xl">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-background sm:aspect-square">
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
              alt={primaryMedia?.alt || product.imageAlt}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className="bakinfy-card-media h-full w-full object-cover"
            />
          ) : (
            <Image
              src={mediaUrl}
              alt={primaryMedia?.alt || product.imageAlt}
              fill
              loading={eager ? "eager" : "lazy"}
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 46vw, 46vw"
              className="bakinfy-card-media object-cover"
            />
          )}

          {/* 100% Eggless (Veg) badge + optional Bestseller tag */}
          <span
            title="100% Eggless"
            aria-label="100% Eggless"
            className="absolute right-2 top-2 inline-flex size-4 items-center justify-center rounded-[3px] border border-emerald-700 bg-white/95 shadow-xs sm:right-2.5 sm:top-2.5 sm:size-4.5"
          >
            <span className="size-2 rounded-full bg-emerald-600" />
          </span>

          {product.isFeatured ? (
            <span className="absolute left-2 top-2 rounded-full bg-navy/95 px-2 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-gold uppercase sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
              Bestseller
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4 lg:p-5">
        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.25rem] font-display text-[15px] leading-[1.2] font-medium text-navy group-hover:text-caramel sm:min-h-[3.1rem] sm:text-xl sm:leading-snug">
            {product.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-border pt-2 sm:mt-4 sm:gap-3 sm:pt-3.5">
          <Link
            href={`/products/${product.slug}`}
            aria-label={`${product.title} — ${
              defaultVariant
                ? `${product.variants.length > 1 ? "From " : ""}${formatInrFromPaise(defaultVariant.amountPaise)} for ${defaultVariant.label}`
                : "View sizes and pricing"
            }`}
            className="min-w-0"
          >
            <p className="font-display text-base font-semibold leading-tight text-navy sm:text-xl">
              {defaultVariant ? (
                <>
                  {product.variants.length > 1 ? (
                    <span className="mr-1 font-sans text-[10px] font-medium text-cocoa uppercase sm:text-[11px]">
                      From
                    </span>
                  ) : null}
                  {formatInrFromPaise(defaultVariant.amountPaise)}
                </>
              ) : (
                ""
              )}
            </p>
            <p className="truncate text-[10px] text-cocoa sm:text-xs">
              {defaultVariant ? (
                <>
                  <span>{defaultVariant.label}</span>
                  {product.variants.length > 1 ? (
                    <span className="text-caramel">
                      {" "}
                      · {product.variants.length} sizes
                    </span>
                  ) : (
                    <span className="hidden sm:inline"> · 100% Eggless</span>
                  )}
                </>
              ) : (
                "Incl. taxes"
              )}
            </p>
          </Link>

          {defaultVariant ? (
            <ProductCardQuickAdd
              slug={product.slug}
              title={product.title}
              imageSrc={mediaUrl}
              variantId={defaultVariant.id}
              variantLabel={defaultVariant.label}
              packDetail={defaultVariant.packDetail}
              unitPricePaise={defaultVariant.amountPaise}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}
