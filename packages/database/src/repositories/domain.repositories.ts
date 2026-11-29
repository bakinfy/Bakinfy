import type { PrismaClient } from "@prisma/client";
import type {
  BusinessOverrideCandidate,
  JsonValue,
  PublicCategorySummary,
  PublicProductSummary,
  PublishedContentPageRecord,
  PublishedOutletSummary,
  QuantityTierCandidate,
  SalesChannel,
  VariantPriceCandidate,
} from "../types.js";

export interface CatalogueReadRepository {
  listPublicCategories(): Promise<PublicCategorySummary[]>;
  listPublicProducts(channel: SalesChannel): Promise<PublicProductSummary[]>;
  getPublicProductBySlug(
    slug: string,
    channel: SalesChannel,
  ): Promise<PublicProductSummary | null>;
}

export interface PricingReadRepository {
  getActiveBasePrice(
    variantId: string,
    channel: SalesChannel,
    at: Date,
  ): Promise<VariantPriceCandidate | null>;
  listActiveQuantityTiers(
    variantId: string,
    channel: SalesChannel,
    at: Date,
  ): Promise<QuantityTierCandidate[]>;
  getActiveBusinessOverride(
    businessAccountId: string,
    variantId: string,
    at: Date,
  ): Promise<BusinessOverrideCandidate | null>;
}

export interface LocationsReadRepository {
  listPublishedOutlets(): Promise<PublishedOutletSummary[]>;
  getPublishedOutletBySlug(slug: string): Promise<PublishedOutletSummary | null>;
}

export interface ContentReadRepository {
  getPublishedPageBySlug(slug: string): Promise<PublishedContentPageRecord | null>;
}

export function createCatalogueReadRepository(
  prisma: PrismaClient,
): CatalogueReadRepository {
  return {
    async listPublicCategories(): Promise<PublicCategorySummary[]> {
      const rows = await prisma.category.findMany({
        where: { status: "published", isVisible: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          imageUrl: true,
          sortOrder: true,
          isFeatured: true,
        },
      });
      return rows;
    },

    async listPublicProducts(channel: SalesChannel): Promise<PublicProductSummary[]> {
      const rows = await prisma.product.findMany({
        where: {
          status: "published",
          category: { status: "published", isVisible: true },
          ...(channel === "b2c" ? { isB2cVisible: true } : { isB2bVisible: true }),
        },
        orderBy: [{ createdAt: "desc" }],
        select: {
          id: true,
          categoryId: true,
          name: true,
          slug: true,
          shortDescription: true,
          isEggless: true,
          isCustomOrderOnly: true,
          category: { select: { slug: true } },
          variants: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              label: true,
              sku: true,
              weightGrams: true,
              servingsLabel: true,
              sortOrder: true,
            },
          },
        },
      });

      return rows.map((row) => ({
        id: row.id,
        categoryId: row.categoryId,
        categorySlug: row.category.slug,
        name: row.name,
        slug: row.slug,
        shortDescription: row.shortDescription,
        isEggless: row.isEggless,
        isCustomOrderOnly: row.isCustomOrderOnly,
        variants: row.variants,
      }));
    },

    async getPublicProductBySlug(
      slug: string,
      channel: SalesChannel,
    ): Promise<PublicProductSummary | null> {
      const row = await prisma.product.findFirst({
        where: {
          slug,
          status: "published",
          category: { status: "published", isVisible: true },
          ...(channel === "b2c" ? { isB2cVisible: true } : { isB2bVisible: true }),
        },
        select: {
          id: true,
          categoryId: true,
          name: true,
          slug: true,
          shortDescription: true,
          isEggless: true,
          isCustomOrderOnly: true,
          category: { select: { slug: true } },
          variants: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              label: true,
              sku: true,
              weightGrams: true,
              servingsLabel: true,
              sortOrder: true,
            },
          },
        },
      });

      if (!row) {
        return null;
      }

      return {
        id: row.id,
        categoryId: row.categoryId,
        categorySlug: row.category.slug,
        name: row.name,
        slug: row.slug,
        shortDescription: row.shortDescription,
        isEggless: row.isEggless,
        isCustomOrderOnly: row.isCustomOrderOnly,
        variants: row.variants,
      };
    },
  };
}

export function createPricingReadRepository(
  prisma: PrismaClient,
): PricingReadRepository {
  return {
    async getActiveBasePrice(
      variantId: string,
      channel: SalesChannel,
      at: Date,
    ): Promise<VariantPriceCandidate | null> {
      const row = await prisma.variantPrice.findFirst({
        where: {
          variantId,
          isActive: true,
          AND: [
            { OR: [{ validFrom: null }, { validFrom: { lte: at } }] },
            { OR: [{ validTo: null }, { validTo: { gt: at } }] },
          ],
          priceList: {
            channel,
            currency: "INR",
            isActive: true,
            AND: [
              { OR: [{ validFrom: null }, { validFrom: { lte: at } }] },
              { OR: [{ validTo: null }, { validTo: { gt: at } }] },
            ],
          },
        },
        select: {
          amountPaise: true,
          validFrom: true,
          validTo: true,
        },
      });
      return row;
    },

    async listActiveQuantityTiers(
      variantId: string,
      channel: SalesChannel,
      at: Date,
    ): Promise<QuantityTierCandidate[]> {
      return prisma.quantityPriceTier.findMany({
        where: {
          variantId,
          isActive: true,
          AND: [
            { OR: [{ validFrom: null }, { validFrom: { lte: at } }] },
            { OR: [{ validTo: null }, { validTo: { gt: at } }] },
          ],
          priceList: {
            channel,
            currency: "INR",
            isActive: true,
            AND: [
              { OR: [{ validFrom: null }, { validFrom: { lte: at } }] },
              { OR: [{ validTo: null }, { validTo: { gt: at } }] },
            ],
          },
        },
        orderBy: { minQuantity: "asc" },
        select: {
          minQuantity: true,
          maxQuantity: true,
          amountPaise: true,
          validFrom: true,
          validTo: true,
        },
      });
    },

    async getActiveBusinessOverride(
      businessAccountId: string,
      variantId: string,
      at: Date,
    ): Promise<BusinessOverrideCandidate | null> {
      return prisma.businessPriceOverride.findFirst({
        where: {
          businessAccountId,
          variantId,
          isActive: true,
          AND: [
            { OR: [{ validFrom: null }, { validFrom: { lte: at } }] },
            { OR: [{ validTo: null }, { validTo: { gt: at } }] },
          ],
        },
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          amountPaise: true,
          reason: true,
          validFrom: true,
          validTo: true,
        },
      });
    },
  };
}

export function createLocationsReadRepository(
  prisma: PrismaClient,
): LocationsReadRepository {
  return {
    async listPublishedOutlets(): Promise<PublishedOutletSummary[]> {
      return prisma.outlet.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
        select: {
          id: true,
          slug: true,
          displayName: true,
          outletType: true,
          shortDescription: true,
          addressLine1: true,
          city: true,
          state: true,
          postalCode: true,
          publicPhone: true,
          publicEmail: true,
          isFeatured: true,
        },
      });
    },

    async getPublishedOutletBySlug(
      slug: string,
    ): Promise<PublishedOutletSummary | null> {
      return prisma.outlet.findFirst({
        where: { slug, status: "published" },
        select: {
          id: true,
          slug: true,
          displayName: true,
          outletType: true,
          shortDescription: true,
          addressLine1: true,
          city: true,
          state: true,
          postalCode: true,
          publicPhone: true,
          publicEmail: true,
          isFeatured: true,
        },
      });
    },
  };
}

export function createContentReadRepository(
  prisma: PrismaClient,
): ContentReadRepository {
  return {
    async getPublishedPageBySlug(
      slug: string,
    ): Promise<PublishedContentPageRecord | null> {
      const row = await prisma.contentPage.findFirst({
        where: { slug, status: "published" },
        select: {
          id: true,
          slug: true,
          title: true,
          bodyJson: true,
          seoTitle: true,
          seoDescription: true,
          publishedAt: true,
        },
      });

      if (!row) {
        return null;
      }

      return {
        ...row,
        bodyJson: row.bodyJson as JsonValue,
      };
    },
  };
}
