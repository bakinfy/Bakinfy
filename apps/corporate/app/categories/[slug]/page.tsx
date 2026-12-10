import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "../../../components/breadcrumbs";
import { JsonLd } from "../../../components/json-ld";
import { MenuSectionsGrid } from "../../../components/menu-sections-grid";
import { ProductGallery } from "../../../components/product-gallery";
import { ShopFilterBar } from "../../../components/shop-filter-bar";
import {
  CATALOGUE_CATEGORIES,
  getCategoryBySlug,
  resolveOrderedGalleryMedia,
} from "../../../lib/catalogue-data";
import { fetchLiveCatalogue } from "../../../lib/live-catalogue";
import { buildBreadcrumbJsonLd } from "../../../lib/seo-schema";

export async function generateStaticParams() {
  const { categories } = await fetchLiveCatalogue();
  const slugs = new Set([
    ...CATALOGUE_CATEGORIES.map((category) => category.slug),
    ...categories.map((category) => category.slug),
  ]);
  return Array.from(slugs, (slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: "Collection" };
  }

  return {
    title: category.title,
    description: category.heroNote,
    alternates: {
      canonical: `/categories/${category.slug}`,
    },
  };
}

async function LiveCategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { categories, products: allProducts } = await fetchLiveCatalogue();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const products = allProducts.filter((p) => p.categorySlug === category.slug);
  const categoryMedia = resolveOrderedGalleryMedia(
    category.media,
    category.imageSrc,
    category.imageAlt,
  );
  const hasCustomCategoryMedia =
    categoryMedia.length > 1 ||
    categoryMedia.some(
      (m) => m.type === "video" || !m.url.startsWith("/images/"),
    );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: category.title, path: `/categories/${category.slug}` },
        ])}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: category.title },
        ]}
      />

      <header
        className={`mt-4 sm:mt-6 ${
          hasCustomCategoryMedia
            ? "grid grid-cols-1 items-center gap-6 lg:grid-cols-12"
            : ""
        }`}
      >
        <div className={hasCustomCategoryMedia ? "lg:col-span-7" : ""}>
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-navy sm:text-5xl lg:text-6xl">
            {category.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cocoa sm:text-base">
            {category.heroNote}
          </p>
        </div>

        {hasCustomCategoryMedia ? (
          <div className="lg:col-span-5">
            <ProductGallery
              title={category.title}
              media={categoryMedia}
              alt={category.imageAlt}
              badgeLabel="100% Eggless"
            />
          </div>
        ) : null}
      </header>

      <ShopFilterBar
        categories={categories}
        activeCategory={category.slug}
        routeMode="category-page"
      />

      <MenuSectionsGrid
        products={products}
        categories={categories}
        activeCategory={category.slug}
        grouped={true}
      />
    </div>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-16 text-sm text-cocoa">
          Loading collection…
        </div>
      }
    >
      <LiveCategoryContent params={params} />
    </Suspense>
  );
}
