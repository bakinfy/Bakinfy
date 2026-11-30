import { fetchLiveCatalogue } from "../lib/live-catalogue";
import {
  SearchModal,
  type SearchableCatalogueItem,
} from "./search-modal";

export async function SearchModalServer() {
  const { products } = await fetchLiveCatalogue();
  const searchable: SearchableCatalogueItem[] = products.map((p) => ({
    slug: p.slug,
    title: p.title,
    categoryTitle: p.categoryTitle,
    shortDescription: p.shortDescription,
    flavourNotes: p.flavourNotes,
    imageSrc: p.imageSrc,
    imageAlt: p.imageAlt,
    startingPricePaise: p.variants[0]?.amountPaise ?? 0,
    variantLabel: p.variants[0]?.label ?? "",
    isFeatured: p.isFeatured,
  }));

  return <SearchModal products={searchable} />;
}
