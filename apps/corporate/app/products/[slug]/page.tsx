import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "../../../components/json-ld";
import { ProductCard } from "../../../components/product-card";
import { ProductDetailClient } from "../../../components/product-detail-client";
import { ProductGallery } from "../../../components/product-gallery";
import { RecentlyViewedStrip } from "../../../components/recently-viewed-strip";
import {
  resolveOrderedGalleryMedia,
  SAMPLE_CATALOGUE_PRODUCTS,
} from "../../../lib/catalogue-data";
import { fetchLiveCatalogue } from "../../../lib/live-catalogue";
import ProductDetailLoading from "./loading";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
} from "../../../lib/seo-schema";

export async function generateStaticParams() {
  const { products } = await fetchLiveCatalogue();
  const slugs = new Set([
    ...SAMPLE_CATALOGUE_PRODUCTS.map((p) => p.slug),
    ...products.map((p) => p.slug),
  ]);
  return Array.from(slugs, (slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await fetchLiveCatalogue();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Bakery Creation" };
  }

  return {
    title: `${product.title} — 100% Eggless`,
    description: `${product.shortDescription} Order 100% eggless ${product.title} from BAKINFY in multiple sizes with fresh daily delivery.`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
  };
}

async function LiveProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products } = await fetchLiveCatalogue();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const galleryMedia = resolveOrderedGalleryMedia(
    product.media,
    product.imageSrc,
    product.imageAlt,
  );
  const related = products
    .filter(
      (item) =>
        item.categorySlug === product.categorySlug && item.slug !== product.slug,
    )
    .slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pt-6 lg:px-8 lg:py-10">
      <JsonLd
        data={[
          buildProductJsonLd(product),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            {
              name: product.categoryTitle,
              path: `/categories/${product.categorySlug}`,
            },
            { name: product.title, path: `/products/${product.slug}` },
          ]),
        ]}
      />
      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/categories/${product.categorySlug}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-navy hover:border-gold"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-3.5" aria-hidden="true">
            <path d="M19 12H5m6 6-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{product.categoryTitle}</span>
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <ProductGallery
            title={product.title}
            media={galleryMedia}
            alt={product.imageAlt}
            badgeLabel={null}
          />
        </div>

        <div className="flex flex-col gap-3 sm:gap-5 lg:col-span-6">
          <ProductDetailClient product={product} />

          <div className="divide-y divide-border rounded-2xl border border-border bg-surface px-5">
            <details className="py-4" open>
              <summary className="cursor-pointer list-none font-display text-xl font-medium text-navy">
                Tasting Notes &amp; Craft
              </summary>
              <p className="mt-2.5 text-sm leading-6 text-cocoa">{product.craftStory}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {product.flavourNotes.map((note) => (
                  <li
                    key={note}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-navy"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </details>

            <details className="py-4">
              <summary className="cursor-pointer list-none font-display text-xl font-medium text-navy">
                Storage &amp; Care
              </summary>
              <p className="mt-2.5 text-sm leading-6 text-cocoa">{product.storageNote}</p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-products-heading"
          className="mt-16 border-t border-border pt-12"
        >
          <div className="flex items-end justify-between gap-4">
            <h2
              id="related-products-heading"
              className="font-display text-3xl font-medium tracking-[-0.02em] text-navy"
            >
              You May Also Like
            </h2>
            <Link
              href={`/categories/${product.categorySlug}`}
              className="text-sm font-semibold text-navy underline"
            >
              View collection
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {related.map((item) => (
              <li key={item.slug}>
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <RecentlyViewedStrip currentSlug={product.slug} catalogProducts={products} />
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailLoading />}>
      <LiveProductDetailContent params={params} />
    </Suspense>
  );
}
