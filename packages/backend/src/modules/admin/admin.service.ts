import crypto, { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  DELIVERY_SLOT_OPTIONS,
  registerLiveDeliveryProvider,
  registerLiveProductsProvider,
  SERVER_CATALOGUE_CATEGORIES,
  SERVER_CATALOGUE_PRODUCTS,
  SERVER_DEFAULT_OUTLETS,
  SERVER_DEFAULT_SITE_CONTENT,
  VARANASI_DELIVERY_AREAS,
  type DeliveryAreaOption,
  type DeliverySlotOption,
  type ServerCatalogueCategory,
  type ServerCatalogueMediaItem,
  type ServerCatalogueProduct,
  type ServerOutletRecord,
  type ServerSiteContent,
} from "../catalogue/catalogue.store.js";
import { CheckoutDomainError, CheckoutService } from "../checkout/checkout.service.js";
import { RuntimePersistenceService } from "../persistence/runtime-persistence.service.js";
import {
  signAdminSessionToken,
  type AdminSessionClaims,
} from "./admin-auth.js";
import { AdminControlService } from "./admin-control.service.js";
import {
  NotificationService,
  resolveResendFromEmail,
} from "../notifications/notification.service.js";
import {
  getSupabaseAuthConfig,
  sendSupabaseEmailOtp,
  verifySupabaseEmailOtp,
} from "../auth/customer-auth.js";
import {
  createSupabaseSignedMediaUploadUrl,
  listSupabaseMediaLibrary,
  uploadToSupabaseStorageIfConfigured,
} from "./supabase-storage.js";

export interface InvoiceProfile {
  tradeName: string;
  legalName: string;
  addressLine: string;
  phone: string;
  email: string;
  gstin: string;
  fssai: string;
  invoicePrefix: string;
  gstPercent: number;
}

export interface AdminQuoteRecord {
  referenceCode: string;
  customerName: string;
  contact: string;
  occasion: string;
  tiersOrWeight: string;
  eventDate: string;
  brief: string;
  status: "submitted" | "under_review" | "quoted" | "accepted" | "declined";
  quotedAmountPaise: number | null;
  adminNote: string | null;
  createdAt: string;
}

const AdminLoginSchema = z.object({
  email: z.string().trim().email(),
  passcode: z.string().trim().min(4),
  totpCode: z.string().trim().regex(/^\d{6}$/, "6-digit MFA code required"),
});

const SafeLinkUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (val) => {
      if (val.startsWith("/")) {
        return !val.startsWith("//") && !val.includes("\\");
      }
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must be a relative path (/) or start with https:// or http://" },
  );

const SafeOptionalLinkUrlSchema = z
  .string()
  .trim()
  .max(500)
  .default("")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with https:// or http://" },
  );

const MediaItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  type: z.enum(["image", "video"]),
  url: SafeLinkUrlSchema,
  alt: z.string().trim().max(200).default(""),
  isPrimary: z.boolean().optional(),
});

const VariantItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(40),
  packDetail: z.string().trim().min(1).max(80),
  sku: z.string().trim().min(2).max(60),
  amountPaise: z.number().int().min(1000).max(5_000_000),
  isAvailable: z.boolean().optional(),
});

const CreateProductSchema = z.object({
  title: z.string().trim().min(3).max(120),
  categorySlug: z.string().trim().min(2).max(60),
  variantLabel: z.string().trim().min(2).max(40),
  packDetail: z.string().trim().min(2).max(60),
  amountPaise: z.number().int().min(1000).max(5_000_000),
  shortDescription: z.string().trim().max(500).optional(),
  craftStory: z.string().trim().max(1500).optional(),
  flavourNotes: z.array(z.string().trim().min(1).max(50)).max(12).optional(),
  craftAttribute: z.enum(["Daily Bake", "Chilled Craft", "Gift-Ready"]).optional(),
  storageNote: z.string().trim().max(300).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  media: z.array(MediaItemSchema).max(15).optional(),
});

const UpdateProductSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  categorySlug: z.string().trim().min(2).max(60).optional(),
  shortDescription: z.string().trim().max(500).optional(),
  craftStory: z.string().trim().max(1500).optional(),
  flavourNotes: z.array(z.string().trim().min(1).max(50)).max(12).optional(),
  craftAttribute: z.enum(["Daily Bake", "Chilled Craft", "Gift-Ready"]).optional(),
  storageNote: z.string().trim().max(300).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  media: z.array(MediaItemSchema).max(15).optional(),
  variants: z.array(VariantItemSchema).min(1).max(12).optional(),
});

const CreateCategorySchema = z.object({
  title: z.string().trim().min(2).max(80),
  badge: z.string().trim().min(1).max(30).default("Collection"),
  summary: z.string().trim().min(4).max(240),
  heroNote: z.string().trim().min(4).max(300).optional(),
  imageSrc: SafeLinkUrlSchema.default("/images/cat-cakes.jpg"),
  imageAlt: z.string().trim().max(200).optional(),
  media: z.array(MediaItemSchema).max(15).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(1).max(100).optional(),
});

const UpdateCategorySchema = z.object({
  title: z.string().trim().min(2).max(80).optional(),
  badge: z.string().trim().min(1).max(30).optional(),
  summary: z.string().trim().min(4).max(240).optional(),
  heroNote: z.string().trim().min(4).max(300).optional(),
  imageSrc: SafeLinkUrlSchema.optional(),
  imageAlt: z.string().trim().max(200).optional(),
  media: z.array(MediaItemSchema).max(15).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(1).max(100).optional(),
});

const HeroSlideSchema = z.object({
  id: z.string().trim().min(1).max(60),
  headlineStart: z.string().trim().max(80).default(""),
  headlineItalic: z.string().trim().max(80).default(""),
  microLine: z.string().trim().max(160).default(""),
  ctaLabel: z.string().trim().max(40).default("Explore Menu"),
  ctaHref: SafeLinkUrlSchema,
  mediaType: z.enum(["image", "video"]),
  mediaUrl: SafeLinkUrlSchema,
  mediaAlt: z.string().trim().max(200).default(""),
  showTextOverlay: z.boolean().optional(),
});

const UpdateSiteContentSchema = z.object({
  heroSlides: z.array(HeroSlideSchema).min(1).max(10).optional(),
  kitchenSection: z
    .object({
      heading: z.string().trim().min(2).max(120),
      description: z.string().trim().min(4).max(500),
      imageSrc: SafeLinkUrlSchema,
      imageAlt: z.string().trim().max(200),
      points: z.array(z.string().trim().min(2).max(140)).min(1).max(6),
    })
    .optional(),
  announcementBanner: z.string().trim().max(160).optional(),
});

const CreateOutletSchema = z.object({
  name: z.string().trim().min(2).max(120),
  locality: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80).default("Varanasi, Uttar Pradesh"),
  addressLine: z.string().trim().min(4).max(240),
  pincode: z.string().trim().min(4).max(12),
  phone: z.string().trim().max(40).default("TBD"),
  hoursLabel: z.string().trim().max(120).default("Hours TBD"),
  mapsUrl: SafeOptionalLinkUrlSchema,
  outletType: z
    .enum(["Flagship Boutique", "Café & Patisserie", "Central Kitchen"])
    .default("Flagship Boutique"),
  isPublished: z.boolean().default(true),
});

const UpdateOutletSchema = CreateOutletSchema.partial();

const UploadMediaMetaSchema = z.object({
  filename: z.string().trim().min(1).max(180),
  mimeType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ]),
});

const UploadMediaSchema = UploadMediaMetaSchema.extend({
  dataBase64: z.string().trim().min(4),
});

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

function matchesMediaMagicBytes(mimeType: string, buffer: Buffer): boolean {
  if (buffer.byteLength < 12) return false;
  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/avif":
      if (buffer.subarray(4, 8).toString("ascii") !== "ftyp") return false;
      return ["avif", "avis", "mif1", "heic", "heix"].includes(
        buffer.subarray(8, 12).toString("ascii"),
      );
    case "video/mp4":
    case "video/quicktime":
      return buffer.subarray(4, 8).toString("ascii") === "ftyp";
    case "video/webm":
      return (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      );
    default:
      return false;
  }
}

const MAX_MEDIA_BYTES = 25 * 1024 * 1024;

const UpdateVariantPriceSchema = z.object({
  amountPaise: z.number().int().min(1000).max(5_000_000),
});

const UpdateDeliveryAreaSchema = z.object({
  deliveryFeePaise: z.number().int().min(0).max(50_000).optional(),
  freeAbovePaise: z.number().int().min(0).max(500_000).nullable().optional(),
  isActive: z.boolean().optional(),
  city: z.string().trim().min(2).max(80).optional(),
  pincodePrefix: z.string().trim().min(4).max(10).optional(),
  servingOutletId: z.string().trim().max(80).nullable().optional(),
});

const UpdateQuoteSchema = z.object({
  status: z.enum(["under_review", "quoted", "accepted", "declined"]),
  quotedAmountPaise: z.number().int().min(1000).max(10_000_000).nullable().optional(),
  adminNote: z.string().trim().max(500).nullable().optional(),
});

const CreateCustomQuoteSchema = z.object({
  occasion: z.enum(["wedding", "birthday", "anniversary", "corporate", "other"]),
  tiersOrWeight: z.string().trim().min(2).max(80),
  eventDate: z.string().trim().min(4).max(40),
  customerName: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(254),
  brief: z.string().trim().min(12).max(2000),
});

const ContactEnquirySchema = z.object({
  topic: z.enum([
    "general",
    "custom-cake",
    "wholesale",
    "order-help",
    "feedback",
  ]),
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(254),
  orderReference: z.string().trim().max(64).optional().default(""),
  message: z.string().trim().min(10).max(2000),
});

export class AdminService {
  private readonly products: ServerCatalogueProduct[] =
    SERVER_CATALOGUE_PRODUCTS.map((product, index) => ({
      ...product,
      shortDescription:
        product.shortDescription ??
        "100% eggless artisan creation baked fresh daily in our Varanasi kitchen.",
      craftStory:
        product.craftStory ??
        "Prepared in small batches with couverture chocolate, Madagascar vanilla, and clean-label dairy.",
      flavourNotes: product.flavourNotes
        ? [...product.flavourNotes]
        : ["100% Eggless", "Small-batch craft"],
      craftAttribute: product.craftAttribute ?? "Daily Bake",
      storageNote:
        product.storageNote ??
        "Keep refrigerated; bring to cool room temperature 15–20 minutes before serving.",
      featuredRank: product.featuredRank ?? index + 1,
      isActive: product.isActive ?? true,
      isFeatured: product.isFeatured ?? index < 4,
      media: product.media ? [...product.media] : [],
      variants: product.variants.map((v) => ({ ...v, isAvailable: true })),
    }));

  private readonly categories: ServerCatalogueCategory[] =
    SERVER_CATALOGUE_CATEGORIES.map((category) => ({ ...category }));

  private siteContent: ServerSiteContent = {
    heroSlides: SERVER_DEFAULT_SITE_CONTENT.heroSlides.map((s) => ({ ...s })),
    kitchenSection: {
      ...SERVER_DEFAULT_SITE_CONTENT.kitchenSection,
      points: [...SERVER_DEFAULT_SITE_CONTENT.kitchenSection.points],
    },
    announcementBanner: SERVER_DEFAULT_SITE_CONTENT.announcementBanner,
  };

  private readonly outlets: ServerOutletRecord[] =
    SERVER_DEFAULT_OUTLETS.map((outlet) => ({ ...outlet }));

  private readonly deliveryAreas: DeliveryAreaOption[] =
    VARANASI_DELIVERY_AREAS.map((area) => ({ ...area }));

  private readonly deliverySlots: DeliverySlotOption[] =
    DELIVERY_SLOT_OPTIONS.map((slot) => ({ ...slot }));

  private invoiceProfile: InvoiceProfile = {
    tradeName: "BAKINFY",
    legalName: "BAKINFY Artisan Bakery (Varanasi)",
    addressLine: "Varanasi, Uttar Pradesh, India",
    phone: "+91 83180 00757",
    email: "hello@bakinfy.com",
    gstin: "TBD",
    fssai: "TBD",
    invoicePrefix: "INV-BKF",
    gstPercent: 0,
  };

  private readonly quotes: AdminQuoteRecord[] = [
    {
      referenceCode: "CCQ-SAMPLE01",
      customerName: "Riya Singh",
      contact: "+91 98765 00112",
      occasion: "Wedding & Engagement",
      tiersOrWeight: "2-tier (approx. 4 kg)",
      eventDate: "18 December 2026",
      brief: "Minimalist ivory buttercream, Belgian dark chocolate sponge, gold leaf accents.",
      status: "submitted",
      quotedAmountPaise: null,
      adminNote: null,
      createdAt: "2026-11-26T10:00:00.000Z",
    },
  ];

  private hydratedFromStore = false;

  private readonly adminOtpChallenges = new Map<
    string,
    { codeHash: string; expiresAt: number; attempts: number; lastSentAt?: number }
  >();

  constructor(
    private readonly checkoutService: CheckoutService,
    private readonly controlService: AdminControlService,
    private readonly persistence: RuntimePersistenceService,
    private readonly notificationService?: NotificationService,
  ) {
    registerLiveProductsProvider(() => this.products);
    registerLiveDeliveryProvider(() => ({
      areas: this.deliveryAreas,
      slots: this.deliverySlots,
      outlets: this.outlets,
    }));
  }

  async onModuleInit() {
    await this.hydrateStore();
  }

  private async hydrateStore() {
    const parsed = await this.persistence.load<{
      products?: ServerCatalogueProduct[];
      categories?: ServerCatalogueCategory[];
      siteContent?: ServerSiteContent;
      outlets?: ServerOutletRecord[];
      deliveryAreas?: DeliveryAreaOption[];
      quotes?: AdminQuoteRecord[];
      invoiceProfile?: InvoiceProfile;
    }>("live_store", "live-store.json");

    if (!parsed) return;
    this.hydratedFromStore = true;
    if (Array.isArray(parsed.products) && parsed.products.length > 0) {
      const legacyStockUrls = new Set([
        "/images/hero-showcase.jpg",
        "/images/cat-cakes.jpg",
        "/images/cat-pastries.jpg",
        "/images/cat-tiramisu.jpg",
        "/images/cat-brownies.jpg",
        "/images/cat-custom-cakes.jpg",
      ]);
      const seedBySlug = new Map(
        SERVER_CATALOGUE_PRODUCTS.map((seed) => [seed.slug, seed]),
      );
      const legacyPriceMigrations: Record<
        string,
        Record<string, { from: number; to: number }>
      > = {
        "black-forest-cake": {
          "250 g": { from: 24900, to: 19900 },
          "500 g": { from: 49900, to: 37900 },
          "1 kg": { from: 69900, to: 74900 },
        },
        "pineapple-cake": {
          "250 g": { from: 24900, to: 19900 },
          "500 g": { from: 49900, to: 37900 },
          "1 kg": { from: 69900, to: 74900 },
        },
        "butterscotch-cake": {
          "250 g": { from: 24900, to: 19900 },
          "500 g": { from: 49900, to: 37900 },
          "1 kg": { from: 69900, to: 74900 },
        },
        "strawberry-cake": {
          "250 g": { from: 24900, to: 21900 },
          "500 g": { from: 49900, to: 39900 },
          "1 kg": { from: 69900, to: 79900 },
        },
        "fresh-fruit-cake": {
          "250 g": { from: 24900, to: 21900 },
          "500 g": { from: 49900, to: 39900 },
          "1 kg": { from: 69900, to: 79900 },
        },
        "chocolate-truffle-cake": {
          "250 g": { from: 24900, to: 21900 },
          "500 g": { from: 49900, to: 39900 },
          "1 kg": { from: 69900, to: 79900 },
        },
        "oreo-cake": {
          "250 g": { from: 24900, to: 23900 },
          "500 g": { from: 49900, to: 44900 },
          "1 kg": { from: 99900, to: 89900 },
        },
        "choco-chips-cake": {
          "250 g": { from: 24900, to: 23900 },
          "500 g": { from: 49900, to: 44900 },
          "1 kg": { from: 99900, to: 89900 },
        },
        "kitkat-cake": {
          "250 g": { from: 24900, to: 23900 },
          "500 g": { from: 49900, to: 44900 },
          "1 kg": { from: 99900, to: 89900 },
        },
        "belgian-chocolate-cake": {
          "250 g": { from: 24900, to: 23900 },
          "500 g": { from: 49900, to: 44900 },
          "1 kg": { from: 99900, to: 89900 },
        },
        "red-velvet-cake": {
          "250 g": { from: 24900, to: 23900 },
          "500 g": { from: 49900, to: 44900 },
          "1 kg": { from: 99900, to: 89900 },
        },
        "lotus-biscoff-cake": {
          "250 g": { from: 24900, to: 23900 },
          "500 g": { from: 49900, to: 44900 },
          "1 kg": { from: 99900, to: 89900 },
        },
        "belgian-chocolate-pastry": { "1 Piece": { from: 6900, to: 5900 } },
        "red-velvet-pastry": { "1 Piece": { from: 6900, to: 5900 } },
        "lotus-biscoff-pastry": { "1 Piece": { from: 6900, to: 5900 } },
        "pistachio-pastry": { "1 Piece": { from: 7900, to: 6900 } },
        "ferrero-rocher-pastry": { "1 Piece": { from: 7900, to: 6900 } },
        "kesar-falooda-pastry": { "1 Piece": { from: 7900, to: 6900 } },
      };

      const mergedProducts = parsed.products.map((saved) => {
        const seed = seedBySlug.get(saved.slug);
        const seedHasStudioSet = Boolean(
          seed?.media?.[0]?.url.startsWith("/images/products/"),
        );
        const savedOnlyLegacy =
          Array.isArray(saved.media) &&
          saved.media.length > 0 &&
          saved.media.every((m) => legacyStockUrls.has(m.url));
        const base =
          seed && seedHasStudioSet && savedOnlyLegacy
            ? { ...saved, media: seed.media }
            : saved;

        const priceRule = legacyPriceMigrations[base.slug];
        if (!priceRule || !Array.isArray(base.variants)) {
          return base;
        }
        let changed = false;
        const updatedVariants = base.variants.map((variant) => {
          const rule = priceRule[variant.label];
          if (rule && variant.amountPaise === rule.from) {
            changed = true;
            return { ...variant, amountPaise: rule.to };
          }
          return variant;
        });
        return changed ? { ...base, variants: updatedVariants } : base;
      });
      this.products.splice(0, this.products.length, ...mergedProducts);
    }
    if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
      this.categories.splice(0, this.categories.length, ...parsed.categories);
    }
    // Upgrade legacy generic cake craftStory containing "fresh seasonal fruit" on non-fruit cakes
    const LEGACY_CAKE_STORY =
      "Baked fresh and made with love — every Bakinfy cake is handcrafted 100% eggless using fine couverture chocolate, fresh seasonal fruit and velvety cream.";
    const LEGACY_CAKE_STORY_ALT =
      "Baked fresh and made with love — 100% eggless sponge layered using fine couverture chocolate, fresh seasonal fruit, and velvety cream.";
    for (const product of this.products) {
      if (
        product.categorySlug === "cakes" &&
        (product.craftStory === LEGACY_CAKE_STORY ||
          product.craftStory === LEGACY_CAKE_STORY_ALT)
      ) {
        product.craftStory = `100% eggless ${product.title.toLowerCase()}, baked fresh in our Varanasi kitchen. ${product.shortDescription}`;
      }
    }
    if (parsed.siteContent?.heroSlides && parsed.siteContent?.kitchenSection) {
      const legacyHeroMediaMap: Record<string, string> = {
        "/images/hero-showcase.jpg": "/images/hero-slide-cakes.jpg",
        "/images/cat-tiramisu.jpg": "/images/hero-slide-cheesecakes.jpg",
        "/images/cat-pastries.jpg": "/images/hero-slide-pastries.jpg",
      };
      const legacyHeroMicroLineMap: Record<string, string> = {
        "Whole Cheesecakes & Cheesecake Slices at ₹79 · Order Direct or on Zomato & Swiggy":
          "Slices ₹79 · Whole cakes from ₹249 · Order Direct or on Zomato & Swiggy",
        "Whole Cheesecakes & Slices at ₹79 · Handcrafted Daily":
          "Slices ₹79 · Whole cakes from ₹249 · Handcrafted Daily",
        "Classic ₹39–₹49 · Signature ₹59–₹69 · Exotic ₹69–₹79":
          "Classic ₹39–₹49 · Signature ₹59 · Exotic ₹69",
      };
      this.siteContent = {
        ...parsed.siteContent,
        heroSlides: parsed.siteContent.heroSlides.map((slide) => {
          const upgradedUrl = legacyHeroMediaMap[slide.mediaUrl];
          const upgradedMicro = legacyHeroMicroLineMap[slide.microLine];
          return {
            ...slide,
            ...(upgradedUrl ? { mediaUrl: upgradedUrl } : {}),
            ...(upgradedMicro ? { microLine: upgradedMicro } : {}),
          };
        }),
      };
    }
    if (Array.isArray(parsed.outlets)) {
      this.outlets.splice(0, this.outlets.length, ...parsed.outlets);
    }
    if (Array.isArray(parsed.deliveryAreas)) {
      this.deliveryAreas.splice(
        0,
        this.deliveryAreas.length,
        ...parsed.deliveryAreas,
      );
    }
    if (Array.isArray(parsed.quotes)) {
      this.quotes.splice(0, this.quotes.length, ...parsed.quotes);
    }
    if (parsed.invoiceProfile?.tradeName) {
      this.invoiceProfile = { ...this.invoiceProfile, ...parsed.invoiceProfile };
    }
  }

  private persistStore() {
    void this.persistence.save("live_store", "live-store.json", {
      products: this.products,
      categories: this.categories,
      siteContent: this.siteContent,
      outlets: this.outlets,
      deliveryAreas: this.deliveryAreas,
      quotes: this.quotes,
      invoiceProfile: this.invoiceProfile,
    });
  }

  authenticateStaff(rawInput: unknown) {
    const parsed = AdminLoginSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid login credentials",
      );
    }

    const staff = this.controlService.authenticateStaffAccount(
      parsed.data.email,
      parsed.data.passcode,
      parsed.data.totpCode,
    );

    const token = signAdminSessionToken({
      sub: staff.id,
      email: staff.email,
      name: staff.name,
      role: "admin",
      staffRole: staff.staffRole,
      aal: "aal2",
      tv: staff.tokenVersion ?? 0,
    });

    return {
      token,
      email: staff.email,
      name: staff.name,
      staffRole: staff.staffRole,
      aal: "aal2" as const,
    };
  }

  private hashAdminOtp(email: string, code: string): string {
    const secret =
      process.env.AUTH_ADMIN_SESSION_SECRET?.trim() ||
      "bakinfy_admin_local_dev_secret_not_for_production";
    return crypto
      .createHmac("sha256", secret)
      .update(`${email.trim().toLowerCase()}:${code.trim()}`)
      .digest("hex");
  }

  private async loadOtpChallenges(): Promise<
    Record<string, { codeHash: string; expiresAt: number; attempts: number; lastSentAt?: number }>
  > {
    const stored = await this.persistence.load<
      Record<string, { codeHash: string; expiresAt: number; attempts?: number; lastSentAt?: number }>
    >("admin_otp_challenges", "admin-otp-challenges.json");
    if (stored && typeof stored === "object") {
      for (const [k, v] of Object.entries(stored)) {
        if (v && typeof v.codeHash === "string" && typeof v.expiresAt === "number") {
          this.adminOtpChallenges.set(k, {
            codeHash: v.codeHash,
            expiresAt: v.expiresAt,
            attempts: typeof v.attempts === "number" ? v.attempts : 0,
            lastSentAt: typeof v.lastSentAt === "number" ? v.lastSentAt : undefined,
          });
        }
      }
    }
    const merged: Record<
      string,
      { codeHash: string; expiresAt: number; attempts: number; lastSentAt?: number }
    > = {};
    const now = Date.now();
    for (const [k, v] of this.adminOtpChallenges.entries()) {
      if (v.expiresAt >= now) {
        merged[k] = v;
      } else {
        this.adminOtpChallenges.delete(k);
      }
    }
    return merged;
  }

  async sendStaffEmailOtp(rawInput: unknown) {
    const schema = z.object({
      email: z.string().trim().email().max(254),
    });
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Please enter a valid authorized staff email address.",
      );
    }

    const staff = this.controlService.assertStaffOtpAllowed(parsed.data.email);
    const isTestProcess = process.argv.some((arg) => arg.endsWith(".test.js"));
    const resendKey = process.env.RESEND_API_KEY?.trim();

    if (!isTestProcess && resendKey) {
      const challenges = await this.loadOtpChallenges();
      const key = staff.email.toLowerCase();
      const prev = challenges[key];
      if (prev?.lastSentAt && Date.now() - prev.lastSentAt < 30_000) {
        throw new CheckoutDomainError(
          "RATE_LIMITED",
          429,
          "Please wait 30 seconds before requesting another OTP code.",
        );
      }
      const code = String(crypto.randomInt(100_000, 1_000_000));
      const entry = {
        codeHash: this.hashAdminOtp(staff.email, code),
        expiresAt: Date.now() + 10 * 60_000,
        attempts: 0,
        lastSentAt: Date.now(),
      };
      this.adminOtpChallenges.set(key, entry);
      challenges[key] = entry;
      await this.persistence.save(
        "admin_otp_challenges",
        "admin-otp-challenges.json",
        challenges,
      );

      const from = resolveResendFromEmail();
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [staff.email],
          subject: `BAKINFY Admin Login OTP: ${code}`,
          html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5ded2;border-radius:12px;"><h2 style="color:#182D71;margin:0 0 8px;">BAKINFY Admin Verification Code</h2><p style="color:#563B32;font-size:14px;line-height:1.5;">Enter this 6-digit OTP code on the Admin Sign-In page:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;color:#182D71;margin:16px 0;">${code}</p><p style="color:#6c574d;font-size:12px;">Valid for 10 minutes. Never share this code.</p></div>`,
          text: `Your BAKINFY Admin sign-in OTP is ${code}. It expires in 10 minutes.`,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new CheckoutDomainError(
          "CONFLICT",
          502,
          errJson?.message || "Unable to deliver Admin Email OTP via Resend.",
        );
      }

      return {
        sent: true,
        provider: "resend" as const,
        email: staff.email,
        message: `6-digit Admin verification code sent to ${staff.email}.`,
      };
    }

    if (!isTestProcess && getSupabaseAuthConfig()) {
      await sendSupabaseEmailOtp(staff.email);
      return {
        sent: true,
        provider: "supabase" as const,
        email: staff.email,
        message: `6-digit Admin verification code sent to ${staff.email}.`,
      };
    }

    if (!isTestProcess) {
      throw new CheckoutDomainError(
        "CONFLICT",
        503,
        "Configure RESEND_API_KEY or Supabase Auth to send Admin Email OTPs.",
      );
    }

    const code = "654321";
    this.adminOtpChallenges.set(staff.email.toLowerCase(), {
      codeHash: this.hashAdminOtp(staff.email, code),
      expiresAt: Date.now() + 10 * 60_000,
      attempts: 0,
    });

    return {
      sent: true,
      provider: "test" as const,
      email: staff.email,
      message: `6-digit Admin verification code sent to ${staff.email}.`,
    };
  }

  async verifyStaffEmailOtp(rawInput: unknown) {
    const schema = z.object({
      email: z.string().trim().email().max(254),
      code: z
        .string()
        .trim()
        .regex(/^\d{6,8}$/, "Enter the 6-digit OTP code from your email"),
    });
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Valid email and 6-digit OTP code required.",
      );
    }

    const staff = this.controlService.assertStaffOtpAllowed(parsed.data.email);
    const isTestProcess = process.argv.some((arg) => arg.endsWith(".test.js"));
    const resendKey = process.env.RESEND_API_KEY?.trim();

    if (!isTestProcess && !resendKey && getSupabaseAuthConfig()) {
      try {
        await verifySupabaseEmailOtp(staff.email, parsed.data.code);
      } catch {
        this.controlService.recordOtpFailure(staff.email, staff);
      }
    } else {
      const key = staff.email.toLowerCase();
      const challenges = isTestProcess ? null : await this.loadOtpChallenges();
      const challenge =
        challenges?.[key] ?? this.adminOtpChallenges.get(key);
      const expectedHash = this.hashAdminOtp(staff.email, parsed.data.code);
      const valid =
        challenge !== undefined &&
        challenge.expiresAt >= Date.now() &&
        challenge.codeHash.length === expectedHash.length &&
        crypto.timingSafeEqual(
          Buffer.from(challenge.codeHash, "utf8"),
          Buffer.from(expectedHash, "utf8"),
        );
      if (!valid) {
        if (challenge) {
          const nextAttempts = (challenge.attempts ?? 0) + 1;
          if (nextAttempts >= 5) {
            this.adminOtpChallenges.delete(key);
            if (challenges) delete challenges[key];
          } else {
            const updated = { ...challenge, attempts: nextAttempts };
            this.adminOtpChallenges.set(key, updated);
            if (challenges) challenges[key] = updated;
          }
          if (challenges) {
            await this.persistence.save(
              "admin_otp_challenges",
              "admin-otp-challenges.json",
              challenges,
            );
          }
        }
        this.controlService.recordOtpFailure(staff.email, staff);
      }
      this.adminOtpChallenges.delete(key);
      if (challenges) {
        delete challenges[key];
        await this.persistence.save(
          "admin_otp_challenges",
          "admin-otp-challenges.json",
          challenges,
        );
      }
    }

    const loggedInStaff = this.controlService.completeStaffOtpLogin(staff);
    const token = signAdminSessionToken({
      sub: loggedInStaff.id,
      email: loggedInStaff.email,
      name: loggedInStaff.name,
      role: "admin",
      staffRole: loggedInStaff.staffRole,
      aal: "aal2",
      tv: loggedInStaff.tokenVersion ?? 0,
    });

    return {
      token,
      email: loggedInStaff.email,
      name: loggedInStaff.name,
      staffRole: loggedInStaff.staffRole,
      aal: "aal2" as const,
    };
  }

  getOverview() {
    const orders = this.checkoutService.listOrdersForAdmin();
    const paidRevenuePaise = orders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((sum, o) => sum + o.totalPaise, 0);

    return {
      totalOrders: orders.length,
      paidRevenuePaise,
      activeProducts: this.products.length,
      pendingQuotes: this.quotes.filter(
        (q) => q.status === "submitted" || q.status === "under_review",
      ).length,
      recentOrders: orders.slice(0, 5),
    };
  }

  listProducts() {
    return this.products;
  }

  createProduct(rawInput: unknown) {
    const parsed = CreateProductSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid product payload",
      );
    }

    const slug = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (this.products.some((p) => p.slug === slug)) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "A product with this slug already exists",
      );
    }

    const created: ServerCatalogueProduct = {
      slug,
      title: parsed.data.title,
      categorySlug: parsed.data.categorySlug,
      shortDescription:
        parsed.data.shortDescription ??
        "100% eggless artisan creation baked fresh daily in our Varanasi kitchen.",
      craftStory:
        parsed.data.craftStory ??
        "Prepared in small batches with couverture chocolate, Madagascar vanilla, and clean-label dairy.",
      flavourNotes: parsed.data.flavourNotes ?? ["100% Eggless"],
      craftAttribute: parsed.data.craftAttribute ?? "Daily Bake",
      storageNote:
        parsed.data.storageNote ??
        "Keep refrigerated; bring to cool room temperature 15–20 minutes before serving.",
      isActive: parsed.data.isActive ?? true,
      isFeatured: parsed.data.isFeatured ?? false,
      media: parsed.data.media ?? [],
      variants: [
        {
          id: `${slug}-v1`,
          label: parsed.data.variantLabel,
          packDetail: parsed.data.packDetail,
          sku: `BKF-ADM-${slug.slice(0, 8).toUpperCase()}`,
          amountPaise: parsed.data.amountPaise,
          isAvailable: true,
        },
      ],
    };

    this.products.unshift(created);
    this.persistStore();
    return created;
  }

  updateProduct(slug: string, rawInput: unknown) {
    const parsed = UpdateProductSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid product update payload",
      );
    }

    const index = this.products.findIndex((p) => p.slug === slug);
    const existing = index === -1 ? undefined : this.products[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Product not found");
    }

    const updated: ServerCatalogueProduct = {
      ...existing,
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.categorySlug !== undefined
        ? { categorySlug: parsed.data.categorySlug }
        : {}),
      ...(parsed.data.shortDescription !== undefined
        ? { shortDescription: parsed.data.shortDescription }
        : {}),
      ...(parsed.data.craftStory !== undefined
        ? { craftStory: parsed.data.craftStory }
        : {}),
      ...(parsed.data.flavourNotes !== undefined
        ? { flavourNotes: [...parsed.data.flavourNotes] }
        : {}),
      ...(parsed.data.craftAttribute !== undefined
        ? { craftAttribute: parsed.data.craftAttribute }
        : {}),
      ...(parsed.data.storageNote !== undefined
        ? { storageNote: parsed.data.storageNote }
        : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.isFeatured !== undefined
        ? { isFeatured: parsed.data.isFeatured }
        : {}),
      ...(parsed.data.media !== undefined
        ? {
            media: parsed.data.media.map((m) => ({
              id: m.id,
              type: m.type,
              url: m.url,
              alt: m.alt,
              isPrimary: Boolean(m.isPrimary),
            })),
          }
        : {}),
      ...(parsed.data.variants !== undefined
        ? {
            variants: parsed.data.variants.map((v) => ({
              id: v.id,
              label: v.label,
              packDetail: v.packDetail,
              sku: v.sku,
              amountPaise: v.amountPaise,
              isAvailable: v.isAvailable ?? true,
            })),
          }
        : {}),
    };

    this.products[index] = updated;
    this.persistStore();
    return updated;
  }

  deleteProduct(slug: string, actor?: AdminSessionClaims, reason?: string) {
    const index = this.products.findIndex((p) => p.slug === slug);
    const existing = index === -1 ? undefined : this.products[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Product not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "product",
      entityKey: existing.slug,
      title: existing.title,
      actor,
      reason,
      payload: existing,
    });
    this.products.splice(index, 1);
    this.persistStore();
    return { deletedSlug: slug };
  }

  restoreProduct(payload: ServerCatalogueProduct) {
    if (!this.products.some((p) => p.slug === payload.slug)) {
      this.products.unshift(payload);
      this.persistStore();
    }
    return payload;
  }

  private buildMediaStoragePlan(filename: string, mimeType: string) {
    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Unsupported media MIME type",
      );
    }

    const safeBase = path
      .basename(filename, path.extname(filename))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);

    const storedName = `${Date.now()}-${safeBase || "media"}-${randomUUID().slice(0, 8)}.${ext}`;
    const mediaType: ServerCatalogueMediaItem["type"] = mimeType.startsWith("video/")
      ? "video"
      : "image";
    return { storedName, mediaType };
  }

  async createMediaUploadUrl(rawInput: unknown) {
    const parsed = UploadMediaMetaSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid media upload request",
      );
    }

    const { storedName, mediaType } = this.buildMediaStoragePlan(
      parsed.data.filename,
      parsed.data.mimeType,
    );
    const id = `media-${randomUUID().slice(0, 8)}`;

    const signed = await createSupabaseSignedMediaUploadUrl({
      filename: storedName,
    });
    if (signed) {
      return {
        mode: "supabase_signed" as const,
        id,
        type: mediaType,
        filename: storedName,
        signedUrl: signed.signedUrl,
        publicUrl: signed.publicUrl,
      };
    }

    return {
      mode: "server_fallback" as const,
      id,
      type: mediaType,
      filename: storedName,
    };
  }

  async uploadMediaBuffer(rawMeta: unknown, buffer: Buffer) {
    const parsed = UploadMediaMetaSchema.safeParse(rawMeta);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid media upload metadata",
      );
    }

    if (buffer.byteLength === 0 || buffer.byteLength > MAX_MEDIA_BYTES) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Media file must be between 1 byte and 25 MB",
      );
    }

    if (!matchesMediaMagicBytes(parsed.data.mimeType, buffer)) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "File contents do not match the declared image or video type.",
      );
    }

    const { storedName, mediaType } = this.buildMediaStoragePlan(
      parsed.data.filename,
      parsed.data.mimeType,
    );

    const cloudUpload = await uploadToSupabaseStorageIfConfigured({
      filename: storedName,
      mimeType: parsed.data.mimeType,
      buffer,
    });

    if (cloudUpload) {
      return {
        id: `media-${randomUUID().slice(0, 8)}`,
        type: mediaType,
        url: cloudUpload.url,
        filename: storedName,
        mimeType: parsed.data.mimeType,
        sizeBytes: buffer.byteLength,
        storageMode: cloudUpload.storageMode,
      };
    }

    const uploadsDir = this.persistence.getUploadsDir();
    mkdirSync(uploadsDir, { recursive: true });
    writeFileSync(path.join(uploadsDir, storedName), buffer);

    return {
      id: `media-${randomUUID().slice(0, 8)}`,
      type: mediaType,
      url: `/api/media/${storedName}`,
      filename: storedName,
      mimeType: parsed.data.mimeType,
      sizeBytes: buffer.byteLength,
      storageMode: "local" as const,
    };
  }

  async uploadMedia(rawInput: unknown) {
    const parsed = UploadMediaSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid media upload payload",
      );
    }

    const base64Payload = parsed.data.dataBase64.includes(",")
      ? (parsed.data.dataBase64.split(",")[1] ?? "")
      : parsed.data.dataBase64;
    const buffer = Buffer.from(base64Payload, "base64");
    return this.uploadMediaBuffer(
      {
        filename: parsed.data.filename,
        mimeType: parsed.data.mimeType,
      },
      buffer,
    );
  }

  readMediaFile(filename: string) {
    const safeFilename = path.basename(filename);
    if (safeFilename !== filename || !/^[a-zA-Z0-9._-]+$/.test(safeFilename)) {
      throw new CheckoutDomainError("VALIDATION_ERROR", 400, "Invalid media filename");
    }

    const uploadsDir = this.persistence.getUploadsDir();
    const targetPath = path.join(uploadsDir, safeFilename);
    try {
      const buffer = readFileSync(targetPath);
      const ext = path.extname(safeFilename).toLowerCase();
      return {
        buffer,
        contentType: EXT_TO_MIME[ext] ?? "application/octet-stream",
      };
    } catch {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Media file not found");
    }
  }

  async listMediaLibrary() {
    const cloudItems = await listSupabaseMediaLibrary();
    if (cloudItems.length > 0) {
      return cloudItems;
    }

    const uploadsDir = this.persistence.getUploadsDir();
    if (!existsSync(uploadsDir)) {
      return [];
    }

    return readdirSync(uploadsDir)
      .filter((name) => !name.startsWith("."))
      .sort()
      .reverse()
      .map((name) => ({
        filename: name,
        url: `/api/media/${encodeURIComponent(name)}`,
        type: /\.(mp4|webm|mov)(\?|$)/i.test(name)
          ? ("video" as const)
          : ("image" as const),
      }));
  }

  updateVariantPrice(
    slug: string,
    variantId: string,
    rawInput: unknown,
    actor?: AdminSessionClaims,
  ) {
    const parsed = UpdateVariantPriceSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Invalid amountPaise",
      );
    }

    const product = this.products.find((p) => p.slug === slug);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!variant) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Product variant not found");
    }

    const prevAmount = variant.amountPaise;
    (variant as { amountPaise: number }).amountPaise = parsed.data.amountPaise;
    this.persistStore();
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "UPDATE_VARIANT_PRICE",
      targetType: "product_variant",
      targetId: `${slug}/${variantId}`,
      severity: "critical",
      summary: `Updated variant price for ${product?.title ?? slug} (${variant.label})`,
      beforeSummary: `₹${(prevAmount / 100).toFixed(0)}`,
      afterSummary: `₹${(parsed.data.amountPaise / 100).toFixed(0)}`,
    });
    return variant;
  }

  listOrders() {
    return this.checkoutService.listOrdersForAdmin();
  }

  getOrderForAdmin(reference: string) {
    const found = this.checkoutService
      .listOrdersForAdmin()
      .find((o) => o.publicReference === reference);
    if (!found) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Order not found");
    }
    return {
      publicReference: found.publicReference,
      orderStatus: found.orderStatus,
      paymentMethod: found.paymentMethod ?? "razorpay",
      paymentStatus: found.paymentStatus,
      fulfilmentStatus: found.fulfilmentStatus,
      subtotalPaise: found.subtotalPaise,
      deliveryPaise: found.deliveryPaise,
      totalPaise: found.totalPaise,
      currency: found.currency,
      customerName: found.customerName,
      customerEmail: found.customerEmail,
      customerPhone: found.customerPhone,
      deliveryArea: found.deliveryArea,
      addressLine1: found.addressLine1,
      landmark: found.landmark,
      pincode: found.pincode,
      deliveryDate: found.deliveryDate,
      deliverySlotLabel: found.deliverySlotLabel,
      items: found.items,
      createdAt: found.createdAt,
    };
  }

  getInvoiceProfile() {
    return this.invoiceProfile;
  }

  updateInvoiceProfile(rawInput: unknown, actor?: AdminSessionClaims) {
    const schema = z.object({
      tradeName: z.string().trim().min(2).max(80).optional(),
      legalName: z.string().trim().min(2).max(120).optional(),
      addressLine: z.string().trim().min(4).max(200).optional(),
      phone: z.string().trim().min(6).max(30).optional(),
      email: z.string().trim().email().max(120).optional(),
      gstin: z.string().trim().min(2).max(30).optional(),
      fssai: z.string().trim().min(2).max(30).optional(),
      invoicePrefix: z.string().trim().min(2).max(20).optional(),
      gstPercent: z.number().min(0).max(28).optional(),
    });
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid invoice profile payload",
      );
    }
    this.invoiceProfile = {
      ...this.invoiceProfile,
      ...parsed.data,
    };
    this.persistStore();
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "UPDATE_INVOICE_PROFILE",
      targetType: "invoice_profile",
      targetId: this.invoiceProfile.invoicePrefix,
      severity: "warning",
      summary: `Updated GST/Invoice billing profile (GSTIN: ${this.invoiceProfile.gstin}, Tax: ${this.invoiceProfile.gstPercent}%).`,
    });
    return this.invoiceProfile;
  }

  markOrderCodPaid(reference: string, actor?: AdminSessionClaims) {
    const updated = this.checkoutService.markCodOrderPaidForAdmin(reference);
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "MARK_COD_ORDER_PAID",
      targetType: "customer_order",
      targetId: reference,
      severity: "info",
      summary: `Marked Cash on Delivery order ${reference} as paid (cash/UPI collected).`,
    });
    return updated;
  }

  updateOrderFulfilment(
    reference: string,
    rawInput: unknown,
    actor?: AdminSessionClaims,
  ) {
    const schema = z.object({
      fulfilmentStatus: z.enum([
        "not_started",
        "preparing",
        "ready",
        "out_for_delivery",
        "delivered",
        "picked_up",
        "cancelled",
      ]),
    });
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Invalid fulfilmentStatus",
      );
    }
    const updated = this.checkoutService.updateFulfilmentStatusForAdmin(
      reference,
      parsed.data.fulfilmentStatus,
    );
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action:
        parsed.data.fulfilmentStatus === "cancelled"
          ? "CANCEL_CUSTOMER_ORDER"
          : "UPDATE_ORDER_FULFILMENT",
      targetType: "customer_order",
      targetId: reference,
      severity:
        parsed.data.fulfilmentStatus === "cancelled" ? "critical" : "info",
      summary: `Updated customer order ${reference} fulfilment to "${parsed.data.fulfilmentStatus.replace(/_/g, " ")}"`,
    });
    return updated;
  }

  listQuotes() {
    return this.quotes;
  }

  private getOwnerAlertEmails(): string[] {
    const allowlist = (process.env.BAKINFY_ADMIN_ALLOWLIST ?? "")
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.includes("@"));
    const ownerEmails = this.controlService
      .listStaffAccounts()
      .filter((member) => member.isActive && member.staffRole === "owner")
      .map((member) => member.email);
    return [...new Set([...allowlist, ...ownerEmails])];
  }

  async submitCustomQuote(rawInput: unknown) {
    const parsed = CreateCustomQuoteSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid custom cake enquiry",
      );
    }

    const referenceCode = `CCQ-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const record: AdminQuoteRecord = {
      referenceCode,
      customerName: parsed.data.customerName,
      contact: parsed.data.contact,
      occasion: parsed.data.occasion,
      tiersOrWeight: parsed.data.tiersOrWeight,
      eventDate: parsed.data.eventDate,
      brief: parsed.data.brief,
      status: "submitted",
      quotedAmountPaise: null,
      adminNote: null,
      createdAt: new Date().toISOString(),
    };

    this.quotes.unshift(record);
    this.persistStore();

    await this.notificationService?.sendCustomQuoteSubmittedNotifications({
      referenceCode: record.referenceCode,
      customerName: record.customerName,
      contact: record.contact,
      occasion: record.occasion,
      tiersOrWeight: record.tiersOrWeight,
      eventDate: record.eventDate,
      brief: record.brief,
      notifyAdminEmails: this.getOwnerAlertEmails(),
    });

    return { quote: record };
  }

  async submitContactEnquiry(rawInput: unknown) {
    const parsed = ContactEnquirySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid contact enquiry",
      );
    }

    const referenceId = `ENQ-${randomUUID().slice(0, 8).toUpperCase()}`;

    await this.notificationService?.sendContactEnquiryNotifications({
      referenceId,
      topic: parsed.data.topic,
      name: parsed.data.name,
      contact: parsed.data.contact,
      orderReference: parsed.data.orderReference || undefined,
      message: parsed.data.message,
      notifyAdminEmails: this.getOwnerAlertEmails(),
    });

    return { referenceId };
  }

  listQuotesForCustomer(customer: { email?: string; phone?: string }) {
    const normalizedEmail = customer.email?.trim().toLowerCase() ?? "";
    const customerDigits = (customer.phone ?? "").replace(/\D/g, "").slice(-10);
    if (!normalizedEmail && customerDigits.length !== 10) return [];
    return this.quotes
      .filter((q) => {
        const contactLower = q.contact.trim().toLowerCase();
        if (normalizedEmail && contactLower === normalizedEmail) return true;
        const contactDigits = contactLower.replace(/\D/g, "").slice(-10);
        return (
          customerDigits.length === 10 &&
          contactDigits.length === 10 &&
          contactDigits === customerDigits
        );
      })
      .map((q) => ({
        referenceCode: q.referenceCode,
        occasion: q.occasion,
        tiersOrWeight: q.tiersOrWeight,
        eventDate: q.eventDate,
        status: q.status,
        quotedAmountPaise: q.quotedAmountPaise,
        adminNote: q.adminNote,
        createdAt: q.createdAt,
      }));
  }

  async updateQuote(referenceCode: string, rawInput: unknown) {
    const parsed = UpdateQuoteSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid quote update",
      );
    }

    const quote = this.quotes.find((q) => q.referenceCode === referenceCode);
    if (!quote) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Quote not found");
    }

    quote.status = parsed.data.status;
    if (parsed.data.quotedAmountPaise !== undefined) {
      quote.quotedAmountPaise = parsed.data.quotedAmountPaise;
    }
    if (parsed.data.adminNote !== undefined) {
      quote.adminNote = parsed.data.adminNote;
    }
    this.persistStore();

    await this.notificationService?.sendQuoteUpdatedNotifications({
      referenceCode: quote.referenceCode,
      customerName: quote.customerName,
      contact: quote.contact,
      occasion: quote.occasion,
      status: quote.status,
      quotedAmountPaise: quote.quotedAmountPaise,
      adminNote: quote.adminNote,
    });

    return quote;
  }

  getDeliveryConfig() {
    const activeAreas = this.deliveryAreas.filter((a) => a.isActive !== false);
    const uniqueCities = new Set(
      [
        ...activeAreas.map((a) => (a.city ?? a.label.split(",").pop() ?? "").trim()),
        ...this.outlets.filter((o) => o.isPublished).map((o) => o.city.trim()),
      ].filter(Boolean),
    );
    return {
      areas: this.deliveryAreas,
      slots: this.deliverySlots,
      outlets: this.outlets,
      expansion: {
        activePincodesCount: activeAreas.length,
        totalPincodesCount: this.deliveryAreas.length,
        citiesCount: uniqueCities.size,
        publishedOutletsCount: this.outlets.filter((o) => o.isPublished).length,
      },
    };
  }

  searchServiceability(rawQuery: string) {
    const q = rawQuery.trim().toLowerCase();
    const activeAreas = this.deliveryAreas.filter((a) => a.isActive !== false);
    const publishedOutlets = this.outlets.filter((o) => o.isPublished);
    const uniqueCities = new Set(
      [
        ...activeAreas.map((a) => (a.city ?? a.label.split(",").pop() ?? "").trim()),
        ...publishedOutlets.map((o) => o.city.trim()),
      ].filter(Boolean),
    );

    const matchingAreas = q
      ? activeAreas
          .map((area) => {
            const labelLower = area.label.toLowerCase();
            const pinLower = area.pincodePrefix.toLowerCase();
            const cityLower = (area.city ?? "").toLowerCase();
            const pinExact = pinLower === q;
            const labelStarts = !pinExact && labelLower.startsWith(q);
            const labelMatch = !pinExact && !labelStarts && labelLower.includes(q);
            const pinPrefix = !pinExact && pinLower.startsWith(q);
            const cityMatch = cityLower.includes(q);
            const score = pinExact
              ? 6
              : labelStarts
                ? 5
                : labelMatch
                  ? 4
                  : pinPrefix
                    ? 3
                    : cityMatch
                      ? 1
                      : 0;
            return { area, score };
          })
          .filter((entry) => entry.score > 0)
          .sort(
            (a, b) =>
              b.score - a.score ||
              a.area.label.localeCompare(b.area.label),
          )
          .map((entry) => entry.area)
      : activeAreas;

    const matchedCities = new Set(
      matchingAreas
        .map((a) => (a.city ?? a.label.split(",").pop() ?? "").trim().toLowerCase())
        .filter(Boolean),
    );

    const nearbyOutlets = publishedOutlets
      .map((outlet) => {
        const pinExact = q.length > 0 && outlet.pincode.toLowerCase() === q;
        const pinPrefix =
          q.length > 0 && !pinExact && outlet.pincode.toLowerCase().startsWith(q);
        const textMatch =
          q.length > 0 &&
          (outlet.name.toLowerCase().includes(q) ||
            outlet.locality.toLowerCase().includes(q) ||
            outlet.city.toLowerCase().includes(q) ||
            outlet.addressLine.toLowerCase().includes(q));
        const cityMatch =
          q.length > 0 &&
          [...matchedCities].some((c) => outlet.city.toLowerCase().includes(c));

        let score = 0;
        let matchReason = "Published Shop";
        if (!q) {
          score = 1;
          matchReason = "Published Shop";
        } else if (pinExact) {
          score = 4;
          matchReason = "In Your Pincode";
        } else if (pinPrefix) {
          score = 3;
          matchReason = "Near Your Pincode";
        } else if (textMatch || cityMatch) {
          score = 2;
          matchReason = `Nearby in ${outlet.locality}`;
        }

        return { outlet, score, matchReason };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => ({
        ...entry.outlet,
        matchReason: entry.matchReason,
      }));

    // Unified ranked location suggestions (single clean list matching Bakingo search UX)
    const suggestions = [
      ...matchingAreas.map((area) => ({
        id: `area:${area.id}`,
        mode: "delivery" as const,
        primaryLabel: area.label,
        secondaryLabel: `${area.city ? `${area.city} · ` : ""}Pincode ${area.pincodePrefix}`,
        pincode: area.pincodePrefix,
        areaId: area.id,
        deliveryFeePaise: area.deliveryFeePaise,
        freeAbovePaise: area.freeAbovePaise ?? null,
      })),
      ...nearbyOutlets.map((outlet) => ({
        id: `outlet:${outlet.id}`,
        mode: "pickup" as const,
        primaryLabel: outlet.name,
        secondaryLabel: `${outlet.locality}, ${outlet.city} · Pincode ${outlet.pincode}`,
        pincode: outlet.pincode,
        outletId: outlet.id,
        outletName: outlet.name,
        outletAddress: `${outlet.addressLine}, ${outlet.locality}`,
        hoursLabel: outlet.hoursLabel,
        mapsUrl: outlet.mapsUrl,
        outletType: outlet.outletType,
        deliveryFeePaise: 0,
      })),
    ];

    return {
      query: rawQuery.trim(),
      expansion: {
        activePincodesCount: activeAreas.length,
        citiesCount: uniqueCities.size,
        publishedOutletsCount: publishedOutlets.length,
      },
      suggestions,
      matchingAreas,
      nearbyOutlets,
      slots: this.deliverySlots,
    };
  }

  updateDeliveryAreaFee(areaId: string, rawInput: unknown) {
    const parsed = UpdateDeliveryAreaSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Invalid delivery area update",
      );
    }

    const area = this.deliveryAreas.find((a) => a.id === areaId);
    if (!area) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Delivery area not found");
    }
    if (parsed.data.deliveryFeePaise !== undefined) {
      area.deliveryFeePaise = parsed.data.deliveryFeePaise;
    }
    if (parsed.data.freeAbovePaise !== undefined) {
      area.freeAbovePaise = parsed.data.freeAbovePaise;
    }
    if (parsed.data.isActive !== undefined) {
      area.isActive = parsed.data.isActive;
    }
    if (parsed.data.city !== undefined) {
      area.city = parsed.data.city;
    }
    if (parsed.data.pincodePrefix !== undefined) {
      area.pincodePrefix = parsed.data.pincodePrefix;
    }
    if (parsed.data.servingOutletId !== undefined) {
      area.servingOutletId = parsed.data.servingOutletId;
    }
    this.persistStore();
    return area;
  }

  private readonly deliveryAreaRowSchema = z.object({
    label: z.string().trim().min(2).max(80),
    city: z.string().trim().min(2).max(80).optional(),
    pincodePrefix: z
      .string()
      .trim()
      .regex(/^\d{4,6}$/, "Valid 4–6 digit pincode required"),
    deliveryFeePaise: z.number().int().min(0).max(50_000),
    freeAbovePaise: z.number().int().min(0).max(500_000).nullable().optional(),
    isActive: z.boolean().optional(),
    servingOutletId: z.string().trim().max(80).nullable().optional(),
  });

  private buildAreaOption(data: z.infer<typeof this.deliveryAreaRowSchema>): DeliveryAreaOption {
    const baseSlug =
      data.label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "area";
    const id = this.deliveryAreas.some((a) => a.id === baseSlug)
      ? `${baseSlug}-${data.pincodePrefix}`
      : baseSlug;
    const city =
      data.city ??
      (data.label.includes(",")
        ? data.label.split(",").pop()?.trim() || "Varanasi"
        : "Varanasi");

    return {
      id,
      label: data.label,
      city,
      pincodePrefix: data.pincodePrefix,
      deliveryFeePaise: data.deliveryFeePaise,
      freeAbovePaise: data.freeAbovePaise ?? null,
      isActive: data.isActive ?? true,
      servingOutletId: data.servingOutletId ?? null,
    };
  }

  createDeliveryArea(rawInput: unknown) {
    const parsed = this.deliveryAreaRowSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid delivery area",
      );
    }
    if (
      this.deliveryAreas.some(
        (a) =>
          a.pincodePrefix === parsed.data.pincodePrefix &&
          a.label.toLowerCase() === parsed.data.label.toLowerCase(),
      )
    ) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "This locality & pincode is already configured",
      );
    }
    const created = this.buildAreaOption(parsed.data);
    this.deliveryAreas.push(created);
    this.persistStore();
    return created;
  }

  bulkImportDeliveryAreas(rawInput: unknown) {
    const bulkSchema = z.object({
      rows: z.array(z.unknown()).min(1, "Provide at least 1 row to import").max(500),
      updateExisting: z.boolean().default(true),
      dedupeByPincode: z.boolean().default(false),
    });
    const envelope = bulkSchema.safeParse(rawInput);
    if (!envelope.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        envelope.error.issues[0]?.message ?? "Invalid bulk import payload",
      );
    }

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    const errors: { row: number; reason: string }[] = [];

    for (let i = 0; i < envelope.data.rows.length; i += 1) {
      const parsed = this.deliveryAreaRowSchema.safeParse(envelope.data.rows[i]);
      if (!parsed.success) {
        errors.push({
          row: i + 1,
          reason: parsed.error.issues[0]?.message ?? "Invalid row format",
        });
        continue;
      }

      const row = parsed.data;
      const existing = this.deliveryAreas.find(
        (a) =>
          (a.pincodePrefix === row.pincodePrefix &&
            a.label.toLowerCase() === row.label.toLowerCase()) ||
          (envelope.data.dedupeByPincode && a.pincodePrefix === row.pincodePrefix),
      );

      if (existing) {
        if (!envelope.data.updateExisting) {
          skippedCount += 1;
          continue;
        }
        existing.deliveryFeePaise = row.deliveryFeePaise;
        if (row.freeAbovePaise !== undefined) {
          existing.freeAbovePaise = row.freeAbovePaise;
        }
        if (row.city !== undefined) {
          existing.city = row.city;
        }
        if (row.isActive !== undefined) {
          existing.isActive = row.isActive;
        }
        if (row.servingOutletId !== undefined) {
          existing.servingOutletId = row.servingOutletId;
        }
        updatedCount += 1;
        continue;
      }

      this.deliveryAreas.push(this.buildAreaOption(row));
      createdCount += 1;
    }

    if (createdCount > 0 || updatedCount > 0) {
      this.persistStore();
    }

    return {
      createdCount,
      updatedCount,
      skippedCount,
      errors: errors.slice(0, 25),
      totalActiveCount: this.deliveryAreas.filter((a) => a.isActive !== false).length,
    };
  }

  bulkUpdateDeliveryAreasByPincode(rawInput: unknown) {
    const schema = z.object({
      pincodePrefix: z.string().trim().regex(/^\d{4,6}$/),
      isActive: z.boolean().optional(),
      deliveryFeePaise: z.number().int().min(0).max(50_000).optional(),
    });
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Valid pincode required for group update",
      );
    }

    let matchedCount = 0;
    for (const area of this.deliveryAreas) {
      if (area.pincodePrefix !== parsed.data.pincodePrefix) continue;
      if (parsed.data.isActive !== undefined) {
        area.isActive = parsed.data.isActive;
      }
      if (parsed.data.deliveryFeePaise !== undefined) {
        area.deliveryFeePaise = parsed.data.deliveryFeePaise;
      }
      matchedCount += 1;
    }

    if (matchedCount === 0) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "No localities found for this pincode");
    }

    this.persistStore();
    return { pincodePrefix: parsed.data.pincodePrefix, updatedCount: matchedCount };
  }

  deleteDeliveryArea(
    areaId: string,
    actor?: AdminSessionClaims,
    reason?: string,
  ) {
    const index = this.deliveryAreas.findIndex((a) => a.id === areaId);
    const existing = index === -1 ? undefined : this.deliveryAreas[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Delivery area not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "delivery_area",
      entityKey: existing.id,
      title: `${existing.label} (${existing.pincodePrefix})`,
      actor,
      reason,
      payload: existing,
    });
    this.deliveryAreas.splice(index, 1);
    this.persistStore();
    return { deletedId: areaId };
  }

  restoreDeliveryArea(payload: DeliveryAreaOption) {
    if (!this.deliveryAreas.some((a) => a.id === payload.id)) {
      this.deliveryAreas.push(payload);
      this.persistStore();
    }
    return payload;
  }

  deleteQuote(
    referenceCode: string,
    actor?: AdminSessionClaims,
    reason?: string,
  ) {
    const index = this.quotes.findIndex((q) => q.referenceCode === referenceCode);
    const existing = index === -1 ? undefined : this.quotes[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Quote not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "quote",
      entityKey: existing.referenceCode,
      title: `${existing.customerName} (${existing.occasion})`,
      actor,
      reason,
      payload: existing,
    });
    this.quotes.splice(index, 1);
    return { deletedReferenceCode: referenceCode };
  }

  restoreQuote(payload: AdminQuoteRecord) {
    if (!this.quotes.some((q) => q.referenceCode === payload.referenceCode)) {
      this.quotes.unshift(payload);
    }
    return payload;
  }

  // --- Public Storefront Reads ---

  isHydratedFromStore(): boolean {
    return this.hydratedFromStore;
  }

  getPublicCatalogue() {
    const activeCategories = [...this.categories]
      .filter((c) => c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const activeProducts = this.products.filter((p) => p.isActive !== false);
    return {
      categories: activeCategories,
      products: activeProducts,
    };
  }

  getPublicProduct(slug: string) {
    const product = this.products.find(
      (p) => p.slug === slug && p.isActive !== false,
    );
    if (!product) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Product not found");
    }
    return product;
  }

  getPublicSiteContent() {
    return this.siteContent;
  }

  // --- Admin Category Management ---

  listCategories() {
    return [...this.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  createCategory(rawInput: unknown) {
    const parsed = CreateCategorySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid category payload",
      );
    }

    const slug = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (this.categories.some((c) => c.slug === slug)) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "A category with this slug already exists",
      );
    }

    const normalizedMedia = parsed.data.media?.map((m) => ({
      id: m.id,
      type: m.type,
      url: m.url,
      alt: m.alt,
      isPrimary: Boolean(m.isPrimary),
    }));
    const primaryMedia =
      normalizedMedia?.find((m) => m.isPrimary) ?? normalizedMedia?.[0] ?? null;

    const created: ServerCatalogueCategory = {
      slug,
      title: parsed.data.title,
      badge: parsed.data.badge,
      summary: parsed.data.summary,
      heroNote: parsed.data.heroNote ?? parsed.data.summary,
      imageSrc: primaryMedia?.url ?? parsed.data.imageSrc,
      imageAlt: primaryMedia?.alt || parsed.data.imageAlt || parsed.data.title,
      ...(normalizedMedia && normalizedMedia.length > 0
        ? { media: normalizedMedia }
        : {}),
      isActive: parsed.data.isActive ?? true,
      sortOrder: parsed.data.sortOrder ?? this.categories.length + 1,
    };
    this.categories.push(created);
    this.persistStore();
    return created;
  }

  updateCategory(slug: string, rawInput: unknown) {
    const parsed = UpdateCategorySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid category update",
      );
    }

    const index = this.categories.findIndex((c) => c.slug === slug);
    const existing = index === -1 ? undefined : this.categories[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Category not found");
    }

    const normalizedMedia =
      parsed.data.media !== undefined
        ? parsed.data.media.map((m) => ({
            id: m.id,
            type: m.type,
            url: m.url,
            alt: m.alt,
            isPrimary: Boolean(m.isPrimary),
          }))
        : undefined;
    const primaryMedia =
      normalizedMedia !== undefined
        ? (normalizedMedia.find((m) => m.isPrimary) ?? normalizedMedia[0] ?? null)
        : null;

    const updated: ServerCatalogueCategory = {
      ...existing,
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.badge !== undefined ? { badge: parsed.data.badge } : {}),
      ...(parsed.data.summary !== undefined
        ? { summary: parsed.data.summary }
        : {}),
      ...(parsed.data.heroNote !== undefined
        ? { heroNote: parsed.data.heroNote }
        : {}),
      ...(normalizedMedia !== undefined ? { media: normalizedMedia } : {}),
      ...(primaryMedia
        ? {
            imageSrc: primaryMedia.url,
            imageAlt:
              primaryMedia.alt || parsed.data.imageAlt || existing.imageAlt,
          }
        : {
            ...(parsed.data.imageSrc !== undefined
              ? { imageSrc: parsed.data.imageSrc }
              : {}),
            ...(parsed.data.imageAlt !== undefined
              ? { imageAlt: parsed.data.imageAlt }
              : {}),
          }),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.sortOrder !== undefined
        ? { sortOrder: parsed.data.sortOrder }
        : {}),
    };

    this.categories[index] = updated;
    this.persistStore();
    return updated;
  }

  deleteCategory(slug: string, actor?: AdminSessionClaims, reason?: string) {
    const index = this.categories.findIndex((c) => c.slug === slug);
    const existing = index === -1 ? undefined : this.categories[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Category not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "category",
      entityKey: existing.slug,
      title: existing.title,
      actor,
      reason,
      payload: existing,
    });
    this.categories.splice(index, 1);
    this.persistStore();
    return { deletedSlug: slug };
  }

  restoreCategory(payload: ServerCatalogueCategory) {
    if (!this.categories.some((c) => c.slug === payload.slug)) {
      this.categories.push(payload);
      this.persistStore();
    }
    return payload;
  }

  // --- Admin Site Content Management ---

  getSiteContent() {
    return this.siteContent;
  }

  updateSiteContent(rawInput: unknown) {
    const parsed = UpdateSiteContentSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid site content payload",
      );
    }

    this.siteContent = {
      ...this.siteContent,
      ...(parsed.data.heroSlides !== undefined
        ? { heroSlides: parsed.data.heroSlides.map((s) => ({ ...s })) }
        : {}),
      ...(parsed.data.kitchenSection !== undefined
        ? {
            kitchenSection: {
              ...parsed.data.kitchenSection,
              points: [...parsed.data.kitchenSection.points],
            },
          }
        : {}),
      ...(parsed.data.announcementBanner !== undefined
        ? { announcementBanner: parsed.data.announcementBanner }
        : {}),
    };
    this.persistStore();
    return this.siteContent;
  }

  // --- Locations / Outlets Management ---

  getPublicOutlets() {
    return this.outlets.filter((o) => o.isPublished);
  }

  listOutlets() {
    return this.outlets;
  }

  createOutlet(rawInput: unknown) {
    const parsed = CreateOutletSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid outlet payload",
      );
    }

    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const created: ServerOutletRecord = {
      id: `outlet-${randomUUID().slice(0, 8)}`,
      slug,
      ...parsed.data,
    };
    this.outlets.push(created);
    this.persistStore();
    return created;
  }

  updateOutlet(id: string, rawInput: unknown) {
    const parsed = UpdateOutletSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid outlet update",
      );
    }

    const index = this.outlets.findIndex((o) => o.id === id);
    const existing = index === -1 ? undefined : this.outlets[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Outlet not found");
    }

    const updated: ServerOutletRecord = {
      ...existing,
      ...parsed.data,
    };
    this.outlets[index] = updated;
    this.persistStore();
    return updated;
  }

  deleteOutlet(id: string, actor?: AdminSessionClaims, reason?: string) {
    const index = this.outlets.findIndex((o) => o.id === id);
    const existing = index === -1 ? undefined : this.outlets[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Outlet not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "outlet",
      entityKey: existing.id,
      title: existing.name,
      actor,
      reason,
      payload: existing,
    });
    this.outlets.splice(index, 1);
    this.persistStore();
    return { deletedId: id };
  }

  restoreOutlet(payload: ServerOutletRecord) {
    if (!this.outlets.some((o) => o.id === payload.id)) {
      this.outlets.push(payload);
      this.persistStore();
    }
    return payload;
  }
}
