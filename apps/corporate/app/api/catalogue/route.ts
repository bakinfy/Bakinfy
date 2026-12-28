import { NextResponse } from "next/server";
import { getDefaultVariant } from "../../../lib/catalogue-data";
import { fetchLiveCatalogue } from "../../../lib/live-catalogue";

export async function GET() {
  const { products } = await fetchLiveCatalogue();
  const items = products.map((p) => {
    const defaultVariant = getDefaultVariant(p.variants);
    return {
      slug: p.slug,
      title: p.title,
      categorySlug: p.categorySlug,
      categoryTitle: p.categoryTitle,
      shortDescription: p.shortDescription,
      flavourNotes: p.flavourNotes,
      imageSrc: p.imageSrc,
      imageAlt: p.imageAlt,
      startingPricePaise: defaultVariant?.amountPaise ?? 0,
      variantId: defaultVariant?.id ?? "",
      variantLabel: defaultVariant?.label ?? "",
      packDetail: defaultVariant?.packDetail ?? "",
      isFeatured: p.isFeatured,
    };
  });

  return NextResponse.json(
    { data: { items } },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    },
  );
}
