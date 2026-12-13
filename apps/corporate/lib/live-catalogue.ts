import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import {
  CATALOGUE_CATEGORIES,
  SAMPLE_CATALOGUE_PRODUCTS,
  type CatalogueCategoryMeta,
  type CatalogueMediaItem,
  type CatalogueProduct,
} from "./catalogue-data";
import { dispatchCachedBackendJson } from "./server-bff";

export interface LiveHeroSlide {
  id: string;
  headlineStart: string;
  headlineItalic: string;
  microLine: string;
  ctaLabel: string;
  ctaHref: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  mediaAlt: string;
  showTextOverlay?: boolean;
}

export interface LiveSiteContent {
  heroSlides: LiveHeroSlide[];
  kitchenSection: {
    heading: string;
    description: string;
    imageSrc: string;
    imageAlt: string;
    points: string[];
  };
  announcementBanner: string;
}

interface ApiProductRecord {
  slug: string;
  title: string;
  categorySlug: string;
  shortDescription?: string;
  craftStory?: string;
  flavourNotes?: string[];
  craftAttribute?: "Daily Bake" | "Chilled Craft" | "Gift-Ready";
  storageNote?: string;
  featuredRank?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  media?: CatalogueMediaItem[];
  variants: {
    id: string;
    label: string;
    packDetail: string;
    sku: string;
    amountPaise: number;
    isAvailable?: boolean;
  }[];
}

interface ApiCategoryRecord {
  slug: string;
  title: string;
  badge: string;
  summary: string;
  heroNote: string;
  imageSrc: string;
  imageAlt: string;
  media?: CatalogueMediaItem[];
  isActive: boolean;
  sortOrder: number;
}

const DEFAULT_SITE_CONTENT: LiveSiteContent = {
  heroSlides: [
    {
      id: "hero-1",
      headlineStart: "Baked Fresh.",
      headlineItalic: "Made With Love.",
      microLine: "100% Eggless · Premium Cakes • Cheesecakes • Pastries",
      ctaLabel: "Explore Menu",
      ctaHref: "/shop",
      mediaType: "image",
      mediaUrl: "/images/hero-slide-cakes.jpg",
      mediaAlt: "Bakinfy 100% eggless Belgian chocolate ganache truffle cake with gold leaf",
    },
    {
      id: "hero-2",
      headlineStart: "Velvety layers,",
      headlineItalic: "baked eggless.",
      microLine: "Whole Cheesecakes & Cheesecake Slices at ₹79 · Order Direct or on Zomato & Swiggy",
      ctaLabel: "Shop Cheesecakes",
      ctaHref: "/categories/cheesecakes",
      mediaType: "image",
      mediaUrl: "/images/hero-slide-cheesecakes.jpg",
      mediaAlt: "Bakinfy 100% eggless Lotus Biscoff cheesecake and fresh berry cheesecake slice",
    },
    {
      id: "hero-3",
      headlineStart: "Fresh pastries,",
      headlineItalic: "crafted daily.",
      microLine: "Classic ₹39–₹49 · Signature ₹59–₹69 · Exotic ₹69–₹79",
      ctaLabel: "Explore Pastries",
      ctaHref: "/categories/pastries",
      mediaType: "image",
      mediaUrl: "/images/hero-slide-pastries.jpg",
      mediaAlt: "Bakinfy 100% eggless Belgian chocolate, red velvet, and rasmalai fresh pastries",
    },
  ],
  kitchenSection: {
    heading: "Handcrafted 100% Eggless — Launching in Varanasi, Expanding Across India.",
    description:
      "Every Bakinfy creation is handcrafted 100% eggless using fine couverture chocolate, fresh seasonal fruit and velvety cream.",
    imageSrc: "/images/kitchen-craft.jpg",
    imageAlt:
      "BAKINFY pastry chef finishing a handcrafted 100% eggless cake in our kitchen",
    points: [
      "100% dedicated eggless sponges crafted fresh daily with couverture chocolate & fresh fruit",
      "Whole Cakes (250 g / 500 g / 1 kg), Cheesecakes, Cheesecake Slices (₹79) & Pastries (from ₹39)",
      "Order direct at www.bakinfy.com, on Zomato & Swiggy, or partner with us across India",
    ],
  },
  announcementBanner:
    "100% Eggless · Premium Cakes • Cheesecakes • Pastries · Also on Zomato & Swiggy",
};

function mapApiProduct(
  apiProduct: ApiProductRecord,
  categories: readonly CatalogueCategoryMeta[],
  index: number,
): CatalogueProduct {
  const category = categories.find((c) => c.slug === apiProduct.categorySlug);
  const mediaList = apiProduct.media ?? [];
  const primaryMedia =
    mediaList.find((m) => m.isPrimary) ?? mediaList[0] ?? null;
  const fallbackImage = category?.imageSrc ?? "/images/cat-cakes.jpg";

  return {
    slug: apiProduct.slug,
    title: apiProduct.title,
    categorySlug: apiProduct.categorySlug,
    categoryTitle: category?.title ?? apiProduct.categorySlug,
    shortDescription:
      apiProduct.shortDescription ??
      "100% eggless artisan creation baked fresh daily in our Varanasi kitchen.",
    craftStory:
      apiProduct.craftStory ??
      "Prepared in small batches with couverture chocolate, Madagascar vanilla, and clean-label dairy.",
    flavourNotes: apiProduct.flavourNotes ?? ["100% Eggless"],
    craftAttribute: apiProduct.craftAttribute ?? "Daily Bake",
    egglessGuarantee: "100% Eggless",
    storageNote:
      apiProduct.storageNote ??
      "Keep refrigerated; bring to cool room temperature 15–20 minutes before serving.",
    imageSrc: primaryMedia?.url ?? fallbackImage,
    imageAlt: primaryMedia?.alt || apiProduct.title,
    media: mediaList,
    isFeatured: apiProduct.isFeatured,
    featuredRank: apiProduct.featuredRank ?? index + 1,
    variants: apiProduct.variants.map((v) => ({
      id: v.id,
      label: v.label,
      packDetail: v.packDetail,
      sampleSku: v.sku,
      amountPaise: v.amountPaise,
    })),
  };
}

export async function fetchLiveCatalogue(): Promise<{
  categories: CatalogueCategoryMeta[];
  products: CatalogueProduct[];
}> {
  "use cache";
  cacheTag("catalogue");
  try {
    const { status, payload } = await dispatchCachedBackendJson({
      method: "GET",
      path: "/catalogue",
    });
    if (status < 200 || status >= 300) {
      cacheLife("seconds");
      return {
        categories: [...CATALOGUE_CATEGORIES],
        products: [...SAMPLE_CATALOGUE_PRODUCTS],
      };
    }
    const json = payload as {
      data?: {
        categories?: ApiCategoryRecord[];
        products?: ApiProductRecord[];
        storeHydrated?: boolean;
      };
    };
    if (json.data?.storeHydrated) {
      cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
    } else {
      cacheLife("seconds");
    }
    const categories: CatalogueCategoryMeta[] = (
      json.data?.categories ?? []
    ).map((c) => {
      const catMedia = c.media ?? [];
      const primaryCatMedia =
        catMedia.find((m) => m.isPrimary) ?? catMedia[0] ?? null;
      return {
        slug: c.slug,
        title: c.title,
        badge: c.badge,
        summary: c.summary,
        heroNote: c.heroNote,
        imageSrc: primaryCatMedia?.url ?? c.imageSrc,
        imageAlt: primaryCatMedia?.alt || c.imageAlt,
        ...(catMedia.length > 0 ? { media: catMedia } : {}),
      };
    });

    const resolvedCategories =
      categories.length > 0 ? categories : [...CATALOGUE_CATEGORIES];

    const products = (json.data?.products ?? []).map((p, idx) =>
      mapApiProduct(p, resolvedCategories, idx),
    );

    return {
      categories: resolvedCategories,
      products,
    };
  } catch {
    cacheLife("seconds");
    return {
      categories: [...CATALOGUE_CATEGORIES],
      products: [...SAMPLE_CATALOGUE_PRODUCTS],
    };
  }
}

export async function fetchLiveProduct(
  slug: string,
): Promise<CatalogueProduct | null> {
  const { products } = await fetchLiveCatalogue();
  return products.find((p) => p.slug === slug) ?? null;
}

export interface LiveOutletRecord {
  id: string;
  slug: string;
  name: string;
  locality: string;
  city: string;
  addressLine: string;
  pincode: string;
  phone: string;
  hoursLabel: string;
  mapsUrl: string;
  outletType: "Flagship Boutique" | "Café & Patisserie" | "Central Kitchen";
  isPublished: boolean;
}

export async function fetchLiveOutlets(): Promise<LiveOutletRecord[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("outlets");
  try {
    const { status, payload } = await dispatchCachedBackendJson({
      method: "GET",
      path: "/locations",
    });
    if (status < 200 || status >= 300) {
      return [];
    }
    const json = payload as {
      data?: { outlets?: LiveOutletRecord[] };
    };
    return json.data?.outlets ?? [];
  } catch {
    return [];
  }
}

export async function fetchLiveSiteContent(): Promise<LiveSiteContent> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("site-content");
  try {
    const { status, payload } = await dispatchCachedBackendJson({
      method: "GET",
      path: "/site-content",
    });
    if (status < 200 || status >= 300) {
      return DEFAULT_SITE_CONTENT;
    }
    const json = payload as {
      data?: { siteContent?: LiveSiteContent };
    };
    return json.data?.siteContent ?? DEFAULT_SITE_CONTENT;
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export interface LivePartnerProgram {
  whatsappHref: string;
  phoneDisplay: string;
  phoneHref: string;
  commercialConfig: {
    minOrderAmountPaise: number;
    minOrderUnits: number;
    typeMarginPercents: {
      "Franchise Outlet": number;
      "Café / Restaurant": number;
      "Retail Stockist": number;
    };
    dailyCutoffLabel: string;
  };
}

const DEFAULT_PARTNER_PROGRAM: LivePartnerProgram = {
  whatsappHref: "https://wa.me/918318000757",
  phoneDisplay: "+91 83180 00757",
  phoneHref: "tel:+918318000757",
  commercialConfig: {
    minOrderAmountPaise: 0,
    minOrderUnits: 0,
    typeMarginPercents: {
      "Franchise Outlet": 20,
      "Café / Restaurant": 20,
      "Retail Stockist": 20,
    },
    dailyCutoffLabel:
      "TBD — Daily order cutoff & morning dispatch schedule confirmed with Central Kitchen",
  },
};

export async function fetchLivePartnerProgram(): Promise<LivePartnerProgram> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("partner-program");
  try {
    const { status, payload } = await dispatchCachedBackendJson({
      method: "GET",
      path: "/partners/program",
    });
    if (status < 200 || status >= 300) {
      return DEFAULT_PARTNER_PROGRAM;
    }
    const json = payload as { data?: LivePartnerProgram };
    return json.data ?? DEFAULT_PARTNER_PROGRAM;
  } catch {
    return DEFAULT_PARTNER_PROGRAM;
  }
}

export interface LiveInvoiceProfile {
  tradeName: string;
  legalName: string;
  addressLine: string;
  phone: string;
  email: string;
  gstin: string;
  fssai: string;
}

const DEFAULT_INVOICE_PROFILE: LiveInvoiceProfile = {
  tradeName: "BAKINFY",
  legalName: "BAKINFY Artisan Bakery",
  addressLine: "Varanasi, Uttar Pradesh, India",
  phone: "+91 83180 00757",
  email: "hello@bakinfy.com",
  gstin: "TBD",
  fssai: "TBD",
};

export async function fetchLiveInvoiceProfile(): Promise<LiveInvoiceProfile> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("catalogue");
  try {
    const { status, payload } = await dispatchCachedBackendJson({
      method: "GET",
      path: "/invoice-profile",
    });
    if (status < 200 || status >= 300) {
      return DEFAULT_INVOICE_PROFILE;
    }
    const json = payload as {
      data?: { invoiceProfile?: LiveInvoiceProfile };
    };
    return json.data?.invoiceProfile ?? DEFAULT_INVOICE_PROFILE;
  } catch {
    return DEFAULT_INVOICE_PROFILE;
  }
}

export interface LiveDeliveryAreaSummary {
  id: string;
  label: string;
  city?: string;
  pincodePrefix: string;
}

export async function fetchLiveDeliverySummary(): Promise<{
  areas: LiveDeliveryAreaSummary[];
  outlets: LiveOutletRecord[];
}> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("outlets");
  try {
    const { status, payload } = await dispatchCachedBackendJson({
      method: "GET",
      path: "/delivery/options",
    });
    if (status < 200 || status >= 300) {
      return { areas: [], outlets: [] };
    }
    const json = payload as {
      data?: {
        areas?: LiveDeliveryAreaSummary[];
        outlets?: LiveOutletRecord[];
      };
    };
    return {
      areas: json.data?.areas ?? [],
      outlets: json.data?.outlets ?? [],
    };
  } catch {
    return { areas: [], outlets: [] };
  }
}
