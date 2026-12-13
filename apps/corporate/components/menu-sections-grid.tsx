import Link from "next/link";
import type {
  CatalogueCategoryMeta,
  CatalogueProduct,
} from "../lib/catalogue-data";
import { ProductCard } from "./product-card";

const TIER_ORDER = ["Classic", "Signature", "Exotic"] as const;

export function getProductTier(product: CatalogueProduct): string | null {
  for (const tier of TIER_ORDER) {
    if (product.flavourNotes.some((n) => n.toLowerCase() === tier.toLowerCase())) {
      return tier;
    }
  }
  return null;
}

function renderTierSubgroups(
  items: readonly CatalogueProduct[],
  categoryTitle: string,
  eagerOffset: number,
) {
  const classic = items.filter((p) => getProductTier(p) === "Classic");
  const signature = items.filter((p) => getProductTier(p) === "Signature");
  const exotic = items.filter((p) => getProductTier(p) === "Exotic");
  const other = items.filter((p) => getProductTier(p) === null);

  const hasNamedTiers =
    classic.length > 0 || signature.length > 0 || exotic.length > 0;

  if (!hasNamedTiers) {
    return (
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4 lg:gap-6">
        {items.map((product, index) => (
          <li key={product.slug}>
            <ProductCard product={product} eager={eagerOffset + index < 4} />
          </li>
        ))}
      </ul>
    );
  }

  const subgroups = [
    { key: "Classic", label: `Classic ${categoryTitle}`, list: classic },
    { key: "Signature", label: `Signature ${categoryTitle}`, list: signature },
    { key: "Exotic", label: `Exotic & Fusion ${categoryTitle}`, list: exotic },
    { key: "Other", label: `More ${categoryTitle}`, list: other },
  ].filter((g) => g.list.length > 0);

  return (
    <div className="mt-6 flex flex-col gap-10">
      {subgroups.map((group) => (
        <div key={group.key}>
          <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-2.5">
            <h3 className="font-display text-xl font-medium text-navy sm:text-2xl">
              {group.label}
            </h3>
            <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-cocoa">
              {group.list.length} {group.list.length === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="mt-3.5 grid grid-cols-2 gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4 lg:gap-6">
            {group.list.map((product, index) => (
              <li key={product.slug}>
                <ProductCard
                  product={product}
                  eager={eagerOffset + index < 4}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function MenuSectionsGrid({
  products,
  categories,
  activeCategory,
  grouped = true,
}: {
  products: readonly CatalogueProduct[];
  categories: readonly CatalogueCategoryMeta[];
  activeCategory: string;
  grouped?: boolean;
}) {
  if (!grouped) {
    return (
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4 lg:gap-6">
        {products.map((product, index) => (
          <li key={product.slug}>
            <ProductCard product={product} eager={index < 4} />
          </li>
        ))}
      </ul>
    );
  }

  if (activeCategory !== "all") {
    const activeCatMeta = categories.find((c) => c.slug === activeCategory);
    return (
      <div className="mt-5 sm:mt-8">
        {renderTierSubgroups(
          products,
          activeCatMeta?.title ?? "Collection",
          0,
        )}
      </div>
    );
  }

  // Group all items by Category in configured order, then any extra category slugs
  const knownSlugs = new Set(categories.map((c) => c.slug));
  const extraCategories = Array.from(
    new Set(
      products
        .filter((p) => !knownSlugs.has(p.categorySlug))
        .map((p) => p.categorySlug),
    ),
  ).map((slug) => ({
    slug,
    title:
      products.find((p) => p.categorySlug === slug)?.categoryTitle ?? slug,
    badge: "100% Eggless",
  }));

  const sections = [...categories, ...extraCategories]
    .map((cat) => ({
      slug: cat.slug,
      title: cat.title,
      badge: cat.badge,
      items: products.filter((p) => p.categorySlug === cat.slug),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="mt-5 flex flex-col gap-10 sm:mt-8 sm:gap-14">
      {sections.map((section, sectionIdx) => (
        <section key={section.slug} aria-labelledby={`section-${section.slug}`}>
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-2.5 sm:gap-3 sm:pb-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-caramel uppercase">
                {section.badge}
              </p>
              <h2
                id={`section-${section.slug}`}
                className="mt-0.5 font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:mt-1 sm:text-4xl"
              >
                {section.title}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-cocoa">
                {section.items.length}{" "}
                {section.items.length === 1 ? "creation" : "creations"}
              </span>
              <Link
                href={`/shop?category=${section.slug}`}
                className="text-xs font-semibold tracking-[0.08em] text-navy uppercase underline hover:text-caramel"
              >
                View {section.title} →
              </Link>
            </div>
          </div>

          {renderTierSubgroups(
            section.items,
            section.title,
            sectionIdx === 0 ? 0 : 10,
          )}
        </section>
      ))}
    </div>
  );
}
