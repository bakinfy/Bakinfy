export interface ServerCatalogueVariant {
  id: string;
  label: string;
  packDetail: string;
  sku: string;
  amountPaise: number;
  isAvailable?: boolean;
}

export interface ServerCatalogueMediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface ServerCatalogueProduct {
  slug: string;
  title: string;
  categorySlug: string;
  shortDescription?: string;
  craftStory?: string;
  flavourNotes?: readonly string[];
  craftAttribute?: "Daily Bake" | "Chilled Craft" | "Gift-Ready";
  storageNote?: string;
  featuredRank?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  media?: readonly ServerCatalogueMediaItem[];
  variants: readonly ServerCatalogueVariant[];
}

export interface ServerCatalogueCategory {
  slug: string;
  title: string;
  badge: string;
  summary: string;
  heroNote: string;
  imageSrc: string;
  imageAlt: string;
  media?: readonly ServerCatalogueMediaItem[];
  isActive: boolean;
  sortOrder: number;
}

export interface ServerHeroSlide {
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

export interface ServerSiteContent {
  heroSlides: ServerHeroSlide[];
  kitchenSection: {
    heading: string;
    description: string;
    imageSrc: string;
    imageAlt: string;
    points: string[];
  };
  announcementBanner: string;
}

export interface DeliveryAreaOption {
  id: string;
  label: string;
  city?: string;
  pincodePrefix: string;
  deliveryFeePaise: number;
  freeAbovePaise?: number | null;
  isActive?: boolean;
  servingOutletId?: string | null;
}

export interface DeliverySlotOption {
  id: string;
  label: string;
  windowLabel: string;
  surchargePaise: number;
}

export interface ServerOutletRecord {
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

export const SERVER_DEFAULT_OUTLETS: readonly ServerOutletRecord[] = [];

export const SERVER_CATALOGUE_CATEGORIES: readonly ServerCatalogueCategory[] = [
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
    isActive: true,
    sortOrder: 1,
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
    isActive: true,
    sortOrder: 2,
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
    isActive: true,
    sortOrder: 3,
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
    isActive: true,
    sortOrder: 4,
  },
];

export const SERVER_DEFAULT_SITE_CONTENT: ServerSiteContent = {
  heroSlides: [
    {
      id: "hero-1",
      headlineStart: "Baked Fresh.",
      headlineItalic: "Made With Love.",
      microLine: "100% Eggless · Premium Cakes · Cheesecakes · Pastries",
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
    heading: "Baked Fresh. Made With Love.",
    description:
      "Every Bakinfy creation is handcrafted 100% eggless using fine couverture chocolate, fresh seasonal fruit and velvety cream.",
    imageSrc: "/images/kitchen-craft.jpg",
    imageAlt:
      "BAKINFY pastry chef finishing a handcrafted 100% eggless cake in our kitchen",
    points: [
      "100% eggless sponges crafted fresh daily with couverture chocolate & fresh fruit",
      "Premium Cakes, Cheesecakes (250 g / 500 g / 1 kg) & Fresh Pastries",
      "Order direct at www.bakinfy.com or find us on Zomato & Swiggy",
    ],
  },
  announcementBanner:
    "100% Eggless · Premium Cakes • Cheesecakes • Pastries · Also on Zomato & Swiggy",
};

function makeSkuCode(slug: string): string {
  return slug
    .split("-")
    .map((p) => p.slice(0, 3).toUpperCase())
    .join("")
    .slice(0, 8);
}

function studioGallery(slug: string, title: string): readonly ServerCatalogueMediaItem[] {
  const base = `/images/products/${slug}`;
  return [
    {
      id: `m-${slug}-1`,
      type: "image",
      url: `${base}/1-hero.jpg`,
      alt: `${title} — 100% eggless Bakinfy 500 g celebration cake`,
      isPrimary: true,
    },
    {
      id: `m-${slug}-2`,
      type: "image",
      url: `${base}/2-top.jpg`,
      alt: `${title} — overhead studio view`,
      isPrimary: false,
    },
    {
      id: `m-${slug}-3`,
      type: "image",
      url: `${base}/3-slice.jpg`,
      alt: `${title} — cut slice showing moist 100% eggless layers`,
      isPrimary: false,
    },
    {
      id: `m-${slug}-4`,
      type: "image",
      url: `${base}/4-detail.jpg`,
      alt: `${title} — macro frosting & garnish detail`,
      isPrimary: false,
    },
  ];
}

function cake(
  slug: string,
  title: string,
  tier: "Classic" | "Signature" | "Exotic",
  shortDescription: string,
  prices: readonly [number, number, number],
  imageSrc: string,
  rank: number,
  featured = false,
  mediaOverride?: readonly ServerCatalogueMediaItem[],
): ServerCatalogueProduct {
  const code = makeSkuCode(slug);
  return {
    slug,
    title,
    categorySlug: "cakes",
    shortDescription,
    craftStory:
      "Baked fresh and made with love — every Bakinfy cake is handcrafted 100% eggless using fine couverture chocolate, fresh seasonal fruit and velvety cream.",
    flavourNotes: [tier, "100% Eggless", "Baked Fresh"],
    craftAttribute: tier === "Exotic" ? "Gift-Ready" : "Daily Bake",
    storageNote:
      "Keep refrigerated; bring to cool room temperature 15–20 minutes before serving.",
    featuredRank: rank,
    isActive: true,
    isFeatured: featured,
    media: mediaOverride ?? [
      {
        id: `m-${slug}-1`,
        type: "image",
        url: imageSrc,
        alt: `${title} — 100% eggless Bakinfy cake`,
        isPrimary: true,
      },
    ],
    variants: [
      { id: `${slug}-250g`, label: "250 g", packDetail: "Serves 2–3", sku: `BKF-CK-${code}-250`, amountPaise: prices[0], isAvailable: true },
      { id: `${slug}-500g`, label: "500 g", packDetail: "Serves 4–6", sku: `BKF-CK-${code}-500`, amountPaise: prices[1], isAvailable: true },
      { id: `${slug}-1kg`, label: "1 kg", packDetail: "Serves 8–10", sku: `BKF-CK-${code}-1KG`, amountPaise: prices[2], isAvailable: true },
    ],
  };
}

function pastry(
  slug: string,
  title: string,
  tier: "Classic" | "Signature" | "Exotic",
  shortDescription: string,
  pricePaise: number,
  rank: number,
): ServerCatalogueProduct {
  const code = makeSkuCode(slug);
  return {
    slug,
    title,
    categorySlug: "pastries",
    shortDescription,
    craftStory:
      "Hand-layered 100% eggless fresh pastry crafted daily with light sponge, couverture chocolate, and velvety cream.",
    flavourNotes: [tier, "Per Piece", "100% Eggless"],
    craftAttribute: "Daily Bake",
    storageNote: "Keep chilled until serving for crisp layers and velvety texture.",
    featuredRank: rank,
    isActive: true,
    isFeatured: false,
    media: [
      {
        id: `m-${slug}-1`,
        type: "image",
        url: "/images/cat-pastries.jpg",
        alt: `${title} — 100% eggless Bakinfy pastry`,
        isPrimary: true,
      },
    ],
    variants: [
      { id: `${slug}-pc`, label: "1 Piece", packDetail: `${tier} Pastry`, sku: `BKF-PS-${code}-1P`, amountPaise: pricePaise, isAvailable: true },
    ],
  };
}

function cheesecake(
  slug: string,
  title: string,
  shortDescription: string,
  imageSrc: string,
  rank: number,
  featured = false,
): ServerCatalogueProduct {
  const code = makeSkuCode(slug);
  return {
    slug,
    title,
    categorySlug: "cheesecakes",
    shortDescription,
    craftStory:
      "100% eggless velvety cream-cheese body resting on a buttery biscuit crust finished with signature toppings.",
    flavourNotes: ["Cheesecake", "Velvety Cream", "100% Eggless"],
    craftAttribute: "Chilled Craft",
    storageNote: "Keep refrigerated at 2–5°C; serve chilled.",
    featuredRank: rank,
    isActive: true,
    isFeatured: featured,
    media: [
      {
        id: `m-${slug}-1`,
        type: "image",
        url: imageSrc,
        alt: `${title} — 100% eggless Bakinfy cheesecake`,
        isPrimary: true,
      },
    ],
    variants: [
      { id: `${slug}-250g`, label: "250 g", packDetail: "Serves 2–3", sku: `BKF-CC-${code}-250`, amountPaise: 24900, isAvailable: true },
      { id: `${slug}-500g`, label: "500 g", packDetail: "Serves 4–6", sku: `BKF-CC-${code}-500`, amountPaise: 49900, isAvailable: true },
      { id: `${slug}-1kg`, label: "1 kg", packDetail: "Serves 8–10", sku: `BKF-CC-${code}-1KG`, amountPaise: 99900, isAvailable: true },
    ],
  };
}

function cheesecakeSlice(
  slug: string,
  title: string,
  shortDescription: string,
  rank: number,
): ServerCatalogueProduct {
  const code = makeSkuCode(slug);
  return {
    slug,
    title,
    categorySlug: "cheesecake-slices",
    shortDescription,
    craftStory:
      "Rich, chilled 100% eggless cheesecake cut to a single-serve slice — freshly packed.",
    flavourNotes: ["Cheesecake Slice", "₹79 Slice", "100% Eggless"],
    craftAttribute: "Chilled Craft",
    storageNote: "Serve chilled; consume within 48 hours of delivery.",
    featuredRank: rank,
    isActive: true,
    isFeatured: false,
    media: [
      {
        id: `m-${slug}-1`,
        type: "image",
        url: "/images/cat-brownies.jpg",
        alt: `${title} — 100% eggless Bakinfy cheesecake slice`,
        isPrimary: true,
      },
    ],
    variants: [
      { id: `${slug}-pc`, label: "1 Slice", packDetail: "Per Piece", sku: `BKF-CS-${code}-1P`, amountPaise: 7900, isAvailable: true },
    ],
  };
}

const CLASSIC_CAKE_TIER_A: readonly [number, number, number] = [19900, 37900, 74900];
const CLASSIC_CAKE_TIER_B: readonly [number, number, number] = [21900, 39900, 79900];
const SIGNATURE_CAKE: readonly [number, number, number] = [23900, 44900, 89900];
const PREMIUM_CAKE: readonly [number, number, number] = [24900, 49900, 99900];

export const SERVER_CATALOGUE_PRODUCTS: readonly ServerCatalogueProduct[] = [
  // Whole Cakes — Classic (₹199/₹379/₹749 and ₹219/₹399/₹799)
  cake("black-forest-cake", "Black Forest Cake", "Classic", "Chocolate sponge with rich cream and cherries.", CLASSIC_CAKE_TIER_A, "/images/hero-showcase.jpg", 1),
  cake("pineapple-cake", "Pineapple Cake", "Classic", "Fresh pineapple with light creamy frosting.", CLASSIC_CAKE_TIER_A, "/images/cat-cakes.jpg", 2),
  cake("butterscotch-cake", "Butterscotch Cake", "Classic", "Rich butterscotch with caramel crunch.", CLASSIC_CAKE_TIER_A, "/images/cat-custom-cakes.jpg", 3),
  cake("strawberry-cake", "Strawberry Cake", "Classic", "Soft fruity sponge with real strawberry flavour.", CLASSIC_CAKE_TIER_B, "/images/cat-cakes.jpg", 4),
  cake("fresh-fruit-cake", "Fresh Fruit Cake", "Classic", "Creamy cake topped with fresh seasonal fruits.", CLASSIC_CAKE_TIER_B, "/images/cat-cakes.jpg", 5),
  cake("chocolate-truffle-cake", "Chocolate Truffle Cake", "Classic", "Indulgent chocolate cake with silky truffle finish.", CLASSIC_CAKE_TIER_B, "/images/hero-showcase.jpg", 6, true),

  // Whole Cakes — Signature (₹239 / ₹449 / ₹899)
  cake("oreo-cake", "Oreo Cake", "Signature", "Cookies and cream cake with real Oreo crunch.", SIGNATURE_CAKE, "/images/hero-showcase.jpg", 7),
  cake("choco-chips-cake", "Choco Chips Cake", "Signature", "Rich chocolate cake loaded with crunchy choco chips.", SIGNATURE_CAKE, "/images/hero-showcase.jpg", 8),
  cake("kitkat-cake", "KitKat Cake", "Signature", "Chocolate cake with a crunchy KitKat wafer layer.", SIGNATURE_CAKE, "/images/cat-brownies.jpg", 9),
  cake("belgian-chocolate-cake", "Belgian Chocolate Cake", "Signature", "Decadent cake crafted with premium Belgian chocolate.", SIGNATURE_CAKE, "/images/hero-showcase.jpg", 10, true),
  cake(
    "red-velvet-cake",
    "Red Velvet Cake",
    "Signature",
    "Classic red velvet with smooth cream cheese frosting.",
    SIGNATURE_CAKE,
    "/images/products/red-velvet-cake/1-hero.jpg",
    11,
    false,
    studioGallery("red-velvet-cake", "Red Velvet Cake"),
  ),
  cake("lotus-biscoff-cake", "Lotus Biscoff Cake", "Signature", "Creamy cake with signature Lotus Biscoff flavour.", SIGNATURE_CAKE, "/images/cat-custom-cakes.jpg", 12, true),

  // Whole Cakes — Exotic (₹249 / ₹499 / ₹999)
  cake("ferrero-rocher-cake", "Ferrero Rocher Cake", "Exotic", "Premium hazelnut chocolate with Ferrero Rocher flavour.", PREMIUM_CAKE, "/images/hero-showcase.jpg", 13),
  cake("pistachio-cake", "Pistachio Cake", "Exotic", "Rich nutty cake with premium pistachio flavour.", PREMIUM_CAKE, "/images/cat-cakes.jpg", 14),
  cake("rasmalai-cake", "Rasmalai Cake", "Exotic", "Delicate fusion cake inspired by classic Rasmalai.", PREMIUM_CAKE, "/images/cat-custom-cakes.jpg", 15),
  cake("malai-kulfi-cake", "Malai Kulfi Cake", "Exotic", "Rich creamy cake with authentic Kulfi notes.", PREMIUM_CAKE, "/images/cat-custom-cakes.jpg", 16),
  cake("mango-delight-cake", "Mango Delight Cake", "Exotic", "Fruity, refreshing cake with real mango flavour.", PREMIUM_CAKE, "/images/cat-cakes.jpg", 17),
  cake("kesar-falooda-cake", "Kesar Falooda Cake", "Exotic", "Aromatic saffron cake with classic Kesar Falooda taste.", PREMIUM_CAKE, "/images/cat-custom-cakes.jpg", 18),

  // Fresh Pastries — Classic
  pastry("black-forest-pastry", "Black Forest Pastry", "Classic", "Chocolate pastry with rich cream and cherries.", 3900, 19),
  pastry("pineapple-pastry", "Pineapple Pastry", "Classic", "Refreshing pineapple pastry with creamy frosting.", 3900, 20),
  pastry("butterscotch-pastry", "Butterscotch Pastry", "Classic", "Rich butterscotch pastry with caramel crunch.", 3900, 21),
  pastry("strawberry-pastry", "Strawberry Pastry", "Classic", "Soft fruity pastry with real strawberry flavour.", 4900, 22),
  pastry("fresh-fruit-pastry", "Fresh Fruit Pastry", "Classic", "Creamy pastry topped with fresh seasonal fruits.", 4900, 23),
  pastry("chocolate-truffle-pastry", "Chocolate Truffle Pastry", "Classic", "Indulgent chocolate pastry with silky truffle finish.", 4900, 24),

  // Fresh Pastries — Signature
  pastry("oreo-pastry", "Oreo Pastry", "Signature", "Cookies-and-cream pastry with Oreo crunch.", 5900, 25),
  pastry("choco-chips-pastry", "Choco Chips Pastry", "Signature", "Chocolate pastry with crunchy choco chips.", 5900, 26),
  pastry("kitkat-pastry", "KitKat Pastry", "Signature", "Chocolate pastry layered with crispy wafer crunch.", 5900, 27),
  pastry("belgian-chocolate-pastry", "Belgian Chocolate Pastry", "Signature", "Rich chocolate pastry finished with silky ganache.", 5900, 28),
  pastry("red-velvet-pastry", "Red Velvet Pastry", "Signature", "Soft red velvet pastry with creamy frosting.", 5900, 29),
  pastry("lotus-biscoff-pastry", "Lotus Biscoff Pastry", "Signature", "Caramel biscuit pastry with Biscoff cream.", 5900, 30),

  // Fresh Pastries — Exotic
  pastry("pistachio-pastry", "Pistachio Pastry", "Exotic", "Rich nutty pastry with premium pistachio flavour.", 6900, 31),
  pastry("ferrero-rocher-pastry", "Ferrero Rocher Pastry", "Exotic", "Premium hazelnut pastry with Ferrero Rocher flavour.", 6900, 32),
  pastry("malai-kulfi-pastry", "Malai Kulfi Pastry", "Exotic", "Creamy pastry with authentic Kulfi notes.", 6900, 33),
  pastry("rasmalai-pastry", "Rasmalai Pastry", "Exotic", "Delicate pastry inspired by classic Rasmalai.", 6900, 34),
  pastry("mango-delight-pastry", "Mango Delight Pastry", "Exotic", "Fruity, refreshing pastry with real mango flavour.", 6900, 35),
  pastry("kesar-falooda-pastry", "Kesar Falooda Pastry", "Exotic", "Aromatic saffron pastry with Kesar Falooda taste.", 6900, 36),

  // Whole Cheesecakes (₹249 / ₹499 / ₹999)
  cheesecake("classic-new-york-cheesecake", "Classic New York Cheesecake", "Rich, creamy and timeless baked cheesecake.", "/images/cat-tiramisu.jpg", 37, true),
  cheesecake("lotus-biscoff-cheesecake", "Lotus Biscoff Cheesecake", "Creamy cheesecake with signature Biscoff flavour.", "/images/cat-tiramisu.jpg", 38),
  cheesecake("blueberry-cheesecake", "Blueberry Cheesecake", "Smooth cheesecake topped with juicy blueberries.", "/images/cat-tiramisu.jpg", 39),
  cheesecake("strawberry-cheesecake", "Strawberry Cheesecake", "Creamy cheesecake with fresh strawberry topping.", "/images/cat-tiramisu.jpg", 40),
  cheesecake("belgian-chocolate-cheesecake", "Belgian Chocolate Cheesecake", "Indulgent cheesecake with premium Belgian chocolate.", "/images/cat-brownies.jpg", 41),
  cheesecake("oreo-cheesecake", "Oreo Cheesecake", "Cookies-and-cream cheesecake with real Oreo crunch.", "/images/cat-tiramisu.jpg", 42),
  cheesecake("pistachio-cheesecake", "Pistachio Cheesecake", "Nutty, creamy cheesecake with premium pistachios.", "/images/cat-tiramisu.jpg", 43),
  cheesecake("mango-cheesecake", "Mango Cheesecake", "Creamy cheesecake with real mango flavour.", "/images/cat-tiramisu.jpg", 44),

  // Cheesecake Slices (₹79 per piece)
  cheesecakeSlice("classic-new-york-cheesecake-slice", "Classic New York Cheesecake Slice", "Rich, creamy and timeless baked cheesecake.", 45),
  cheesecakeSlice("lotus-biscoff-cheesecake-slice", "Lotus Biscoff Cheesecake Slice", "Creamy cheesecake with signature Biscoff flavour.", 46),
  cheesecakeSlice("blueberry-cheesecake-slice", "Blueberry Cheesecake Slice", "Smooth cheesecake topped with juicy blueberries.", 47),
  cheesecakeSlice("strawberry-cheesecake-slice", "Strawberry Cheesecake Slice", "Creamy cheesecake with fresh strawberry topping.", 48),
  cheesecakeSlice("belgian-chocolate-cheesecake-slice", "Belgian Chocolate Cheesecake Slice", "Indulgent cheesecake with premium Belgian chocolate.", 49),
  cheesecakeSlice("oreo-cheesecake-slice", "Oreo Cheesecake Slice", "Cookies-and-cream cheesecake with real Oreo crunch.", 50),
  cheesecakeSlice("pistachio-cheesecake-slice", "Pistachio Cheesecake Slice", "Nutty, creamy cheesecake with premium pistachios.", 51),
  cheesecakeSlice("mango-cheesecake-slice", "Mango Cheesecake Slice", "Creamy cheesecake with real mango flavour.", 52),
];

export const VARANASI_DELIVERY_AREAS: readonly DeliveryAreaOption[] = [];

export const DELIVERY_SLOT_OPTIONS: readonly DeliverySlotOption[] = [
  { id: "standard", label: "Standard Day Slot", windowLabel: "11:00 AM – 6:00 PM", surchargePaise: 0 },
  { id: "evening", label: "Evening Celebration", windowLabel: "6:00 PM – 9:00 PM", surchargePaise: 4900 },
  { id: "midnight", label: "Midnight Window", windowLabel: "11:00 PM – 12:15 AM", surchargePaise: 14900 },
];

type LiveProductsProvider = () => readonly ServerCatalogueProduct[];
let liveProductsProvider: LiveProductsProvider | null = null;

type LiveDeliveryProvider = () => {
  areas: readonly DeliveryAreaOption[];
  slots: readonly DeliverySlotOption[];
  outlets: readonly ServerOutletRecord[];
};
let liveDeliveryProvider: LiveDeliveryProvider | null = null;

export function registerLiveProductsProvider(provider: LiveProductsProvider): void {
  liveProductsProvider = provider;
}

export function registerLiveDeliveryProvider(provider: LiveDeliveryProvider): void {
  liveDeliveryProvider = provider;
}

export function findServerVariant(slug: string, variantId: string) {
  const source = liveProductsProvider ? liveProductsProvider() : SERVER_CATALOGUE_PRODUCTS;
  const product = source.find((item) => item.slug === slug);
  if (!product || product.isActive === false) return null;
  const variant = product.variants.find((item) => item.id === variantId);
  if (!variant || variant.isAvailable === false) return null;
  return { product, variant };
}

export function getLiveDeliverySnapshot() {
  return liveDeliveryProvider
    ? liveDeliveryProvider()
    : {
        areas: VARANASI_DELIVERY_AREAS,
        slots: DELIVERY_SLOT_OPTIONS,
        outlets: SERVER_DEFAULT_OUTLETS,
      };
}

export function findDeliveryArea(areaOrId: string, pincode?: string) {
  const normalized = areaOrId.trim().toLowerCase();
  const cleanPin = (pincode ?? "").trim();
  const activeAreas = getLiveDeliverySnapshot().areas.filter(
    (area) => area.isActive !== false,
  );

  if (cleanPin && normalized) {
    const exactMatch = activeAreas.find(
      (area) =>
        area.pincodePrefix === cleanPin &&
        (area.id.toLowerCase() === normalized ||
          area.label.toLowerCase() === normalized),
    );
    if (exactMatch) return exactMatch;
  }

  return activeAreas.find(
    (area) =>
      (cleanPin && area.pincodePrefix === cleanPin) ||
      area.id.toLowerCase() === normalized ||
      area.label.toLowerCase() === normalized ||
      area.pincodePrefix === normalized,
  );
}

export function findPublishedOutlet(outletId: string) {
  const { outlets } = getLiveDeliverySnapshot();
  return outlets.find((o) => o.isPublished && o.id === outletId);
}

export function findDeliverySlot(slotId: string) {
  const { slots } = getLiveDeliverySnapshot();
  return slots.find((slot) => slot.id === slotId);
}
