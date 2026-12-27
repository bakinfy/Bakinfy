import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { AdminService } from "../admin/admin.service.js";
import type { AdminSessionClaims } from "../admin/admin-auth.js";
import { AdminControlService } from "../admin/admin-control.service.js";
import {
  hashPasscode,
  isHashedPasscode,
  LoginAttemptGuard,
  type LockoutRecord,
  verifyPasscode,
} from "../admin/security.utils.js";
import {
  CheckoutDomainError,
  CheckoutService,
} from "../checkout/checkout.service.js";
import { RuntimePersistenceService } from "../persistence/runtime-persistence.service.js";
import {
  signPartnerSessionToken,
  type PartnerSessionClaims,
} from "./partner-auth.js";

function seedPartnerPasscode(envVarName?: string): string {
  const configured = envVarName ? process.env[envVarName]?.trim() : undefined;
  if (configured && configured.length >= 6) {
    return hashPasscode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    return hashPasscode(randomBytes(32).toString("hex"));
  }
  return hashPasscode("BakinfyPartner#2026");
}

export type PartnerApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type PartnerDispatchStatus =
  | "ordered"
  | "baking"
  | "dispatched"
  | "delivered_to_shop"
  | "received_by_shop";

export type PartnerBusinessType =
  | "Franchise Outlet"
  | "Café / Restaurant"
  | "Retail Stockist";

export type PartnerPaymentTerms = "prepaid" | "cod" | "credit";

export type PartnerChillerStatus =
  | "own_chiller"
  | "need_company_chiller"
  | "not_required";

export interface PartnerQuantitySlab {
  id: string;
  label: string;
  minUnits: number;
  discountPercent: number;
}

export interface PartnerCommercialConfig {
  minOrderAmountPaise: number;
  minOrderUnits: number;
  typeMarginPercents: Record<PartnerBusinessType, number>;
  quantitySlabs: PartnerQuantitySlab[];
  franchiseFeeText: string;
  chillerDepositText: string;
  dailyCutoffLabel: string;
  returnPolicyText: string;
  updatedAt: string;
}

export interface PartnerAccountRecord {
  id: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  whatsappPhone?: string;
  addressLine?: string;
  pincode?: string;
  googleMapsUrl?: string;
  chillerStatus?: PartnerChillerStatus;
  gstin?: string;
  fssai?: string;
  locality: string;
  city: string;
  businessType: PartnerBusinessType;
  monthlyVolumeNote: string;
  status: PartnerApprovalStatus;
  hidePrices: boolean;
  discountPercent: number;
  negotiatedDiscountPercent?: number | null;
  paymentTerms?: PartnerPaymentTerms;
  passcodeHashOrDev: string;
  tokenVersion?: number;
  createdAt: string;
}

export interface PartnerOrderLine {
  slug: string;
  productTitle: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  quantity: number;
  retailUnitPricePaise?: number | null;
  discountPercentApplied?: number;
  unitPricePaise: number | null;
}

export interface PartnerDispatchOrder {
  referenceCode: string;
  partnerId: string;
  shopName: string;
  locality: string;
  requestedDispatchDate: string;
  note: string;
  dispatchStatus: PartnerDispatchStatus;
  paymentStatus: "pending" | "paid";
  adminBilledPaise: number | null;
  expectedBillPaise?: number | null;
  paymentReference?: string | null;
  paymentNote?: string | null;
  paymentVerifiedBy?: string | null;
  hidePricesForPartner: boolean;
  items: PartnerOrderLine[];
  createdAt: string;
}

export interface PartnerDailyStockLog {
  id: string;
  partnerId: string;
  shopName: string;
  dateLabel: string;
  soldUnits: number;
  remainingUnits: number;
  wastageUnits: number;
  note: string;
  createdAt: string;
}

const SafeOptionalHttpUrlSchema = z
  .string()
  .trim()
  .max(600)
  .optional()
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
    { message: "Google Maps link must start with https:// or http://" },
  );

const PartnerApplySchema = z.object({
  shopName: z.string().trim().min(2).max(120),
  ownerName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(8).max(20),
  whatsappPhone: z.string().trim().max(20).optional(),
  addressLine: z.string().trim().max(240).optional(),
  pincode: z.string().trim().max(10).optional(),
  googleMapsUrl: SafeOptionalHttpUrlSchema,
  chillerStatus: z
    .enum(["own_chiller", "need_company_chiller", "not_required"])
    .optional(),
  gstin: z.string().trim().max(24).optional(),
  fssai: z.string().trim().max(24).optional(),
  locality: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(80).default("Varanasi"),
  businessType: z.enum([
    "Franchise Outlet",
    "Café / Restaurant",
    "Retail Stockist",
  ]),
  monthlyVolumeNote: z.string().trim().max(300).default(""),
});

const PartnerLoginSchema = z.object({
  email: z.string().trim().email(),
  passcode: z.string().trim().min(4),
});

const CreatePartnerOrderSchema = z.object({
  requestedDispatchDate: z.string().trim().min(2).max(60),
  note: z.string().trim().max(300).optional(),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(2).max(120),
        variantId: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(500),
      }),
    )
    .min(1)
    .max(50),
});

const SubmitStockLogSchema = z.object({
  dateLabel: z.string().trim().min(2).max(40),
  soldUnits: z.number().int().min(0).max(5000),
  remainingUnits: z.number().int().min(0).max(5000),
  wastageUnits: z.number().int().min(0).max(5000),
  note: z.string().trim().max(240).optional(),
});

const AdminUpdatePartnerSchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "suspended"]).optional(),
  hidePrices: z.boolean().optional(),
  discountPercent: z.number().int().min(0).max(60).optional(),
  negotiatedDiscountPercent: z.number().int().min(0).max(60).nullable().optional(),
  paymentTerms: z.enum(["prepaid", "cod", "credit"]).optional(),
  googleMapsUrl: SafeOptionalHttpUrlSchema,
  passcode: z.string().trim().min(6).max(64).optional(),
});

const QuantitySlabSchema = z.object({
  id: z.string().trim().min(1).max(40),
  label: z.string().trim().min(2).max(80),
  minUnits: z.number().int().min(1).max(5000),
  discountPercent: z.number().int().min(0).max(60),
});

const UpdateCommercialConfigSchema = z.object({
  minOrderAmountPaise: z.number().int().min(0).max(10_000_000).optional(),
  minOrderUnits: z.number().int().min(0).max(1000).optional(),
  typeMarginPercents: z
    .object({
      "Franchise Outlet": z.number().int().min(0).max(60),
      "Café / Restaurant": z.number().int().min(0).max(60),
      "Retail Stockist": z.number().int().min(0).max(60),
    })
    .optional(),
  quantitySlabs: z.array(QuantitySlabSchema).max(12).optional(),
  franchiseFeeText: z.string().trim().min(2).max(240).optional(),
  chillerDepositText: z.string().trim().min(2).max(240).optional(),
  dailyCutoffLabel: z.string().trim().min(2).max(240).optional(),
  returnPolicyText: z.string().trim().min(2).max(400).optional(),
});

const AdminUpdatePartnerOrderSchema = z.object({
  dispatchStatus: z
    .enum([
      "ordered",
      "baking",
      "dispatched",
      "delivered_to_shop",
      "received_by_shop",
    ])
    .optional(),
  paymentStatus: z.enum(["pending", "paid"]).optional(),
  adminBilledPaise: z.number().int().min(0).max(50_000_000).nullable().optional(),
  paymentReference: z.string().trim().max(120).optional(),
  paymentNote: z.string().trim().max(240).optional(),
});

export class PartnersService {
  private readonly partners: PartnerAccountRecord[] = [
    {
      id: "ptr-lanka-cafe",
      shopName: "Lanka Heritage Café",
      ownerName: "Aarav Mishra",
      email: "partner@bakinfy.com",
      phone: "+91 83180 00757",
      whatsappPhone: "+91 83180 00757",
      addressLine: "Shop 14, Lanka Road, Varanasi",
      pincode: "221005",
      googleMapsUrl: "https://maps.google.com/?q=Lanka+Varanasi",
      chillerStatus: "own_chiller",
      locality: "Lanka",
      city: "Varanasi",
      businessType: "Café / Restaurant",
      monthlyVolumeNote: "Daily pastries, brownies & tiramisu jars",
      status:
        process.env.NODE_ENV === "production" &&
        !process.env.PARTNER_DEMO_PASSCODE?.trim()
          ? "suspended"
          : "approved",
      hidePrices: false,
      discountPercent: 20,
      negotiatedDiscountPercent: null,
      paymentTerms: "cod",
      passcodeHashOrDev: seedPartnerPasscode("PARTNER_DEMO_PASSCODE"),
      tokenVersion: 0,
      createdAt: "2026-11-26T09:00:00.000Z",
    },
    {
      id: "ptr-sigra-mart",
      shopName: "Sigra Sweet & Bakery Point",
      ownerName: "Neha Tiwari",
      email: "sigra.partner@example.com",
      phone: "+91 98765 44321",
      whatsappPhone: "+91 98765 44321",
      addressLine: "Main Sigra Crossing, Varanasi",
      pincode: "221010",
      googleMapsUrl: "https://maps.google.com/?q=Sigra+Varanasi",
      chillerStatus: "need_company_chiller",
      locality: "Sigra",
      city: "Varanasi",
      businessType: "Franchise Outlet",
      monthlyVolumeNote: "Interested in full BAKINFY franchise counter",
      status: "pending",
      hidePrices: true,
      discountPercent: 20,
      negotiatedDiscountPercent: null,
      paymentTerms: "prepaid",
      passcodeHashOrDev: seedPartnerPasscode(),
      tokenVersion: 0,
      createdAt: "2026-11-27T11:30:00.000Z",
    },
  ];

  private readonly orders: PartnerDispatchOrder[] = [
    {
      referenceCode: "PTR-1001",
      partnerId: "ptr-lanka-cafe",
      shopName: "Lanka Heritage Café",
      locality: "Lanka",
      requestedDispatchDate: "Morning Batch (7:00 AM)",
      note: "Pack in chilled crates",
      dispatchStatus: "dispatched",
      paymentStatus: "pending",
      adminBilledPaise: null,
      hidePricesForPartner: false,
      items: [
        {
          slug: "black-forest-pastry",
          productTitle: "Black Forest Pastry",
          variantId: "black-forest-pastry-pc",
          variantLabel: "1 Piece",
          sku: "BKF-PS-BLAFORPA-1P",
          quantity: 10,
          unitPricePaise: null,
        },
        {
          slug: "belgian-chocolate-pastry",
          productTitle: "Belgian Chocolate Pastry",
          variantId: "belgian-chocolate-pastry-pc",
          variantLabel: "1 Piece",
          sku: "BKF-PS-BELCHOPA-1P",
          quantity: 6,
          unitPricePaise: null,
        },
      ],
      createdAt: "2026-11-27T05:30:00.000Z",
    },
  ];

  private readonly stockLogs: PartnerDailyStockLog[] = [];
  private readonly loginGuard = new LoginAttemptGuard(5, 15 * 60 * 1000);
  private commercialConfig: PartnerCommercialConfig = {
    minOrderAmountPaise: 0,
    minOrderUnits: 0,
    typeMarginPercents: {
      "Franchise Outlet": 20,
      "Café / Restaurant": 20,
      "Retail Stockist": 20,
    },
    quantitySlabs: [],
    franchiseFeeText: "TBD — Confirmed after territory & outlet inspection",
    chillerDepositText:
      "TBD — Company chiller placement / security deposit terms confirmed on approval",
    dailyCutoffLabel:
      "TBD — Daily order cutoff & morning dispatch schedule confirmed with Central Kitchen",
    returnPolicyText:
      "TBD — Unsold / fresh batch replacement terms confirmed in partner agreement",
    updatedAt: "2026-11-28T00:00:00.000Z",
  };

  constructor(
    private readonly adminService: AdminService,
    private readonly checkoutService: CheckoutService,
    private readonly controlService: AdminControlService,
    private readonly persistence: RuntimePersistenceService,
  ) {}

  async onModuleInit() {
    await this.hydrateStore();
  }

  private async hydrateStore() {
    const parsed = await this.persistence.load<{
      partners?: PartnerAccountRecord[];
      orders?: PartnerDispatchOrder[];
      stockLogs?: PartnerDailyStockLog[];
      commercialConfig?: Partial<PartnerCommercialConfig>;
      loginLockouts?: Record<string, LockoutRecord>;
    }>("partner_store", "partner-store.json");

    if (!parsed) return;
    if (Array.isArray(parsed.partners) && parsed.partners.length > 0) {
      this.partners.splice(0, this.partners.length, ...parsed.partners);
    }
    if (Array.isArray(parsed.orders)) {
      this.orders.splice(0, this.orders.length, ...parsed.orders);
    }
    if (Array.isArray(parsed.stockLogs)) {
      this.stockLogs.splice(0, this.stockLogs.length, ...parsed.stockLogs);
    }
    if (parsed.commercialConfig) {
      this.commercialConfig = {
        ...this.commercialConfig,
        ...parsed.commercialConfig,
        typeMarginPercents: {
          ...this.commercialConfig.typeMarginPercents,
          ...(parsed.commercialConfig.typeMarginPercents ?? {}),
        },
        quantitySlabs: Array.isArray(parsed.commercialConfig.quantitySlabs)
          ? parsed.commercialConfig.quantitySlabs
          : this.commercialConfig.quantitySlabs,
      };
    }
    this.loginGuard.importRecords(parsed.loginLockouts);
  }

  private persistStore() {
    void this.persistence.save("partner_store", "partner-store.json", {
      partners: this.partners,
      orders: this.orders,
      stockLogs: this.stockLogs,
      commercialConfig: this.commercialConfig,
      loginLockouts: this.loginGuard.exportRecords(),
    });
  }

  /**
   * Confirmed B2B price precedence (AGENTS.md):
   * active negotiated override > applicable quantity tier > base wholesale.
   * Discounts never stack across sources.
   */
  resolveEffectiveDiscount(
    partner: PartnerAccountRecord,
    totalOrderUnits = 1,
  ): {
    discountPercent: number;
    source: "negotiated_override" | "quantity_tier" | "base_wholesale";
    appliedLabel: string;
  } {
    if (
      typeof partner.negotiatedDiscountPercent === "number" &&
      Number.isFinite(partner.negotiatedDiscountPercent)
    ) {
      return {
        discountPercent: partner.negotiatedDiscountPercent,
        source: "negotiated_override",
        appliedLabel: `Negotiated Rate (${partner.negotiatedDiscountPercent}% off)`,
      };
    }

    const qualifyingSlabs = [...this.commercialConfig.quantitySlabs]
      .filter((s) => totalOrderUnits >= s.minUnits)
      .sort((a, b) => b.minUnits - a.minUnits);
    const bestSlab = qualifyingSlabs[0];
    if (bestSlab) {
      return {
        discountPercent: bestSlab.discountPercent,
        source: "quantity_tier",
        appliedLabel: `${bestSlab.label} (${bestSlab.discountPercent}% off)`,
      };
    }

    const typeBase =
      this.commercialConfig.typeMarginPercents[partner.businessType];
    const basePct =
      typeof typeBase === "number" ? typeBase : partner.discountPercent;
    return {
      discountPercent: basePct,
      source: "base_wholesale",
      appliedLabel: `${partner.businessType} Base (${basePct}% off)`,
    };
  }

  getPublicPartnerProgram() {
    return {
      whatsappNumber: "+91 83180 00757",
      whatsappHref: "https://wa.me/918318000757",
      phoneDisplay: "+91 83180 00757",
      phoneHref: "tel:+918318000757",
      commercialConfig: this.commercialConfig,
    };
  }

  private requireApprovedPartner(
    partnerId: string,
    claimTokenVersion?: number,
  ): PartnerAccountRecord {
    const partner = this.partners.find((p) => p.id === partnerId);
    if (!partner) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner account not found");
    }
    if (partner.status !== "approved") {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "Partner account is not approved. Contact BAKINFY Central Kitchen.",
      );
    }
    if (
      claimTokenVersion !== undefined &&
      claimTokenVersion !== (partner.tokenVersion ?? 0)
    ) {
      throw new CheckoutDomainError(
        "UNAUTHENTICATED",
        401,
        "Partner session has been revoked. Please sign in again.",
      );
    }
    return partner;
  }

  assertPartnerSessionActive(claims: PartnerSessionClaims): void {
    this.requireApprovedPartner(claims.partnerId, claims.tv ?? 0);
  }

  revokePartnerSessions(claims: PartnerSessionClaims): void {
    const partner = this.partners.find((p) => p.id === claims.partnerId);
    if (!partner) return;
    partner.tokenVersion = (partner.tokenVersion ?? 0) + 1;
    this.persistStore();
  }

  // --- Public Application (No Prices, No Login Issued) ---

  applyForPartner(rawInput: unknown) {
    const parsed = PartnerApplySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid partner application",
      );
    }

    const email = parsed.data.email.toLowerCase();
    if (this.partners.some((p) => p.email.toLowerCase() === email)) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "Unable to submit application with this email. Contact BAKINFY Central Kitchen for assistance.",
      );
    }

    const baseTypeMargin =
      this.commercialConfig.typeMarginPercents[parsed.data.businessType] ?? 20;

    const created: PartnerAccountRecord = {
      id: `ptr-${randomUUID().slice(0, 8)}`,
      shopName: parsed.data.shopName,
      ownerName: parsed.data.ownerName,
      email,
      phone: parsed.data.phone,
      whatsappPhone: parsed.data.whatsappPhone?.trim() || parsed.data.phone,
      addressLine: parsed.data.addressLine?.trim() || "",
      pincode: parsed.data.pincode?.trim() || "",
      googleMapsUrl: parsed.data.googleMapsUrl?.trim() || "",
      chillerStatus: parsed.data.chillerStatus ?? "own_chiller",
      gstin: parsed.data.gstin?.trim().toUpperCase() || "",
      fssai: parsed.data.fssai?.trim() || "",
      locality: parsed.data.locality,
      city: parsed.data.city,
      businessType: parsed.data.businessType,
      monthlyVolumeNote: parsed.data.monthlyVolumeNote,
      status: "pending",
      hidePrices: true,
      discountPercent: baseTypeMargin,
      negotiatedDiscountPercent: null,
      paymentTerms: "prepaid",
      passcodeHashOrDev: `Pending-${randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };

    this.partners.unshift(created);
    this.persistStore();

    return {
      applicationId: created.id,
      shopName: created.shopName,
      status: "pending" as const,
      message:
        "Application received. BAKINFY Central Kitchen will verify your shop and activate your login.",
    };
  }

  // --- Approved Partner Auth & Portal ---

  authenticatePartner(rawInput: unknown) {
    const parsed = PartnerLoginSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Valid email and passcode required",
      );
    }

    const email = parsed.data.email.toLowerCase();
    const lock = this.loginGuard.assertNotLocked(email);
    if (lock.locked) {
      throw new CheckoutDomainError(
        "RATE_LIMITED",
        429,
        `Too many failed attempts. Partner login locked for ${lock.retryAfterMinutes} minute(s).`,
      );
    }

    const partner = this.partners.find((p) => p.email.toLowerCase() === email);
    const validPass = partner
      ? verifyPasscode(parsed.data.passcode, partner.passcodeHashOrDev)
      : false;

    if (!partner || !validPass) {
      const failState = this.loginGuard.recordFailure(email);
      this.persistStore();
      if (failState.lockedNow) {
        this.controlService.recordAudit({
          actorEmail: email,
          actorRole: "partner",
          action: "PARTNER_BRUTE_FORCE_LOCKOUT",
          targetType: "partner_auth",
          targetId: email,
          severity: "critical",
          summary: `Locked partner login ${email} after ${failState.failures} consecutive failed attempts.`,
        });
        throw new CheckoutDomainError(
          "RATE_LIMITED",
          429,
          "Too many failed attempts. Partner login locked for 15 minutes.",
        );
      }
      throw new CheckoutDomainError(
        "FORBIDDEN",
        401,
        "Invalid partner email or passcode",
      );
    }

    if (partner.status !== "approved") {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        partner.status === "pending"
          ? "Your application is still pending Admin verification."
          : "This partner account is currently suspended.",
      );
    }

    this.loginGuard.clear(email);
    if (!isHashedPasscode(partner.passcodeHashOrDev)) {
      partner.passcodeHashOrDev = hashPasscode(parsed.data.passcode);
      this.persistStore();
    }

    const token = signPartnerSessionToken({
      sub: partner.id,
      partnerId: partner.id,
      email: partner.email,
      shopName: partner.shopName,
      role: "partner",
      tv: partner.tokenVersion ?? 0,
    });

    return {
      token,
      partner: {
        id: partner.id,
        shopName: partner.shopName,
        ownerName: partner.ownerName,
        locality: partner.locality,
        businessType: partner.businessType,
        hidePrices: partner.hidePrices,
        discountPercent: partner.discountPercent,
      },
    };
  }

  getPartnerPortalData(partnerId: string) {
    const partner = this.requireApprovedPartner(partnerId);
    const { categories, products } = this.adminService.getPublicCatalogue();
    const resolvedBase = this.resolveEffectiveDiscount(partner, 1);

    const catalogueForPartner = products.map((product) => ({
      slug: product.slug,
      title: product.title,
      categorySlug: product.categorySlug,
      variants: product.variants.map((v) => {
        const discountedPaise =
          resolvedBase.discountPercent > 0
            ? Math.round(
                v.amountPaise * (1 - resolvedBase.discountPercent / 100),
              )
            : v.amountPaise;
        return {
          id: v.id,
          label: v.label,
          packDetail: v.packDetail,
          sku: v.sku,
          retailUnitPricePaise: partner.hidePrices ? null : v.amountPaise,
          unitPricePaise: partner.hidePrices ? null : discountedPaise,
        };
      }),
    }));

    const myOrders = this.orders
      .filter((o) => o.partnerId === partner.id)
      .map((o) => ({
        ...o,
        adminBilledPaise: partner.hidePrices ? null : o.adminBilledPaise,
        items: o.items.map((item) => ({
          ...item,
          retailUnitPricePaise: partner.hidePrices
            ? null
            : (item.retailUnitPricePaise ?? null),
          unitPricePaise: partner.hidePrices ? null : item.unitPricePaise,
        })),
      }));

    const myLogs = this.stockLogs.filter((l) => l.partnerId === partner.id);

    return {
      partner: {
        id: partner.id,
        shopName: partner.shopName,
        ownerName: partner.ownerName,
        phone: partner.phone,
        whatsappPhone: partner.whatsappPhone ?? partner.phone,
        addressLine: partner.addressLine ?? "",
        pincode: partner.pincode ?? "",
        googleMapsUrl: partner.googleMapsUrl ?? "",
        chillerStatus: partner.chillerStatus ?? "own_chiller",
        locality: partner.locality,
        city: partner.city,
        businessType: partner.businessType,
        hidePrices: partner.hidePrices,
        discountPercent: resolvedBase.discountPercent,
        discountSource: resolvedBase.source,
        discountLabel: resolvedBase.appliedLabel,
        negotiatedDiscountPercent: partner.negotiatedDiscountPercent ?? null,
        paymentTerms: partner.paymentTerms ?? "cod",
      },
      commercialConfig: this.commercialConfig,
      categories: categories.map((c) => ({ slug: c.slug, title: c.title })),
      products: catalogueForPartner,
      orders: myOrders,
      stockLogs: myLogs,
    };
  }

  createPartnerOrder(partnerId: string, rawInput: unknown) {
    const partner = this.requireApprovedPartner(partnerId);
    const parsed = CreatePartnerOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid stock indent payload",
      );
    }

    const totalOrderUnits = parsed.data.items.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    if (
      this.commercialConfig.minOrderUnits > 0 &&
      totalOrderUnits < this.commercialConfig.minOrderUnits
    ) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        `Minimum wholesale order quantity is ${this.commercialConfig.minOrderUnits} units (currently ${totalOrderUnits}).`,
      );
    }

    const effective = this.resolveEffectiveDiscount(partner, totalOrderUnits);
    const { products } = this.adminService.getPublicCatalogue();
    const lines: PartnerOrderLine[] = [];
    let computedTotal = 0;

    for (const reqItem of parsed.data.items) {
      const product = products.find((p) => p.slug === reqItem.slug);
      const variant = product?.variants.find((v) => v.id === reqItem.variantId);
      if (!product || !variant) {
        throw new CheckoutDomainError(
          "NOT_FOUND",
          404,
          `Product variant '${reqItem.slug}' not found`,
        );
      }

      const ratePaise =
        effective.discountPercent > 0
          ? Math.round(variant.amountPaise * (1 - effective.discountPercent / 100))
          : variant.amountPaise;
      computedTotal += ratePaise * reqItem.quantity;

      lines.push({
        slug: product.slug,
        productTitle: product.title,
        variantId: variant.id,
        variantLabel: variant.label,
        sku: variant.sku,
        quantity: reqItem.quantity,
        retailUnitPricePaise: partner.hidePrices ? null : variant.amountPaise,
        discountPercentApplied: effective.discountPercent,
        unitPricePaise: partner.hidePrices ? null : ratePaise,
      });
    }

    if (
      this.commercialConfig.minOrderAmountPaise > 0 &&
      computedTotal < this.commercialConfig.minOrderAmountPaise
    ) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        `Minimum wholesale order value is ₹${Math.round(this.commercialConfig.minOrderAmountPaise / 100)}.`,
      );
    }

    const order: PartnerDispatchOrder = {
      referenceCode: `PTR-${randomBytes(4).toString("hex").toUpperCase()}`,
      partnerId: partner.id,
      shopName: partner.shopName,
      locality: partner.locality,
      requestedDispatchDate: parsed.data.requestedDispatchDate,
      note: parsed.data.note ?? "",
      dispatchStatus: "ordered",
      paymentStatus: "pending",
      adminBilledPaise: partner.hidePrices ? null : computedTotal,
      expectedBillPaise: computedTotal,
      paymentReference: null,
      paymentNote: null,
      paymentVerifiedBy: null,
      hidePricesForPartner: partner.hidePrices,
      items: lines,
      createdAt: new Date().toISOString(),
    };

    this.orders.unshift(order);
    this.persistStore();
    return order;
  }

  confirmOrderReceived(partnerId: string, referenceCode: string) {
    this.requireApprovedPartner(partnerId);
    const order = this.orders.find(
      (o) => o.referenceCode === referenceCode && o.partnerId === partnerId,
    );
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner order not found");
    }
    order.dispatchStatus = "received_by_shop";
    this.persistStore();
    return order;
  }

  submitDailyStockLog(partnerId: string, rawInput: unknown) {
    const partner = this.requireApprovedPartner(partnerId);
    const parsed = SubmitStockLogSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid stock log",
      );
    }

    const entry: PartnerDailyStockLog = {
      id: `log-${randomUUID().slice(0, 8)}`,
      partnerId: partner.id,
      shopName: partner.shopName,
      dateLabel: parsed.data.dateLabel,
      soldUnits: parsed.data.soldUnits,
      remainingUnits: parsed.data.remainingUnits,
      wastageUnits: parsed.data.wastageUnits,
      note: parsed.data.note ?? "",
      createdAt: new Date().toISOString(),
    };
    this.stockLogs.unshift(entry);
    this.persistStore();
    return entry;
  }

  // --- Admin Factory Control Tower ---

  getAdminFactoryOverview() {
    const onlineOrders = this.checkoutService.listOrdersForAdmin();
    const onlineUnits = onlineOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0,
    );
    const partnerUnits = this.orders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0,
    );

    return {
      summary: {
        onlineOrdersCount: onlineOrders.length,
        onlineUnitsCount: onlineUnits,
        partnerOrdersCount: this.orders.length,
        partnerUnitsCount: partnerUnits,
        approvedPartnersCount: this.partners.filter((p) => p.status === "approved")
          .length,
        pendingApplicationsCount: this.partners.filter(
          (p) => p.status === "pending",
        ).length,
      },
      commercialConfig: this.commercialConfig,
      partners: this.partners.map((p) => {
        const resolved = this.resolveEffectiveDiscount(p, 1);
        return {
          id: p.id,
          shopName: p.shopName,
          ownerName: p.ownerName,
          email: p.email,
          phone: p.phone,
          whatsappPhone: p.whatsappPhone ?? p.phone,
          addressLine: p.addressLine ?? "",
          pincode: p.pincode ?? "",
          googleMapsUrl: p.googleMapsUrl ?? "",
          chillerStatus: p.chillerStatus ?? "own_chiller",
          gstin: p.gstin ?? "",
          fssai: p.fssai ?? "",
          locality: p.locality,
          city: p.city,
          businessType: p.businessType,
          monthlyVolumeNote: p.monthlyVolumeNote,
          status: p.status,
          hidePrices: p.hidePrices,
          discountPercent: resolved.discountPercent,
          discountSource: resolved.source,
          negotiatedDiscountPercent: p.negotiatedDiscountPercent ?? null,
          paymentTerms: p.paymentTerms ?? "cod",
          createdAt: p.createdAt,
        };
      }),
      partnerOrders: this.orders,
      stockLogs: this.stockLogs.slice(0, 20),
    };
  }

  adminUpdateCommercialConfig(rawInput: unknown, actor?: AdminSessionClaims) {
    const parsed = UpdateCommercialConfigSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid B2B commercial config",
      );
    }

    const data = parsed.data;
    if (data.minOrderAmountPaise !== undefined) {
      this.commercialConfig.minOrderAmountPaise = data.minOrderAmountPaise;
    }
    if (data.minOrderUnits !== undefined) {
      this.commercialConfig.minOrderUnits = data.minOrderUnits;
    }
    if (data.typeMarginPercents !== undefined) {
      this.commercialConfig.typeMarginPercents = {
        ...data.typeMarginPercents,
      };
    }
    if (data.quantitySlabs !== undefined) {
      this.commercialConfig.quantitySlabs = [...data.quantitySlabs].sort(
        (a, b) => a.minUnits - b.minUnits,
      );
    }
    if (data.franchiseFeeText !== undefined) {
      this.commercialConfig.franchiseFeeText = data.franchiseFeeText;
    }
    if (data.chillerDepositText !== undefined) {
      this.commercialConfig.chillerDepositText = data.chillerDepositText;
    }
    if (data.dailyCutoffLabel !== undefined) {
      this.commercialConfig.dailyCutoffLabel = data.dailyCutoffLabel;
    }
    if (data.returnPolicyText !== undefined) {
      this.commercialConfig.returnPolicyText = data.returnPolicyText;
    }
    this.commercialConfig.updatedAt = new Date().toISOString();

    this.persistStore();
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "UPDATE_B2B_COMMERCIAL_CONFIG",
      targetType: "partner_commercial_config",
      targetId: "global",
      severity: "critical",
      summary: "Updated B2B & Franchise MOQ, margins, quantity slabs, and cutoff terms",
      afterSummary: `moqUnits=${this.commercialConfig.minOrderUnits}, minRs=${Math.round(this.commercialConfig.minOrderAmountPaise / 100)}, slabs=${this.commercialConfig.quantitySlabs.length}`,
    });

    return this.commercialConfig;
  }

  adminUpdatePartner(
    partnerId: string,
    rawInput: unknown,
    actor?: AdminSessionClaims,
  ) {
    const parsed = AdminUpdatePartnerSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid partner update",
      );
    }

    const partner = this.partners.find((p) => p.id === partnerId);
    if (!partner) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner not found");
    }

    const before = `status=${partner.status}, hidePrices=${partner.hidePrices}, discount=${partner.discountPercent}%, override=${partner.negotiatedDiscountPercent ?? "none"}`;
    const wasNotApproved = partner.status !== "approved";
    if (parsed.data.status !== undefined) partner.status = parsed.data.status;
    const shouldRevoke =
      (parsed.data.status !== undefined && parsed.data.status !== "approved") ||
      parsed.data.passcode !== undefined;
    if (wasNotApproved && parsed.data.status === "approved") {
      if (parsed.data.hidePrices === undefined) {
        partner.hidePrices = false;
      }
      if (parsed.data.discountPercent === undefined && partner.discountPercent === 0) {
        partner.discountPercent =
          this.commercialConfig.typeMarginPercents[partner.businessType] ?? 20;
      }
    }
    if (parsed.data.hidePrices !== undefined) {
      partner.hidePrices = parsed.data.hidePrices;
    }
    if (parsed.data.discountPercent !== undefined) {
      partner.discountPercent = parsed.data.discountPercent;
      if (parsed.data.negotiatedDiscountPercent === undefined) {
        partner.negotiatedDiscountPercent = parsed.data.discountPercent;
      }
    }
    if (parsed.data.negotiatedDiscountPercent !== undefined) {
      partner.negotiatedDiscountPercent = parsed.data.negotiatedDiscountPercent;
      if (parsed.data.negotiatedDiscountPercent !== null) {
        partner.discountPercent = parsed.data.negotiatedDiscountPercent;
      }
    }
    if (parsed.data.paymentTerms !== undefined) {
      partner.paymentTerms = parsed.data.paymentTerms;
    }
    if (parsed.data.googleMapsUrl !== undefined) {
      partner.googleMapsUrl = parsed.data.googleMapsUrl;
    }
    if (parsed.data.passcode !== undefined) {
      partner.passcodeHashOrDev = hashPasscode(parsed.data.passcode);
    }
    if (shouldRevoke) {
      partner.tokenVersion = (partner.tokenVersion ?? 0) + 1;
    }

    const resolved = this.resolveEffectiveDiscount(partner, 1);
    this.persistStore();
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "UPDATE_PARTNER_CONTROL",
      targetType: "partner",
      targetId: partner.id,
      severity: "critical",
      summary: `Updated partner "${partner.shopName}" controls`,
      beforeSummary: before,
      afterSummary: `status=${partner.status}, hidePrices=${partner.hidePrices}, effectiveDiscount=${resolved.discountPercent}%, terms=${partner.paymentTerms ?? "cod"}`,
    });
    return {
      id: partner.id,
      shopName: partner.shopName,
      status: partner.status,
      hidePrices: partner.hidePrices,
      discountPercent: resolved.discountPercent,
      negotiatedDiscountPercent: partner.negotiatedDiscountPercent ?? null,
      paymentTerms: partner.paymentTerms ?? "cod",
    };
  }

  adminUpdatePartnerOrder(
    referenceCode: string,
    rawInput: unknown,
    actor?: AdminSessionClaims,
  ) {
    const parsed = AdminUpdatePartnerOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid dispatch update",
      );
    }

    const order = this.orders.find((o) => o.referenceCode === referenceCode);
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner order not found");
    }

    const actorRole = actor?.staffRole ?? "owner";
    const touchingDispatch = parsed.data.dispatchStatus !== undefined;
    const touchingMoney =
      parsed.data.paymentStatus !== undefined ||
      parsed.data.adminBilledPaise !== undefined;

    if (
      touchingDispatch &&
      actorRole !== "owner" &&
      actorRole !== "kitchen_dispatch"
    ) {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "Dispatch updates are restricted to Founder (OWNER) or Kitchen/Dispatch staff.",
      );
    }

    if (
      touchingMoney &&
      actorRole !== "owner" &&
      actorRole !== "accounts"
    ) {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "Billing and payment collection are restricted to Founder (OWNER) or Accounts staff.",
      );
    }

    if (parsed.data.paymentStatus === "paid") {
      const ref = parsed.data.paymentReference?.trim() ?? "";
      if (ref.length < 4) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          "UTR / UPI Ref / Cash Deposit Slip reference (at least 4 characters) is required before marking a partner bill paid.",
        );
      }
    }

    if (
      parsed.data.adminBilledPaise !== undefined &&
      parsed.data.adminBilledPaise !== null &&
      typeof order.expectedBillPaise === "number" &&
      parsed.data.adminBilledPaise < order.expectedBillPaise &&
      actorRole !== "owner"
    ) {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        `Lowering billed amount below catalog value (₹${(order.expectedBillPaise / 100).toFixed(0)}) requires Founder (OWNER) approval.`,
      );
    }

    const beforeSummary = `dispatch=${order.dispatchStatus}, payment=${order.paymentStatus}, billed=${order.adminBilledPaise ?? "hidden"}`;
    if (parsed.data.dispatchStatus !== undefined) {
      order.dispatchStatus = parsed.data.dispatchStatus;
    }
    if (parsed.data.paymentStatus !== undefined) {
      order.paymentStatus = parsed.data.paymentStatus;
      if (parsed.data.paymentStatus === "paid") {
        order.paymentReference = parsed.data.paymentReference?.trim() ?? null;
        order.paymentNote = parsed.data.paymentNote?.trim() ?? null;
        order.paymentVerifiedBy = actor?.email ?? "admin@bakinfy.com";
      }
    }
    if (parsed.data.adminBilledPaise !== undefined) {
      order.adminBilledPaise = parsed.data.adminBilledPaise;
    }

    this.persistStore();
    this.controlService.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole,
      action: touchingMoney
        ? "PARTNER_PAYMENT_OR_BILL_UPDATE"
        : "PARTNER_DISPATCH_UPDATE",
      targetType: "partner_order",
      targetId: order.referenceCode,
      severity: touchingMoney ? "critical" : "info",
      summary: `Updated ${order.referenceCode} (${order.shopName})${order.paymentReference ? ` [Ref: ${order.paymentReference}]` : ""}`,
      beforeSummary,
      afterSummary: `dispatch=${order.dispatchStatus}, payment=${order.paymentStatus}, billed=${order.adminBilledPaise ?? "hidden"}`,
    });
    return order;
  }

  adminDeletePartner(
    partnerId: string,
    actor?: AdminSessionClaims,
    reason?: string,
  ) {
    const index = this.partners.findIndex((p) => p.id === partnerId);
    const existing = index === -1 ? undefined : this.partners[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "partner",
      entityKey: existing.id,
      title: existing.shopName,
      actor,
      reason,
      payload: existing,
    });
    this.partners.splice(index, 1);
    this.persistStore();
    return { deletedId: partnerId };
  }

  restorePartner(payload: PartnerAccountRecord) {
    if (!this.partners.some((p) => p.id === payload.id)) {
      this.partners.unshift(payload);
      this.persistStore();
    }
    return payload;
  }

  adminDeletePartnerOrder(
    referenceCode: string,
    actor?: AdminSessionClaims,
    reason?: string,
  ) {
    const index = this.orders.findIndex((o) => o.referenceCode === referenceCode);
    const existing = index === -1 ? undefined : this.orders[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner order not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "partner_order",
      entityKey: existing.referenceCode,
      title: `${existing.referenceCode} (${existing.shopName})`,
      actor,
      reason,
      payload: existing,
    });
    this.orders.splice(index, 1);
    this.persistStore();
    return { deletedReferenceCode: referenceCode };
  }

  restorePartnerOrder(payload: PartnerDispatchOrder) {
    if (!this.orders.some((o) => o.referenceCode === payload.referenceCode)) {
      this.orders.unshift(payload);
      this.persistStore();
    }
    return payload;
  }

  adminDeleteStockLog(
    logId: string,
    actor?: AdminSessionClaims,
    reason?: string,
  ) {
    const index = this.stockLogs.findIndex((l) => l.id === logId);
    const existing = index === -1 ? undefined : this.stockLogs[index];
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Stock log not found");
    }
    this.controlService.archiveDeletedItem({
      entityType: "stock_log",
      entityKey: existing.id,
      title: `${existing.shopName} (${existing.dateLabel})`,
      actor,
      reason,
      payload: existing,
    });
    this.stockLogs.splice(index, 1);
    this.persistStore();
    return { deletedId: logId };
  }

  restoreStockLog(payload: PartnerDailyStockLog) {
    if (!this.stockLogs.some((l) => l.id === payload.id)) {
      this.stockLogs.unshift(payload);
      this.persistStore();
    }
    return payload;
  }

  private computeOrderCatalogValuePaise(order: PartnerDispatchOrder): number {
    if (order.expectedBillPaise != null && order.expectedBillPaise > 0) {
      return order.expectedBillPaise;
    }
    const partner = this.partners.find((p) => p.id === order.partnerId);
    const discountPct = partner?.discountPercent ?? 20;
    const { products } = this.adminService.getPublicCatalogue();
    return order.items.reduce((sum, item) => {
      if (item.unitPricePaise !== null && item.unitPricePaise > 0) {
        return sum + item.unitPricePaise * item.quantity;
      }
      const prod = products.find((p) => p.slug === item.slug);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      const retail = item.retailUnitPricePaise ?? variant?.amountPaise ?? 0;
      const net =
        retail > 0 ? Math.round(retail * (1 - discountPct / 100)) : 0;
      return sum + net * item.quantity;
    }, 0);
  }

  getFraudControlSignals() {
    const unconfirmedDispatches = this.orders
      .filter(
        (o) =>
          o.dispatchStatus === "dispatched" ||
          o.dispatchStatus === "delivered_to_shop",
      )
      .map((o) => ({
        referenceCode: o.referenceCode,
        shopName: o.shopName,
        dispatchStatus: o.dispatchStatus,
        expectedBillPaise:
          o.adminBilledPaise ?? this.computeOrderCatalogValuePaise(o),
      }));

    const unpaidDeliveredOrders = this.orders
      .filter(
        (o) =>
          (o.dispatchStatus === "delivered_to_shop" ||
            o.dispatchStatus === "received_by_shop") &&
          o.paymentStatus === "pending",
      )
      .map((o) => ({
        referenceCode: o.referenceCode,
        shopName: o.shopName,
        amountPaise:
          o.adminBilledPaise ?? this.computeOrderCatalogValuePaise(o),
      }));

    const highWastageLogs = this.stockLogs
      .filter((log) => {
        const total = log.soldUnits + log.remainingUnits + log.wastageUnits;
        const ratio = total > 0 ? log.wastageUnits / total : 0;
        return log.wastageUnits >= 3 || ratio > 0.1;
      })
      .map((log) => ({
        id: log.id,
        shopName: log.shopName,
        dateLabel: log.dateLabel,
        wastageUnits: log.wastageUnits,
        soldUnits: log.soldUnits,
      }));

    const cancelledCustomerOrders = this.checkoutService
      .listOrdersForAdmin()
      .filter((o) => o.fulfilmentStatus === "cancelled")
      .map((o) => ({
        publicReference: o.publicReference,
        customerName: o.customerName,
        totalPaise: o.totalPaise,
      }));

    return {
      unconfirmedDispatches,
      unpaidDeliveredOrders,
      highWastageLogs,
      cancelledCustomerOrders,
      totalRedFlags:
        unconfirmedDispatches.length +
        unpaidDeliveredOrders.length +
        highWastageLogs.length +
        cancelledCustomerOrders.length,
    };
  }

  getPartnerOrderInvoice(referenceCode: string, partnerIdScope: string | null) {
    const order = this.orders.find((o) => o.referenceCode === referenceCode);
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Partner order not found");
    }
    if (partnerIdScope && order.partnerId !== partnerIdScope) {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "You can only view invoices for your own shop orders.",
      );
    }
    const partner = this.partners.find((p) => p.id === order.partnerId);
    const isPartnerViewer = Boolean(partnerIdScope);
    const hidePrices = isPartnerViewer && (partner?.hidePrices ?? order.hidePricesForPartner);
    const { products } = this.adminService.getPublicCatalogue();

    const enrichedItems = order.items.map((item) => {
      const catProd = products.find((p) => p.slug === item.slug);
      const catVariant = catProd?.variants.find((v) => v.id === item.variantId);
      const retailRate =
        item.retailUnitPricePaise ?? catVariant?.amountPaise ?? null;
      const discountPct =
        item.discountPercentApplied ?? partner?.discountPercent ?? 20;
      const netRate =
        item.unitPricePaise ??
        (retailRate !== null
          ? Math.round(retailRate * (1 - discountPct / 100))
          : null);
      return {
        ...item,
        retailUnitPricePaise: hidePrices ? null : retailRate,
        discountPercentApplied: discountPct,
        unitPricePaise: hidePrices ? null : netRate,
        lineTotalPaise:
          hidePrices || netRate === null ? null : netRate * item.quantity,
      };
    });

    const netTotalPaise = hidePrices
      ? null
      : (order.adminBilledPaise ??
          order.expectedBillPaise ??
          enrichedItems.reduce((sum, i) => sum + (i.lineTotalPaise ?? 0), 0));

    return {
      mode: hidePrices ? ("challan" as const) : ("invoice" as const),
      invoiceProfile: this.adminService.getInvoiceProfile(),
      partner: partner
        ? {
            id: partner.id,
            shopName: partner.shopName,
            ownerName: partner.ownerName,
            email: partner.email,
            phone: partner.phone,
            locality: partner.locality,
            city: partner.city,
            businessType: partner.businessType,
            discountPercent: partner.discountPercent,
          }
        : {
            id: order.partnerId,
            shopName: order.shopName,
            ownerName: order.shopName,
            email: "",
            phone: "",
            locality: order.locality,
            city: "Varanasi",
            businessType: "Partner Shop",
            discountPercent: 20,
          },
      order: {
        referenceCode: order.referenceCode,
        requestedDispatchDate: order.requestedDispatchDate,
        note: order.note,
        dispatchStatus: order.dispatchStatus,
        paymentStatus: order.paymentStatus,
        paymentReference: order.paymentReference ?? null,
        paymentVerifiedBy: order.paymentVerifiedBy ?? null,
        billedPaise: netTotalPaise,
        createdAt: order.createdAt,
        items: enrichedItems,
      },
    };
  }
}
