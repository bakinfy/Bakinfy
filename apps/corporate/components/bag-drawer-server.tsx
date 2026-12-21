import {
  getDefaultVariant,
  resolveOrderedGalleryMedia,
} from "../lib/catalogue-data";
import { fetchLiveCatalogue } from "../lib/live-catalogue";
import { BagDrawer, type BagDrawerComplement } from "./bag-drawer";

export async function BagDrawerServer() {
  const { products } = await fetchLiveCatalogue();

  const complements: BagDrawerComplement[] = products
    .filter(
      (p) =>
        p.categorySlug === "pastries" || p.categorySlug === "cheesecake-slices",
    )
    .sort((a, b) => {
      const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      return featDiff !== 0 ? featDiff : a.featuredRank - b.featuredRank;
    })
    .slice(0, 6)
    .map((p) => {
      const variant = getDefaultVariant(p.variants);
      const primary = resolveOrderedGalleryMedia(
        p.media,
        p.imageSrc,
        p.imageAlt,
      )[0];
      if (!variant || variant.amountPaise >= 10000) return null;
      return {
        slug: p.slug,
        variantId: variant.id,
        title: p.title,
        variantLabel: variant.label,
        packDetail: variant.packDetail,
        amountPaise: variant.amountPaise,
        imageSrc: primary?.url || p.imageSrc,
      };
    })
    .filter((item): item is BagDrawerComplement => item !== null)
    .slice(0, 3);

  return <BagDrawer complements={complements} />;
}
