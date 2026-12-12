import { getDefaultVariant } from "../lib/catalogue-data";
import { fetchLiveCatalogue } from "../lib/live-catalogue";
import {
  SearchModal,
  type SearchableCatalogueItem,
} from "./search-modal";

export async function SearchModalServer() {
  const { products } = await fetchLiveCatalogue();
  const searchable: SearchableCatalogueItem[] = products.map((p) => {
    const defaultVariant = getDefaultVariant(p.variants);
    return {
      slug: p.slug,
      title: p.title,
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

  return <SearchModal products={searchable} />;
}
