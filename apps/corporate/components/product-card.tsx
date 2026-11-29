import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import type { CatalogueProduct } from "../lib/catalogue-data";
import { ProductCardQuickAdd } from "./product-card-quick-add";

/**
 * Clean luxury product card with 1-tap quick-add:
 * - Image & title link to `/products/[slug]` for weight/flavour/message customisation
 * - Bottom bar shows starting price + pack weight on left and instant `+ Add` / `- qty +` on right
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
  const isVideo = primaryMedia?.type === "video";
  const isDynamicMedia =
    mediaUrl.startsWith("/api/media/") || mediaUrl.startsWith("http");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-gold">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square w-full overflow-hidden bg-background">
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
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 46vw, 92vw"
              className="bakinfy-card-media object-cover"
            />
          )}
          {product.isFeatured ? (
            <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-gold uppercase backdrop-blur-xs">
              Bestseller
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-[3.25rem] font-display text-xl font-medium leading-snug text-navy group-hover:text-caramel">
            {product.title}
          </h3>
        </Link>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3.5">
          <Link href={`/products/${product.slug}`} className="min-w-0">
            <p className="font-display text-xl font-semibold text-navy">
              {defaultVariant
                ? formatInrFromPaise(defaultVariant.amountPaise)
                : ""}
            </p>
            <p className="truncate text-xs text-cocoa">
              {defaultVariant ? `${defaultVariant.label} · 100% Eggless` : "Inc. of all taxes"}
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
