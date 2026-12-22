export type CatalogueCategorySlug = string;

export type CraftAttribute = "Daily Bake" | "Chilled Craft" | "Gift-Ready";

export interface CatalogueMediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface CatalogueVariant {
  id: string;
  label: string;
  packDetail: string;
  sampleSku: string;
  amountPaise: number;
}

export function getDefaultVariant<T extends { id: string; label: string }>(
  variants: readonly T[],
): T | undefined {
  return (
    variants.find(
      (v) =>
        /\b500\s*g\b/i.test(v.label) ||
        v.id.toLowerCase().endsWith("-500g"),
    ) ?? variants[0]
  );
}

export interface CatalogueProduct {
  slug: string;
  title: string;
  categorySlug: CatalogueCategorySlug;
  categoryTitle: string;
  shortDescription: string;
  craftStory: string;
  flavourNotes: readonly string[];
  craftAttribute: CraftAttribute;
  egglessGuarantee: "100% Eggless";
  storageNote: string;
  imageSrc: string;
  imageAlt: string;
  media?: readonly CatalogueMediaItem[];
  isFeatured?: boolean;
  featuredRank: number;
  variants: readonly CatalogueVariant[];
}

export interface CatalogueCategoryMeta {
  slug: CatalogueCategorySlug;
  title: string;
  badge: string;
  summary: string;
  heroNote: string;
  imageSrc: string;
  imageAlt: string;
  media?: readonly CatalogueMediaItem[];
}

/**
 * Returns true only for URLs that Next.js Image Optimizer cannot proxy safely
 * (`/api/media/*` or external hosts outside `next.config.ts` `remotePatterns`).
 * Supabase public storage URLs return false so they get AVIF/WebP + responsive sizing.
 */
export function isUnoptimizedMediaUrl(url: string): boolean {
  if (url.startsWith("/api/media/")) return true;
  if (!url.startsWith("http")) return false;
  try {
    const parsed = new URL(url);
    return !(
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".supabase.co") &&
      parsed.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return true;
  }
}

/**
 * Orders a media list with the primary cover first, falling back cleanly to a single cover image.
 */
export function resolveOrderedGalleryMedia(
  media: readonly CatalogueMediaItem[] | undefined,
  fallbackUrl: string,
  fallbackAlt: string,
): CatalogueMediaItem[] {
  if (!media || media.length === 0) {
    const cleanUrl = fallbackUrl || "/images/hero-showcase.jpg";
    return [
      {
        id: "cover-fallback",
        type: /\.(mp4|webm|mov)(\?|$)/i.test(cleanUrl) ? "video" : "image",
        url: cleanUrl,
        alt: fallbackAlt,
        isPrimary: true,
      },
    ];
  }

  const primaryIndex = media.findIndex((m) => m.isPrimary);
  if (primaryIndex <= 0) {
    return [...media];
  }

  return [
    media[primaryIndex]!,
    ...media.slice(0, primaryIndex),
    ...media.slice(primaryIndex + 1),
  ];
}

export const CATALOGUE_CATEGORIES: readonly CatalogueCategoryMeta[] = [
  {
    slug: "cakes",
    title: "Whole Cakes",
    badge: "250 g · 500 g · 1 kg",
    summary:
      "Classic, Signature, and Exotic 100% eggless celebration cakes freshly crafted in 250 g, 500 g, and 1 kg.",
    heroNote:
      "100% eggless celebration cakes in Classic, Signature & Exotic flavours — baked fresh in our Varanasi kitchen.",
    imageSrc: "/images/cat-cakes.jpg",
    imageAlt: "100% eggless celebration cake crafted fresh by Bakinfy",
  },
  {
    slug: "pastries",
    title: "Fresh Pastries",
    badge: "From ₹39 / pc",
    summary:
      "Classic, Signature, and Exotic single-serve pastries crafted fresh daily starting at ₹39 per piece.",
    heroNote:
      "Individual 100% eggless pastry slices layered with silky cream, fruit compotes, and fine couverture.",
    imageSrc: "/images/cat-pastries.jpg",
    imageAlt: "Fresh Bakinfy 100% eggless pastry assortment",
  },
  {
    slug: "cheesecakes",
    title: "Whole Cheesecakes",
    badge: "250 g · 500 g · 1 kg",
    summary:
      "Velvety 100% eggless New York, Biscoff, Berry, Chocolate, Pistachio & Mango cheesecakes.",
    heroNote:
      "Slow-set & baked velvety cheesecakes crafted 100% eggless with cream cheese and signature toppings.",
    imageSrc: "/images/cat-tiramisu.jpg",
    imageAlt: "Velvety 100% eggless whole cheesecake by Bakinfy",
  },
  {
    slug: "cheesecake-slices",
    title: "Cheesecake Slices",
    badge: "₹79 Per Piece",
    summary:
      "All 8 signature cheesecake flavours served by the slice at ₹79 per piece — 100% eggless.",
    heroNote:
      "Generous single-serve cheesecake slices across all 8 gourmet flavours at ₹79 per piece.",
    imageSrc: "/images/cat-brownies.jpg",
    imageAlt: "Handcrafted Bakinfy cheesecake slice collection",
  },
];

function buildSkuCode(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.slice(0, 3).toUpperCase())
    .join("")
    .slice(0, 8);
}

function buildWholeCake(params: {
  slug: string;
  title: string;
  tier: "Classic" | "Signature" | "Exotic";
  shortDescription: string;
  prices: readonly [number, number, number];
  imageSrc: string;
  rank: number;
  featured?: boolean;
}): CatalogueProduct {
  const code = buildSkuCode(params.slug);
  return {
    slug: params.slug,
    title: params.title,
    categorySlug: "cakes",
    categoryTitle: "Whole Cakes",
    shortDescription: params.shortDescription,
    craftStory: `100% eggless ${params.title.toLowerCase()}, baked fresh in our Varanasi kitchen. ${params.shortDescription}`,
    flavourNotes: [params.tier, "100% Eggless", "Baked Fresh"],
    craftAttribute: params.tier === "Exotic" ? "Gift-Ready" : "Daily Bake",
    egglessGuarantee: "100% Eggless",
    storageNote:
      "Keep refrigerated; bring to cool room temperature 15–20 minutes before slicing.",
    imageSrc: params.imageSrc,
    imageAlt: `${params.title} — 100% eggless Bakinfy cake`,
    isFeatured: Boolean(params.featured),
    featuredRank: params.rank,
    variants: [
      { id: `${params.slug}-250g`, label: "250 g", packDetail: "Serves 2–3", sampleSku: `BKF-CK-${code}-250`, amountPaise: params.prices[0] },
      { id: `${params.slug}-500g`, label: "500 g", packDetail: "Serves 4–6", sampleSku: `BKF-CK-${code}-500`, amountPaise: params.prices[1] },
      { id: `${params.slug}-1kg`, label: "1 kg", packDetail: "Serves 8–10", sampleSku: `BKF-CK-${code}-1KG`, amountPaise: params.prices[2] },
    ],
  };
}

function buildPastry(params: {
  slug: string;
  title: string;
  tier: "Classic" | "Signature" | "Exotic";
  shortDescription: string;
  pricePaise: number;
  imageSrc: string;
  rank: number;
}): CatalogueProduct {
  const code = buildSkuCode(params.slug);
  return {
    slug: params.slug,
    title: params.title,
    categorySlug: "pastries",
    categoryTitle: "Fresh Pastries",
    shortDescription: params.shortDescription,
    craftStory: `100% eggless single-serve ${params.title.toLowerCase()}, baked fresh daily. ${params.shortDescription}`,
    flavourNotes: [params.tier, "Per Piece", "100% Eggless"],
    craftAttribute: "Daily Bake",
    egglessGuarantee: "100% Eggless",
    storageNote: "Keep chilled until serving for crisp layers and clean cream texture.",
    imageSrc: params.imageSrc,
    imageAlt: `${params.title} — 100% eggless Bakinfy pastry`,
    featuredRank: params.rank,
    variants: [
      { id: `${params.slug}-pc`, label: "1 Piece", packDetail: `${params.tier} Pastry`, sampleSku: `BKF-PS-${code}-1P`, amountPaise: params.pricePaise },
    ],
  };
}

function buildWholeCheesecake(params: {
  slug: string;
  title: string;
  shortDescription: string;
  imageSrc: string;
  rank: number;
  featured?: boolean;
}): CatalogueProduct {
  const code = buildSkuCode(params.slug);
  return {
    slug: params.slug,
    title: params.title,
    categorySlug: "cheesecakes",
    categoryTitle: "Whole Cheesecakes",
    shortDescription: params.shortDescription,
    craftStory: `100% eggless ${params.title.toLowerCase()} on a crisp biscuit base. ${params.shortDescription}`,
    flavourNotes: ["Cheesecake", "Cream Cheese", "100% Eggless"],
    craftAttribute: "Chilled Craft",
    egglessGuarantee: "100% Eggless",
    storageNote: "Store refrigerated at 2–5°C; serve chilled directly from the fridge.",
    imageSrc: params.imageSrc,
    imageAlt: `${params.title} — 100% eggless Bakinfy cheesecake`,
    isFeatured: Boolean(params.featured),
    featuredRank: params.rank,
    variants: [
      { id: `${params.slug}-250g`, label: "250 g", packDetail: "Serves 2–3", sampleSku: `BKF-CC-${code}-250`, amountPaise: 24900 },
      { id: `${params.slug}-500g`, label: "500 g", packDetail: "Serves 4–6", sampleSku: `BKF-CC-${code}-500`, amountPaise: 49900 },
      { id: `${params.slug}-1kg`, label: "1 kg", packDetail: "Serves 8–10", sampleSku: `BKF-CC-${code}-1KG`, amountPaise: 99900 },
    ],
  };
}

function buildCheesecakeSlice(params: {
  slug: string;
  title: string;
  shortDescription: string;
  imageSrc: string;
  rank: number;
}): CatalogueProduct {
  const code = buildSkuCode(params.slug);
  return {
    slug: params.slug,
    title: params.title,
    categorySlug: "cheesecake-slices",
    categoryTitle: "Cheesecake Slices",
    shortDescription: params.shortDescription,
    craftStory: `Chilled 100% eggless ${params.title.toLowerCase()} cut for a single serving. ${params.shortDescription}`,
    flavourNotes: ["Cheesecake Slice", "₹79 Slice", "100% Eggless"],
    craftAttribute: "Chilled Craft",
    egglessGuarantee: "100% Eggless",
    storageNote: "Serve chilled; consume within 48 hours of delivery.",
    imageSrc: params.imageSrc,
    imageAlt: `${params.title} — 100% eggless cheesecake slice by Bakinfy`,
    featuredRank: params.rank,
    variants: [
      { id: `${params.slug}-pc`, label: "1 Slice", packDetail: "Per Piece", sampleSku: `BKF-CS-${code}-1P`, amountPaise: 7900 },
    ],
  };
}

const CLASSIC_CAKE_TIER_A_PRICES: readonly [number, number, number] = [19900, 37900, 74900];
const CLASSIC_CAKE_TIER_B_PRICES: readonly [number, number, number] = [21900, 39900, 79900];
const SIGNATURE_CAKE_PRICES: readonly [number, number, number] = [23900, 44900, 89900];
const PREMIUM_CAKE_PRICES: readonly [number, number, number] = [24900, 49900, 99900];

export const SAMPLE_CATALOGUE_PRODUCTS: readonly CatalogueProduct[] = [
  // SECTION 1: WHOLE CAKES — Classic Cakes (₹199/₹379/₹749 and ₹219/₹399/₹799)
  buildWholeCake({ slug: "black-forest-cake", title: "Black Forest Cake", tier: "Classic", shortDescription: "Chocolate sponge with rich cream and cherries.", prices: CLASSIC_CAKE_TIER_A_PRICES, imageSrc: "/images/hero-showcase.jpg", rank: 1 }),
  buildWholeCake({ slug: "pineapple-cake", title: "Pineapple Cake", tier: "Classic", shortDescription: "Fresh pineapple with light creamy frosting.", prices: CLASSIC_CAKE_TIER_A_PRICES, imageSrc: "/images/cat-cakes.jpg", rank: 2 }),
  buildWholeCake({ slug: "butterscotch-cake", title: "Butterscotch Cake", tier: "Classic", shortDescription: "Rich butterscotch with caramel crunch.", prices: CLASSIC_CAKE_TIER_A_PRICES, imageSrc: "/images/cat-custom-cakes.jpg", rank: 3 }),
  buildWholeCake({ slug: "strawberry-cake", title: "Strawberry Cake", tier: "Classic", shortDescription: "Soft fruity sponge with real strawberry flavour.", prices: CLASSIC_CAKE_TIER_B_PRICES, imageSrc: "/images/cat-cakes.jpg", rank: 4 }),
  buildWholeCake({ slug: "fresh-fruit-cake", title: "Fresh Fruit Cake", tier: "Classic", shortDescription: "Creamy cake topped with fresh seasonal fruits.", prices: CLASSIC_CAKE_TIER_B_PRICES, imageSrc: "/images/cat-cakes.jpg", rank: 5 }),
  buildWholeCake({ slug: "chocolate-truffle-cake", title: "Chocolate Truffle Cake", tier: "Classic", shortDescription: "Indulgent chocolate cake with silky truffle finish.", prices: CLASSIC_CAKE_TIER_B_PRICES, imageSrc: "/images/hero-showcase.jpg", rank: 6, featured: true }),

  // SECTION 1: WHOLE CAKES — Signature Cakes (₹239 / ₹449 / ₹899)
  buildWholeCake({ slug: "oreo-cake", title: "Oreo Cake", tier: "Signature", shortDescription: "Cookies and cream cake with real Oreo crunch.", prices: SIGNATURE_CAKE_PRICES, imageSrc: "/images/hero-showcase.jpg", rank: 7 }),
  buildWholeCake({ slug: "choco-chips-cake", title: "Choco Chips Cake", tier: "Signature", shortDescription: "Rich chocolate cake loaded with crunchy choco chips.", prices: SIGNATURE_CAKE_PRICES, imageSrc: "/images/hero-showcase.jpg", rank: 8 }),
  buildWholeCake({ slug: "kitkat-cake", title: "KitKat Cake", tier: "Signature", shortDescription: "Chocolate cake with a crunchy KitKat wafer layer.", prices: SIGNATURE_CAKE_PRICES, imageSrc: "/images/cat-brownies.jpg", rank: 9 }),
  buildWholeCake({ slug: "belgian-chocolate-cake", title: "Belgian Chocolate Cake", tier: "Signature", shortDescription: "Decadent cake crafted with premium Belgian chocolate.", prices: SIGNATURE_CAKE_PRICES, imageSrc: "/images/hero-showcase.jpg", rank: 10, featured: true }),
  buildWholeCake({ slug: "red-velvet-cake", title: "Red Velvet Cake", tier: "Signature", shortDescription: "Classic red velvet with smooth cream cheese frosting.", prices: SIGNATURE_CAKE_PRICES, imageSrc: "/images/cat-cakes.jpg", rank: 11 }),
  buildWholeCake({ slug: "lotus-biscoff-cake", title: "Lotus Biscoff Cake", tier: "Signature", shortDescription: "Creamy cake with signature Lotus Biscoff flavour.", prices: SIGNATURE_CAKE_PRICES, imageSrc: "/images/cat-custom-cakes.jpg", rank: 12, featured: true }),

  // SECTION 1: WHOLE CAKES — Exotic Cakes (₹249 / ₹499 / ₹999)
  buildWholeCake({ slug: "ferrero-rocher-cake", title: "Ferrero Rocher Cake", tier: "Exotic", shortDescription: "Premium hazelnut chocolate with Ferrero Rocher flavour.", prices: PREMIUM_CAKE_PRICES, imageSrc: "/images/hero-showcase.jpg", rank: 13 }),
  buildWholeCake({ slug: "pistachio-cake", title: "Pistachio Cake", tier: "Exotic", shortDescription: "Rich nutty cake with premium pistachio flavour.", prices: PREMIUM_CAKE_PRICES, imageSrc: "/images/cat-cakes.jpg", rank: 14 }),
  buildWholeCake({ slug: "rasmalai-cake", title: "Rasmalai Cake", tier: "Exotic", shortDescription: "Delicate fusion cake inspired by classic Rasmalai.", prices: PREMIUM_CAKE_PRICES, imageSrc: "/images/cat-custom-cakes.jpg", rank: 15 }),
  buildWholeCake({ slug: "malai-kulfi-cake", title: "Malai Kulfi Cake", tier: "Exotic", shortDescription: "Rich creamy cake with authentic Kulfi notes.", prices: PREMIUM_CAKE_PRICES, imageSrc: "/images/cat-custom-cakes.jpg", rank: 16 }),
  buildWholeCake({ slug: "mango-delight-cake", title: "Mango Delight Cake", tier: "Exotic", shortDescription: "Fruity, refreshing cake with real mango flavour.", prices: PREMIUM_CAKE_PRICES, imageSrc: "/images/cat-cakes.jpg", rank: 17 }),
  buildWholeCake({ slug: "kesar-falooda-cake", title: "Kesar Falooda Cake", tier: "Exotic", shortDescription: "Aromatic saffron cake with classic Kesar Falooda taste.", prices: PREMIUM_CAKE_PRICES, imageSrc: "/images/cat-custom-cakes.jpg", rank: 18 }),

  // SECTION 2: FRESH PASTRIES — Classic Pastries
  buildPastry({ slug: "black-forest-pastry", title: "Black Forest Pastry", tier: "Classic", shortDescription: "Chocolate pastry with rich cream and cherries.", pricePaise: 3900, imageSrc: "/images/cat-pastries.jpg", rank: 19 }),
  buildPastry({ slug: "pineapple-pastry", title: "Pineapple Pastry", tier: "Classic", shortDescription: "Refreshing pineapple pastry with creamy frosting.", pricePaise: 3900, imageSrc: "/images/cat-pastries.jpg", rank: 20 }),
  buildPastry({ slug: "butterscotch-pastry", title: "Butterscotch Pastry", tier: "Classic", shortDescription: "Rich butterscotch pastry with caramel crunch.", pricePaise: 3900, imageSrc: "/images/cat-pastries.jpg", rank: 21 }),
  buildPastry({ slug: "strawberry-pastry", title: "Strawberry Pastry", tier: "Classic", shortDescription: "Soft fruity pastry with real strawberry flavour.", pricePaise: 4900, imageSrc: "/images/cat-pastries.jpg", rank: 22 }),
  buildPastry({ slug: "fresh-fruit-pastry", title: "Fresh Fruit Pastry", tier: "Classic", shortDescription: "Creamy pastry topped with fresh seasonal fruits.", pricePaise: 4900, imageSrc: "/images/cat-pastries.jpg", rank: 23 }),
  buildPastry({ slug: "chocolate-truffle-pastry", title: "Chocolate Truffle Pastry", tier: "Classic", shortDescription: "Indulgent chocolate pastry with silky truffle finish.", pricePaise: 4900, imageSrc: "/images/cat-pastries.jpg", rank: 24 }),

  // SECTION 2: FRESH PASTRIES — Signature Pastries
  buildPastry({ slug: "oreo-pastry", title: "Oreo Pastry", tier: "Signature", shortDescription: "Cookies-and-cream pastry with Oreo crunch.", pricePaise: 5900, imageSrc: "/images/cat-pastries.jpg", rank: 25 }),
  buildPastry({ slug: "choco-chips-pastry", title: "Choco Chips Pastry", tier: "Signature", shortDescription: "Chocolate pastry with crunchy choco chips.", pricePaise: 5900, imageSrc: "/images/cat-pastries.jpg", rank: 26 }),
  buildPastry({ slug: "kitkat-pastry", title: "KitKat Pastry", tier: "Signature", shortDescription: "Chocolate pastry layered with crispy wafer crunch.", pricePaise: 5900, imageSrc: "/images/cat-pastries.jpg", rank: 27 }),
  buildPastry({ slug: "belgian-chocolate-pastry", title: "Belgian Chocolate Pastry", tier: "Signature", shortDescription: "Rich chocolate pastry finished with silky ganache.", pricePaise: 5900, imageSrc: "/images/cat-pastries.jpg", rank: 28 }),
  buildPastry({ slug: "red-velvet-pastry", title: "Red Velvet Pastry", tier: "Signature", shortDescription: "Soft red velvet pastry with creamy frosting.", pricePaise: 5900, imageSrc: "/images/cat-pastries.jpg", rank: 29 }),
  buildPastry({ slug: "lotus-biscoff-pastry", title: "Lotus Biscoff Pastry", tier: "Signature", shortDescription: "Caramel biscuit pastry with Biscoff cream.", pricePaise: 5900, imageSrc: "/images/cat-pastries.jpg", rank: 30 }),

  // SECTION 2: FRESH PASTRIES — Exotic Pastries
  buildPastry({ slug: "pistachio-pastry", title: "Pistachio Pastry", tier: "Exotic", shortDescription: "Rich nutty pastry with premium pistachio flavour.", pricePaise: 6900, imageSrc: "/images/cat-pastries.jpg", rank: 31 }),
  buildPastry({ slug: "ferrero-rocher-pastry", title: "Ferrero Rocher Pastry", tier: "Exotic", shortDescription: "Premium hazelnut pastry with Ferrero Rocher flavour.", pricePaise: 6900, imageSrc: "/images/cat-pastries.jpg", rank: 32 }),
  buildPastry({ slug: "malai-kulfi-pastry", title: "Malai Kulfi Pastry", tier: "Exotic", shortDescription: "Creamy pastry with authentic Kulfi notes.", pricePaise: 6900, imageSrc: "/images/cat-pastries.jpg", rank: 33 }),
  buildPastry({ slug: "rasmalai-pastry", title: "Rasmalai Pastry", tier: "Exotic", shortDescription: "Delicate pastry inspired by classic Rasmalai.", pricePaise: 6900, imageSrc: "/images/cat-pastries.jpg", rank: 34 }),
  buildPastry({ slug: "mango-delight-pastry", title: "Mango Delight Pastry", tier: "Exotic", shortDescription: "Fruity, refreshing pastry with real mango flavour.", pricePaise: 6900, imageSrc: "/images/cat-pastries.jpg", rank: 35 }),
  buildPastry({ slug: "kesar-falooda-pastry", title: "Kesar Falooda Pastry", tier: "Exotic", shortDescription: "Aromatic saffron pastry with Kesar Falooda taste.", pricePaise: 6900, imageSrc: "/images/cat-pastries.jpg", rank: 36 }),

  // SECTION 3: WHOLE CHEESECAKES (₹249 / ₹499 / ₹999)
  buildWholeCheesecake({ slug: "classic-new-york-cheesecake", title: "Classic New York Cheesecake", shortDescription: "Rich, creamy and timeless baked cheesecake.", imageSrc: "/images/cat-tiramisu.jpg", rank: 37, featured: true }),
  buildWholeCheesecake({ slug: "lotus-biscoff-cheesecake", title: "Lotus Biscoff Cheesecake", shortDescription: "Creamy cheesecake with signature Biscoff flavour.", imageSrc: "/images/cat-tiramisu.jpg", rank: 38 }),
  buildWholeCheesecake({ slug: "blueberry-cheesecake", title: "Blueberry Cheesecake", shortDescription: "Smooth cheesecake topped with juicy blueberries.", imageSrc: "/images/cat-tiramisu.jpg", rank: 39 }),
  buildWholeCheesecake({ slug: "strawberry-cheesecake", title: "Strawberry Cheesecake", shortDescription: "Creamy cheesecake with fresh strawberry topping.", imageSrc: "/images/cat-tiramisu.jpg", rank: 40 }),
  buildWholeCheesecake({ slug: "belgian-chocolate-cheesecake", title: "Belgian Chocolate Cheesecake", shortDescription: "Indulgent cheesecake with premium Belgian chocolate.", imageSrc: "/images/cat-brownies.jpg", rank: 41 }),
  buildWholeCheesecake({ slug: "oreo-cheesecake", title: "Oreo Cheesecake", shortDescription: "Cookies-and-cream cheesecake with real Oreo crunch.", imageSrc: "/images/cat-tiramisu.jpg", rank: 42 }),
  buildWholeCheesecake({ slug: "pistachio-cheesecake", title: "Pistachio Cheesecake", shortDescription: "Nutty, creamy cheesecake with premium pistachios.", imageSrc: "/images/cat-tiramisu.jpg", rank: 43 }),
  buildWholeCheesecake({ slug: "mango-cheesecake", title: "Mango Cheesecake", shortDescription: "Creamy cheesecake with real mango flavour.", imageSrc: "/images/cat-tiramisu.jpg", rank: 44 }),

  // SECTION 4: CHEESECAKE SLICES (₹79 per piece)
  buildCheesecakeSlice({ slug: "classic-new-york-cheesecake-slice", title: "Classic New York Cheesecake Slice", shortDescription: "Rich, creamy and timeless baked cheesecake.", imageSrc: "/images/cat-brownies.jpg", rank: 45 }),
  buildCheesecakeSlice({ slug: "lotus-biscoff-cheesecake-slice", title: "Lotus Biscoff Cheesecake Slice", shortDescription: "Creamy cheesecake with signature Biscoff flavour.", imageSrc: "/images/cat-brownies.jpg", rank: 46 }),
  buildCheesecakeSlice({ slug: "blueberry-cheesecake-slice", title: "Blueberry Cheesecake Slice", shortDescription: "Smooth cheesecake topped with juicy blueberries.", imageSrc: "/images/cat-brownies.jpg", rank: 47 }),
  buildCheesecakeSlice({ slug: "strawberry-cheesecake-slice", title: "Strawberry Cheesecake Slice", shortDescription: "Creamy cheesecake with fresh strawberry topping.", imageSrc: "/images/cat-brownies.jpg", rank: 48 }),
  buildCheesecakeSlice({ slug: "belgian-chocolate-cheesecake-slice", title: "Belgian Chocolate Cheesecake Slice", shortDescription: "Indulgent cheesecake with premium Belgian chocolate.", imageSrc: "/images/cat-brownies.jpg", rank: 49 }),
  buildCheesecakeSlice({ slug: "oreo-cheesecake-slice", title: "Oreo Cheesecake Slice", shortDescription: "Cookies-and-cream cheesecake with real Oreo crunch.", imageSrc: "/images/cat-brownies.jpg", rank: 50 }),
  buildCheesecakeSlice({ slug: "pistachio-cheesecake-slice", title: "Pistachio Cheesecake Slice", shortDescription: "Nutty, creamy cheesecake with premium pistachios.", imageSrc: "/images/cat-brownies.jpg", rank: 51 }),
  buildCheesecakeSlice({ slug: "mango-cheesecake-slice", title: "Mango Cheesecake Slice", shortDescription: "Creamy cheesecake with real mango flavour.", imageSrc: "/images/cat-brownies.jpg", rank: 52 }),
];

export function getCategoryBySlug(slug: string): CatalogueCategoryMeta | undefined {
  return CATALOGUE_CATEGORIES.find((category) => category.slug === slug);
}

export function getProductsByCategory(slug: string): readonly CatalogueProduct[] {
  return SAMPLE_CATALOGUE_PRODUCTS.filter((product) => product.categorySlug === slug);
}

export function getProductBySlug(slug: string): CatalogueProduct | undefined {
  return SAMPLE_CATALOGUE_PRODUCTS.find((product) => product.slug === slug);
}

export function filterCatalogueProducts(params: {
  query?: string;
  categorySlug?: string;
}): readonly CatalogueProduct[] {
  const q = params.query?.trim().toLowerCase() ?? "";
  return SAMPLE_CATALOGUE_PRODUCTS.filter((product) => {
    if (
      params.categorySlug &&
      params.categorySlug !== "all" &&
      product.categorySlug !== params.categorySlug
    ) {
      return false;
    }
    if (!q) return true;
    return [
      product.title,
      product.categoryTitle,
      product.shortDescription,
      ...product.flavourNotes,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}
