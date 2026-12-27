import crypto from "node:crypto";
import { z } from "zod";
import { RuntimePersistenceService } from "../persistence/runtime-persistence.service.js";
import { NotificationService } from "../notifications/notification.service.js";
import {
  findDeliveryArea,
  findDeliverySlot,
  findPublishedOutlet,
  findServerVariant,
} from "../catalogue/catalogue.store.js";
import {
  type FulfilmentStatus,
  type OrderStatus,
  type PaymentStatus,
} from "@bakinfy/database";
import {
  assertFailedRetryDoesNotOverwritePaidOrder,
  canTransitionFulfilmentStatus,
  canTransitionOrderStatus,
  canTransitionPaymentStatus,
} from "../orders/order-state-machine.js";

export const CreateGuestOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .or(z.literal(""))
    .optional()
    .default(""),
  customerPhone: z
    .string()
    .trim()
    .refine((val) => /^\+?[1-9]\d{9,14}$/.test(val.replace(/[\s().-]/g, "")), {
      message: "Valid Indian mobile number required",
    }),
  paymentMethod: z.enum(["razorpay", "cod"]).default("razorpay"),
  fulfilmentMode: z.enum(["delivery", "pickup"]).default("delivery"),
  pickupOutletId: z.string().trim().max(80).optional(),
  deliveryArea: z.string().trim().max(120).default(""),
  addressLine1: z.string().trim().max(240).default(""),
  landmark: z.string().trim().max(120).optional(),
  pincode: z.string().trim().max(10).default(""),
  deliveryDate: z.string().trim().min(4).max(40),
  deliverySlotId: z.string().trim().min(2).max(40),
  couponCode: z.string().trim().max(32).optional(),
  recipientName: z.string().trim().max(120).optional(),
  recipientPhone: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^\+?[1-9]\d{9,14}$/.test(val.replace(/[\s().-]/g, "")),
      { message: "Valid Indian recipient mobile number required" },
    )
    .optional(),
  giftNote: z.string().trim().max(200).optional(),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(2).max(120),
        variantId: z.string().trim().min(2).max(80),
        quantity: z.number().int().min(1).max(20),
        cakeMessage: z.string().trim().max(25).optional(),
        flavourPreference: z.string().trim().max(80).optional(),
      }),
    )
    .min(1)
    .max(20),
});

export const VerifyRazorpayPaymentSchema = z.object({
  publicReference: z.string().trim().min(6).max(64),
  razorpayOrderId: z.string().trim().min(6).max(120),
  razorpayPaymentId: z.string().trim().min(6).max(120).optional(),
  razorpaySignature: z.string().trim().min(16).max(256).optional(),
  sandboxOutcome: z.enum(["success", "failure"]).optional(),
  guestToken: z.string().trim().max(128).optional(),
});

export interface CouponRecord {
  id: string;
  code: string;
  description: string;
  discountType: "percent" | "flat_paise";
  discountValue: number;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

const CreateCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,24}$/, "Code must be 3–24 letters, numbers, - or _"),
  description: z.string().trim().max(160).default(""),
  discountType: z.enum(["percent", "flat_paise"]),
  discountValue: z.number().int().min(1).max(5_000_000),
  maxDiscountPaise: z.number().int().min(100).max(5_000_000).nullable().optional(),
  minOrderPaise: z.number().int().min(0).max(5_000_000).default(0),
  usageLimit: z.number().int().min(1).max(100_000).nullable().optional(),
  expiresAt: z.string().trim().max(64).nullable().optional(),
  isActive: z.boolean().default(true),
});

const UpdateCouponSchema = z.object({
  description: z.string().trim().max(160).optional(),
  isActive: z.boolean().optional(),
  minOrderPaise: z.number().int().min(0).max(5_000_000).optional(),
  usageLimit: z.number().int().min(1).max(100_000).nullable().optional(),
  expiresAt: z.string().trim().max(64).nullable().optional(),
});

const CouponPreviewSchema = z.object({
  couponCode: z.string().trim().min(2).max(32),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(2).max(120),
        variantId: z.string().trim().min(2).max(80),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(20),
});

export interface StoredOrderLineItem {
  slug: string;
  productTitle: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  cakeMessage?: string;
  flavourPreference?: string;
}

export interface StoredPaymentAttempt {
  id: string;
  provider: "razorpay";
  providerOrderId: string;
  providerPaymentId: string | null;
  amountPaise: number;
  status: PaymentStatus;
  idempotencyKey: string;
}

export interface StoredOrderRecord {
  id: string;
  publicReference: string;
  guestTokenHash: string;
  orderStatus: OrderStatus;
  paymentMethod?: "razorpay" | "cod";
  paymentStatus: PaymentStatus;
  fulfilmentStatus: FulfilmentStatus;
  subtotalPaise: number;
  discountPaise?: number;
  couponCode?: string | null;
  deliveryPaise: number;
  totalPaise: number;
  currency: "INR";
  fulfilmentMode: "delivery" | "pickup";
  pickupOutletName?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  recipientName?: string;
  recipientPhone?: string;
  giftNote?: string;
  deliveryArea: string;
  addressLine1: string;
  landmark?: string;
  pincode: string;
  deliveryDate: string;
  deliverySlotLabel: string;
  items: readonly StoredOrderLineItem[];
  paymentAttempts: StoredPaymentAttempt[];
  createdAt: string;
}

export class CheckoutDomainError extends Error {
  constructor(
    public readonly code:
      | "VALIDATION_ERROR"
      | "NOT_FOUND"
      | "FORBIDDEN"
      | "PAYMENT_NOT_VERIFIED"
      | "CONFLICT"
      | "RATE_LIMITED"
      | "UNAUTHENTICATED",
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

export class CheckoutService {
  private readonly ordersByReference = new Map<string, StoredOrderRecord>();
  private readonly processedWebhookEvents = new Set<string>();
  private readonly coupons: CouponRecord[] = [];

  constructor(
    private readonly persistence: RuntimePersistenceService,
    private readonly notificationService?: NotificationService,
  ) {}

  async onModuleInit() {
    const [parsedOrders, parsedCoupons] = await Promise.all([
      this.persistence.load<{
        orders?: StoredOrderRecord[];
        webhookEvents?: string[];
      }>("checkout_orders", "orders-store.json"),
      this.persistence.load<{
        coupons?: CouponRecord[];
      }>("checkout_coupons", "coupons-store.json"),
    ]);

    if (parsedOrders) {
      if (Array.isArray(parsedOrders.orders)) {
        for (const order of parsedOrders.orders) {
          if (order?.publicReference) {
            this.ordersByReference.set(order.publicReference, order);
          }
        }
      }
      if (Array.isArray(parsedOrders.webhookEvents)) {
        for (const evt of parsedOrders.webhookEvents) {
          this.processedWebhookEvents.add(evt);
        }
      }
    }

    if (Array.isArray(parsedCoupons?.coupons)) {
      this.coupons.splice(0, this.coupons.length, ...parsedCoupons.coupons);
    }
  }

  private persistOrders() {
    void this.persistence.save("checkout_orders", "orders-store.json", {
      orders: [...this.ordersByReference.values()],
      webhookEvents: [...this.processedWebhookEvents.values()].slice(-500),
    });
  }

  private persistCoupons() {
    void this.persistence.save("checkout_coupons", "coupons-store.json", {
      coupons: this.coupons,
    });
  }

  listCouponsForAdmin(): readonly CouponRecord[] {
    return this.coupons;
  }

  createCouponForAdmin(rawInput: unknown): CouponRecord {
    const parsed = CreateCouponSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid coupon payload",
      );
    }
    if (
      parsed.data.discountType === "percent" &&
      parsed.data.discountValue > 80
    ) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Percentage discount cannot exceed 80%",
      );
    }
    if (this.coupons.some((c) => c.code === parsed.data.code)) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        `Coupon code '${parsed.data.code}' already exists`,
      );
    }

    const created: CouponRecord = {
      id: `cpn-${crypto.randomUUID().slice(0, 8)}`,
      code: parsed.data.code,
      description: parsed.data.description,
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      maxDiscountPaise: parsed.data.maxDiscountPaise ?? null,
      minOrderPaise: parsed.data.minOrderPaise,
      usageLimit: parsed.data.usageLimit ?? null,
      usedCount: 0,
      expiresAt: parsed.data.expiresAt || null,
      isActive: parsed.data.isActive,
      createdAt: new Date().toISOString(),
    };
    this.coupons.unshift(created);
    this.persistCoupons();
    return created;
  }

  updateCouponForAdmin(couponId: string, rawInput: unknown): CouponRecord {
    const parsed = UpdateCouponSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid coupon update",
      );
    }
    const existing = this.coupons.find((c) => c.id === couponId);
    if (!existing) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Coupon not found");
    }
    if (parsed.data.description !== undefined) {
      existing.description = parsed.data.description;
    }
    if (parsed.data.isActive !== undefined) {
      existing.isActive = parsed.data.isActive;
    }
    if (parsed.data.minOrderPaise !== undefined) {
      existing.minOrderPaise = parsed.data.minOrderPaise;
    }
    if (parsed.data.usageLimit !== undefined) {
      existing.usageLimit = parsed.data.usageLimit;
    }
    if (parsed.data.expiresAt !== undefined) {
      existing.expiresAt = parsed.data.expiresAt;
    }
    this.persistCoupons();
    return existing;
  }

  deleteCouponForAdmin(couponId: string) {
    const idx = this.coupons.findIndex((c) => c.id === couponId);
    if (idx === -1) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Coupon not found");
    }
    this.coupons.splice(idx, 1);
    this.persistCoupons();
    return { deletedId: couponId };
  }

  private evaluateCoupon(rawCode: string, subtotalPaise: number): {
    coupon: CouponRecord;
    discountPaise: number;
  } {
    const normalized = rawCode.trim().toUpperCase();
    const coupon = this.coupons.find((c) => c.code === normalized);
    if (!coupon || !coupon.isActive) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        `Promo code '${normalized}' is invalid or inactive.`,
      );
    }
    if (coupon.expiresAt && Date.parse(coupon.expiresAt) <= Date.now()) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        `Promo code '${normalized}' has expired.`,
      );
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        `Promo code '${normalized}' has reached its maximum redemptions.`,
      );
    }
    if (subtotalPaise < coupon.minOrderPaise) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        `Minimum order subtotal of ₹${Math.ceil(coupon.minOrderPaise / 100)} required for '${normalized}'.`,
      );
    }

    let rawDiscount =
      coupon.discountType === "percent"
        ? Math.round((subtotalPaise * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (
      coupon.discountType === "percent" &&
      coupon.maxDiscountPaise !== null &&
      coupon.maxDiscountPaise > 0
    ) {
      rawDiscount = Math.min(rawDiscount, coupon.maxDiscountPaise);
    }

    // Keep payable subtotal >= ₹1 (100 paise) so payment gateway orders remain valid
    const maxAllowedDiscount = Math.max(0, subtotalPaise - 100);
    const discountPaise = Math.min(rawDiscount, maxAllowedDiscount);
    return { coupon, discountPaise };
  }

  previewCoupon(rawInput: unknown) {
    const parsed = CouponPreviewSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Enter a valid promo code",
      );
    }
    let subtotalPaise = 0;
    for (const item of parsed.data.items) {
      const resolved = findServerVariant(item.slug, item.variantId);
      if (!resolved) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          `Unknown product variant: ${item.slug}/${item.variantId}`,
        );
      }
      subtotalPaise += resolved.variant.amountPaise * item.quantity;
    }
    const { coupon, discountPaise } = this.evaluateCoupon(
      parsed.data.couponCode,
      subtotalPaise,
    );
    return {
      code: coupon.code,
      description: coupon.description,
      subtotalPaise,
      discountPaise,
    };
  }

  private isTestProcess(): boolean {
    return process.argv.some((arg) => arg.endsWith(".test.js"));
  }

  private hasLiveRazorpayKeys(): boolean {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
    return !this.isTestProcess() && keyId.startsWith("rzp_") && keySecret.length >= 8;
  }

  private getRazorpaySecret(): string {
    const configured = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (configured && configured.length >= 8) {
      return configured;
    }
    if (process.env.NODE_ENV === "production" && !this.isTestProcess()) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        503,
        "RAZORPAY_KEY_SECRET is required in production.",
      );
    }
    return configured || "bakinfy_sandbox_local_secret_not_prod";
  }

  private getRazorpayWebhookSecret(): string {
    const configured = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (configured && configured.length >= 8) {
      return configured;
    }
    if (process.env.NODE_ENV === "production" && !this.isTestProcess()) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        503,
        "RAZORPAY_WEBHOOK_SECRET is required in production.",
      );
    }
    return this.getRazorpaySecret();
  }

  private getRazorpayKeyId(): string {
    return process.env.RAZORPAY_KEY_ID?.trim() || "rzp_test_bakinfy_sandbox";
  }

  private hashGuestToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  computeRazorpayOrderSignature(
    razorpayOrderId: string,
    razorpayPaymentId: string,
  ): string {
    return crypto
      .createHmac("sha256", this.getRazorpaySecret())
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");
  }

  async createGuestOrder(rawInput: unknown) {
    const parsed = CreateGuestOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid checkout payload",
      );
    }

    const input = parsed.data;
    const slotOption = findDeliverySlot(input.deliverySlotId);
    if (!slotOption) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Selected delivery time slot is not available",
      );
    }

    let resolvedAreaLabel = input.deliveryArea;
    let resolvedAddress = input.addressLine1;
    let resolvedPincode = input.pincode;
    let pickupOutletName: string | undefined;
    let matchedAreaFreeAbovePaise: number | null | undefined;
    let matchedAreaFeePaise = 0;

    if (input.fulfilmentMode === "pickup") {
      if (!input.pickupOutletId) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          "Select a BAKINFY shop for store pickup",
        );
      }
      const outlet = findPublishedOutlet(input.pickupOutletId);
      if (!outlet) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          "Selected pickup shop is not currently open or published",
        );
      }
      pickupOutletName = outlet.name;
      resolvedAreaLabel = `${outlet.name} (${outlet.locality})`;
      resolvedAddress = `Shop Pickup: ${outlet.addressLine}`;
      resolvedPincode = outlet.pincode;
    } else {
      if (!/^\d{6}$/.test(input.pincode)) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          "Valid 6-digit delivery pincode is required",
        );
      }
      if (input.addressLine1.trim().length < 5) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          "Full delivery street address is required",
        );
      }
      const areaOption = findDeliveryArea(input.deliveryArea, input.pincode);
      if (!areaOption) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          `Delivery is not active yet for pincode ${input.pincode}. Check Admin-approved pincodes or select a nearby shop for pickup.`,
        );
      }
      resolvedAreaLabel = areaOption.label;
      matchedAreaFeePaise = areaOption.deliveryFeePaise;
      matchedAreaFreeAbovePaise = areaOption.freeAbovePaise;
    }

    const lineItems: StoredOrderLineItem[] = [];
    let subtotalPaise = 0;

    for (const reqItem of input.items) {
      const resolved = findServerVariant(reqItem.slug, reqItem.variantId);
      if (!resolved) {
        throw new CheckoutDomainError(
          "VALIDATION_ERROR",
          400,
          `Unknown product variant: ${reqItem.slug}/${reqItem.variantId}`,
        );
      }

      const lineTotalPaise = resolved.variant.amountPaise * reqItem.quantity;
      subtotalPaise += lineTotalPaise;
      lineItems.push({
        slug: resolved.product.slug,
        productTitle: resolved.product.title,
        variantId: resolved.variant.id,
        variantLabel: resolved.variant.label,
        sku: resolved.variant.sku,
        quantity: reqItem.quantity,
        unitPricePaise: resolved.variant.amountPaise,
        lineTotalPaise,
        cakeMessage: reqItem.cakeMessage || undefined,
        flavourPreference: reqItem.flavourPreference || undefined,
      });
    }

    const effectiveAreaFeePaise =
      matchedAreaFreeAbovePaise != null &&
      matchedAreaFreeAbovePaise > 0 &&
      subtotalPaise >= matchedAreaFreeAbovePaise
        ? 0
        : matchedAreaFeePaise;
    const deliveryFeePaise =
      input.fulfilmentMode === "pickup"
        ? 0
        : effectiveAreaFeePaise + slotOption.surchargePaise;

    let discountPaise = 0;
    let appliedCouponCode: string | null = null;
    if (input.couponCode && input.couponCode.trim().length > 0) {
      const evaluated = this.evaluateCoupon(input.couponCode, subtotalPaise);
      discountPaise = evaluated.discountPaise;
      appliedCouponCode = evaluated.coupon.code;
    }

    const deliveryPaise = deliveryFeePaise;
    const totalPaise = Math.max(100, subtotalPaise - discountPaise + deliveryPaise);

    const orderId = crypto.randomUUID();
    const publicReference = `ORD-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const guestToken = crypto.randomBytes(24).toString("hex");
    const isCod = input.paymentMethod === "cod";

    if (isCod) {
      const record: StoredOrderRecord = {
        id: orderId,
        publicReference,
        guestTokenHash: this.hashGuestToken(guestToken),
        orderStatus: "confirmed",
        paymentMethod: "cod",
        paymentStatus: "pending",
        fulfilmentStatus: "not_started",
        subtotalPaise,
        discountPaise,
        couponCode: appliedCouponCode,
        deliveryPaise,
        totalPaise,
        currency: "INR",
        fulfilmentMode: input.fulfilmentMode,
        ...(pickupOutletName ? { pickupOutletName } : {}),
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        ...(input.recipientName ? { recipientName: input.recipientName } : {}),
        ...(input.recipientPhone ? { recipientPhone: input.recipientPhone } : {}),
        ...(input.giftNote ? { giftNote: input.giftNote } : {}),
        deliveryArea: resolvedAreaLabel,
        addressLine1: resolvedAddress,
        landmark: input.landmark,
        pincode: resolvedPincode,
        deliveryDate: input.deliveryDate,
        deliverySlotLabel: `${slotOption.label} (${slotOption.windowLabel})`,
        items: lineItems,
        paymentAttempts: [],
        createdAt: new Date().toISOString(),
      };

      this.ordersByReference.set(publicReference, record);
      this.persistOrders();

      if (appliedCouponCode) {
        const usedCoupon = this.coupons.find((c) => c.code === appliedCouponCode);
        if (usedCoupon) {
          usedCoupon.usedCount += 1;
          this.persistCoupons();
        }
      }

      await this.notificationService?.sendOrderPaidNotifications({
        publicReference: record.publicReference,
        customerName: record.customerName,
        customerEmail: record.customerEmail,
        customerPhone: record.customerPhone,
        totalPaise: record.totalPaise,
        deliveryArea: record.deliveryArea,
        deliveryDate: record.deliveryDate,
        deliverySlotLabel: record.deliverySlotLabel,
        items: record.items,
        guestToken,
        paymentMethod: "cod",
      });

      return {
        publicReference,
        guestToken,
        paymentMethod: "cod" as const,
        orderStatus: record.orderStatus,
        paymentStatus: record.paymentStatus,
        fulfilmentStatus: record.fulfilmentStatus,
        currency: record.currency,
        subtotalPaise,
        discountPaise,
        couponCode: appliedCouponCode,
        deliveryPaise,
        totalPaise,
      };
    }

    let providerOrderId = `order_sandbox_${crypto.randomBytes(6).toString("hex")}`;
    let razorpayMode: "local_sandbox" | "razorpay_sandbox" | "razorpay_live" =
      "local_sandbox";

    if (this.hasLiveRazorpayKeys()) {
      const auth = Buffer.from(
        `${this.getRazorpayKeyId()}:${this.getRazorpaySecret()}`,
        "utf8",
      ).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          amount: totalPaise,
          currency: "INR",
          receipt: publicReference,
          notes: {
            customerName: input.customerName,
            fulfilmentMode: input.fulfilmentMode,
          },
        }),
      });
      if (!rzpRes.ok) {
        const errBody = await rzpRes.text().catch(() => "");
        console.error(`[Checkout] Razorpay order creation failed (${rzpRes.status}):`, errBody.slice(0, 400));
        if (rzpRes.status === 401) {
          throw new CheckoutDomainError(
            "PAYMENT_NOT_VERIFIED",
            401,
            "Payment gateway authentication failed. Please contact BAKINFY support.",
          );
        }
        throw new CheckoutDomainError(
          "PAYMENT_NOT_VERIFIED",
          500,
          "Unable to initialize online payment right now. Please try again shortly.",
        );
      }
      const rzpJson = (await rzpRes.json()) as { id?: string };
      if (!rzpJson.id) {
        throw new CheckoutDomainError(
          "PAYMENT_NOT_VERIFIED",
          500,
          "Razorpay did not return a valid order ID",
        );
      }
      providerOrderId = rzpJson.id;
      razorpayMode = this.getRazorpayKeyId().startsWith("rzp_live_")
        ? "razorpay_live"
        : "razorpay_sandbox";
    } else if (process.env.NODE_ENV === "production" && !this.isTestProcess()) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        503,
        "Online Razorpay payment gateway is not configured for production yet.",
      );
    }

    const record: StoredOrderRecord = {
      id: orderId,
      publicReference,
      guestTokenHash: this.hashGuestToken(guestToken),
      orderStatus: "pending_payment",
      paymentMethod: "razorpay",
      paymentStatus: "pending",
      fulfilmentStatus: "not_started",
      subtotalPaise,
      discountPaise,
      couponCode: appliedCouponCode,
      deliveryPaise,
      totalPaise,
      currency: "INR",
      fulfilmentMode: input.fulfilmentMode,
      ...(pickupOutletName ? { pickupOutletName } : {}),
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      ...(input.recipientName ? { recipientName: input.recipientName } : {}),
      ...(input.recipientPhone ? { recipientPhone: input.recipientPhone } : {}),
      ...(input.giftNote ? { giftNote: input.giftNote } : {}),
      deliveryArea: resolvedAreaLabel,
      addressLine1: resolvedAddress,
      landmark: input.landmark,
      pincode: resolvedPincode,
      deliveryDate: input.deliveryDate,
      deliverySlotLabel: `${slotOption.label} (${slotOption.windowLabel})`,
      items: lineItems,
      paymentAttempts: [
        {
          id: crypto.randomUUID(),
          provider: "razorpay",
          providerOrderId,
          providerPaymentId: null,
          amountPaise: totalPaise,
          status: "pending",
          idempotencyKey: `rzp_init:${orderId}:v1`,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    this.ordersByReference.set(publicReference, record);
    this.persistOrders();

    return {
      publicReference,
      guestToken,
      paymentMethod: "razorpay" as const,
      currency: record.currency,
      subtotalPaise,
      discountPaise,
      couponCode: appliedCouponCode,
      deliveryPaise,
      totalPaise,
      razorpay: {
        mode: razorpayMode,
        keyId: this.getRazorpayKeyId(),
        orderId: providerOrderId,
        amountPaise: totalPaise,
        currency: "INR",
      },
    };
  }

  async verifyRazorpayPayment(rawInput: unknown) {
    const parsed = VerifyRazorpayPaymentSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid payment verification payload",
      );
    }

    const input = parsed.data;
    const order = this.ordersByReference.get(input.publicReference);
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Order reference not found");
    }

    const attempt = order.paymentAttempts.find(
      (entry) => entry.providerOrderId === input.razorpayOrderId,
    );
    if (!attempt) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        400,
        "Provider order ID does not match order",
      );
    }

    if (order.paymentStatus === "paid") {
      return {
        publicReference: order.publicReference,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        fulfilmentStatus: order.fulfilmentStatus,
        idempotentReplay: true,
      };
    }

    let paymentId = input.razorpayPaymentId ?? "";
    let actualSignature = input.razorpaySignature ?? "";

    const allowLocalSandbox =
      process.env.NODE_ENV !== "production" && !this.hasLiveRazorpayKeys();

    if (!actualSignature && allowLocalSandbox) {
      paymentId = `pay_sandbox_${crypto.randomBytes(6).toString("hex")}`;
      actualSignature =
        input.sandboxOutcome === "failure"
          ? "0".repeat(64)
          : this.computeRazorpayOrderSignature(input.razorpayOrderId, paymentId);
    }

    if (!paymentId || !actualSignature) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        400,
        "Verified Razorpay payment ID and HMAC signature are required.",
      );
    }

    const expectedSig = this.computeRazorpayOrderSignature(
      input.razorpayOrderId,
      paymentId,
    );

    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const actualBuf = Buffer.from(actualSignature, "utf8");
    const signatureValid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!signatureValid) {
      assertFailedRetryDoesNotOverwritePaidOrder(order.paymentStatus);
      if (canTransitionPaymentStatus(order.paymentStatus, "failed")) {
        attempt.status = "failed";
        order.paymentStatus = "failed";
        this.persistOrders();
      }
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        400,
        "Razorpay payment signature verification failed",
      );
    }

    const currentPaymentStatus =
      order.paymentStatus === "failed" &&
      canTransitionPaymentStatus("failed", "pending")
        ? "pending"
        : order.paymentStatus;

    if (
      !canTransitionPaymentStatus(currentPaymentStatus, "paid") ||
      !canTransitionOrderStatus({
        from: order.orderStatus,
        to: "confirmed",
        paymentStatus: "paid",
        fulfilmentStatus: order.fulfilmentStatus,
      })
    ) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "Order is not in a payable state",
      );
    }

    attempt.providerPaymentId = paymentId;
    attempt.status = "paid";
    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    this.persistOrders();

    if (order.couponCode) {
      const usedCoupon = this.coupons.find((c) => c.code === order.couponCode);
      if (usedCoupon) {
        usedCoupon.usedCount += 1;
        this.persistCoupons();
      }
    }

    const verifiedGuestToken =
      input.guestToken &&
      this.hashGuestToken(input.guestToken) === order.guestTokenHash
        ? input.guestToken
        : undefined;

    await this.notificationService?.sendOrderPaidNotifications({
      publicReference: order.publicReference,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      totalPaise: order.totalPaise,
      deliveryArea: order.deliveryArea,
      deliveryDate: order.deliveryDate,
      deliverySlotLabel: order.deliverySlotLabel,
      items: order.items,
      guestToken: verifiedGuestToken,
    });

    return {
      publicReference: order.publicReference,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod ?? "razorpay",
      paymentStatus: order.paymentStatus,
      fulfilmentStatus: order.fulfilmentStatus,
      idempotentReplay: false,
    };
  }

  async processRazorpayWebhook(
    rawBody: Buffer | undefined,
    signatureHeader: string | undefined,
    eventIdHeader: string | undefined,
  ) {
    if (!rawBody || !signatureHeader) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        400,
        "Missing webhook raw body or signature",
      );
    }

    const expected = crypto
      .createHmac("sha256", this.getRazorpayWebhookSecret())
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(signatureHeader, "utf8");
    const valid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!valid) {
      throw new CheckoutDomainError(
        "PAYMENT_NOT_VERIFIED",
        400,
        "Invalid Razorpay webhook signature",
      );
    }

    const eventKey =
      eventIdHeader ?? crypto.createHash("sha256").update(rawBody).digest("hex");
    if (this.processedWebhookEvents.has(eventKey)) {
      return { processed: true, duplicate: true };
    }

    let eventPayload: {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            currency?: string;
          };
        };
      };
    };
    try {
      eventPayload = JSON.parse(rawBody.toString("utf8"));
      if (!eventPayload || typeof eventPayload !== "object") {
        throw new Error("Invalid webhook JSON root");
      }
    } catch {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Invalid Razorpay webhook JSON payload",
      );
    }

    const eventName = eventPayload?.event ?? "";
    const paymentEntity = eventPayload?.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id;
    let reconciledReference: string | undefined;

    if (
      razorpayOrderId &&
      (eventName === "payment.captured" ||
        eventName === "order.paid" ||
        eventName === "payment.failed")
    ) {
      // ponytail: linear scan over ordersByReference; index providerOrderId -> order when order count grows large
      let matchedOrder: StoredOrderRecord | undefined;
      let matchedAttempt: StoredOrderRecord["paymentAttempts"][number] | undefined;
      for (const order of this.ordersByReference.values()) {
        const attempt = order.paymentAttempts.find(
          (entry) => entry.providerOrderId === razorpayOrderId,
        );
        if (attempt) {
          matchedOrder = order;
          matchedAttempt = attempt;
          break;
        }
      }

      if (matchedOrder && matchedAttempt) {
        if (eventName === "payment.failed") {
          if (
            matchedOrder.paymentStatus !== "paid" &&
            matchedAttempt.status !== "paid" &&
            canTransitionPaymentStatus(matchedOrder.paymentStatus, "failed")
          ) {
            matchedAttempt.status = "failed";
            matchedOrder.paymentStatus = "failed";
            if (paymentEntity?.id) {
              matchedAttempt.providerPaymentId = paymentEntity.id;
            }
            reconciledReference = matchedOrder.publicReference;
          }
        } else {
          // payment.captured / order.paid — require exact INR currency & amount before marking paid
          const amountMatches =
            typeof paymentEntity?.amount === "number" &&
            Number.isFinite(paymentEntity.amount) &&
            paymentEntity.amount === matchedOrder.totalPaise;
          const currencyMatches =
            typeof paymentEntity?.currency === "string" &&
            paymentEntity.currency.toUpperCase() === "INR";

          if (!amountMatches || !currencyMatches) {
            throw new CheckoutDomainError(
              "PAYMENT_NOT_VERIFIED",
              400,
              "Webhook payment amount or currency does not match order total",
            );
          }

          if (matchedOrder.paymentStatus !== "paid") {
            const currentPaymentStatus =
              matchedOrder.paymentStatus === "failed" &&
              canTransitionPaymentStatus("failed", "pending")
                ? "pending"
                : matchedOrder.paymentStatus;

            if (
              canTransitionPaymentStatus(currentPaymentStatus, "paid") &&
              canTransitionOrderStatus({
                from: matchedOrder.orderStatus,
                to: "confirmed",
                paymentStatus: "paid",
                fulfilmentStatus: matchedOrder.fulfilmentStatus,
              })
            ) {
              if (paymentEntity?.id) {
                matchedAttempt.providerPaymentId = paymentEntity.id;
              }
              matchedAttempt.status = "paid";
              matchedOrder.paymentStatus = "paid";
              matchedOrder.orderStatus = "confirmed";
              reconciledReference = matchedOrder.publicReference;

              if (matchedOrder.couponCode) {
                const usedCoupon = this.coupons.find(
                  (c) => c.code === matchedOrder.couponCode,
                );
                if (usedCoupon) {
                  usedCoupon.usedCount += 1;
                  this.persistCoupons();
                }
              }

              await this.notificationService?.sendOrderPaidNotifications({
                publicReference: matchedOrder.publicReference,
                customerName: matchedOrder.customerName,
                customerEmail: matchedOrder.customerEmail,
                customerPhone: matchedOrder.customerPhone,
                totalPaise: matchedOrder.totalPaise,
                deliveryArea: matchedOrder.deliveryArea,
                deliveryDate: matchedOrder.deliveryDate,
                deliverySlotLabel: matchedOrder.deliverySlotLabel,
                items: matchedOrder.items,
              });
            }
          }
        }
      }
    }

    this.processedWebhookEvents.add(eventKey);
    this.persistOrders();
    return {
      processed: true,
      duplicate: false,
      ...(reconciledReference ? { reconciledReference } : {}),
    };
  }

  private customerMatchesOrder(
    order: StoredOrderRecord,
    customer?: { email?: string; phone?: string },
  ): boolean {
    if (!customer) return false;
    const normalizedEmail = customer.email?.trim().toLowerCase();
    const orderEmail = order.customerEmail.trim().toLowerCase();
    if (normalizedEmail && orderEmail && orderEmail === normalizedEmail) {
      return true;
    }
    const customerDigits = (customer.phone ?? "").replace(/\D/g, "").slice(-10);
    const orderDigits = order.customerPhone.replace(/\D/g, "").slice(-10);
    return (
      customerDigits.length === 10 &&
      orderDigits.length === 10 &&
      customerDigits === orderDigits
    );
  }

  getOrderByReference(
    publicReference: string,
    guestToken: string | undefined,
    authenticatedCustomer?: { email?: string; phone?: string },
  ) {
    const order = this.ordersByReference.get(publicReference);
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Order not found");
    }

    const tokenAuthorized = Boolean(
      guestToken && this.hashGuestToken(guestToken) === order.guestTokenHash,
    );
    const customerAuthorized = this.customerMatchesOrder(
      order,
      authenticatedCustomer,
    );

    if (!tokenAuthorized && !customerAuthorized) {
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "Valid guest verification token or matching customer sign-in is required to view order details",
      );
    }

    return {
      publicReference: order.publicReference,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod ?? "razorpay",
      paymentStatus: order.paymentStatus,
      fulfilmentStatus: order.fulfilmentStatus,
      subtotalPaise: order.subtotalPaise,
      discountPaise: order.discountPaise ?? 0,
      couponCode: order.couponCode ?? null,
      deliveryPaise: order.deliveryPaise,
      totalPaise: order.totalPaise,
      currency: order.currency,
      customerName: order.customerName,
      ...(order.recipientName ? { recipientName: order.recipientName } : {}),
      ...(order.recipientPhone ? { recipientPhone: order.recipientPhone } : {}),
      ...(order.giftNote ? { giftNote: order.giftNote } : {}),
      deliveryArea: order.deliveryArea,
      addressLine1: order.addressLine1,
      landmark: order.landmark,
      pincode: order.pincode,
      deliveryDate: order.deliveryDate,
      deliverySlotLabel: order.deliverySlotLabel,
      items: order.items,
      createdAt: order.createdAt,
    };
  }

  listOrdersForCustomer(customer: { email?: string; phone?: string }) {
    if (!customer.email?.trim() && !customer.phone?.trim()) return [];
    return [...this.ordersByReference.values()]
      .filter((order) => this.customerMatchesOrder(order, customer))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((order) => ({
        publicReference: order.publicReference,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod ?? "razorpay",
        paymentStatus: order.paymentStatus,
        fulfilmentStatus: order.fulfilmentStatus,
        subtotalPaise: order.subtotalPaise,
        discountPaise: order.discountPaise ?? 0,
        couponCode: order.couponCode ?? null,
        deliveryPaise: order.deliveryPaise,
        totalPaise: order.totalPaise,
        currency: order.currency,
        deliveryArea: order.deliveryArea,
        deliveryDate: order.deliveryDate,
        deliverySlotLabel: order.deliverySlotLabel,
        items: order.items,
        createdAt: order.createdAt,
      }));
  }

  listOrdersForAdmin(): readonly StoredOrderRecord[] {
    return [...this.ordersByReference.values()].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  markCodOrderPaidForAdmin(publicReference: string) {
    const order = this.ordersByReference.get(publicReference);
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Order not found");
    }
    if ((order.paymentMethod ?? "razorpay") !== "cod") {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "Only Cash on Delivery orders can be manually marked as paid.",
      );
    }
    if (order.orderStatus === "cancelled") {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "Cannot mark a cancelled order as paid.",
      );
    }
    if (order.paymentStatus === "paid") {
      return {
        publicReference: order.publicReference,
        orderStatus: order.orderStatus,
        paymentMethod: "cod" as const,
        paymentStatus: order.paymentStatus,
        fulfilmentStatus: order.fulfilmentStatus,
      };
    }
    if (!canTransitionPaymentStatus(order.paymentStatus, "paid")) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        `Cannot mark payment as paid from state '${order.paymentStatus}'.`,
      );
    }
    order.paymentStatus = "paid";
    this.persistOrders();
    return {
      publicReference: order.publicReference,
      orderStatus: order.orderStatus,
      paymentMethod: "cod" as const,
      paymentStatus: order.paymentStatus,
      fulfilmentStatus: order.fulfilmentStatus,
    };
  }

  updateFulfilmentStatusForAdmin(
    publicReference: string,
    nextStatus: FulfilmentStatus,
  ) {
    const order = this.ordersByReference.get(publicReference);
    if (!order) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Order not found");
    }

    if (!canTransitionFulfilmentStatus(order.fulfilmentStatus, nextStatus)) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        `Cannot transition fulfilment from '${order.fulfilmentStatus}' to '${nextStatus}'`,
      );
    }

    order.fulfilmentStatus = nextStatus;
    if (
      (nextStatus === "delivered" || nextStatus === "picked_up") &&
      canTransitionOrderStatus({
        from: order.orderStatus,
        to: "completed",
        paymentStatus: order.paymentStatus,
        fulfilmentStatus: nextStatus,
      })
    ) {
      order.orderStatus = "completed";
    }
    this.persistOrders();

    return {
      publicReference: order.publicReference,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod ?? "razorpay",
      paymentStatus: order.paymentStatus,
      fulfilmentStatus: order.fulfilmentStatus,
    };
  }

  trackOrderByReferenceAndContact(rawInput: unknown) {
    const schema = z.object({
      publicReference: z.string().trim().min(4).max(64),
      contact: z.string().trim().min(5).max(160),
    });
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        "Order reference and email or phone are required.",
      );
    }

    const ref = parsed.data.publicReference.trim().toUpperCase();
    const order =
      this.ordersByReference.get(ref) ??
      this.ordersByReference.get(parsed.data.publicReference.trim());
    if (!order) {
      throw new CheckoutDomainError(
        "NOT_FOUND",
        404,
        "No matching order found for that reference and contact.",
      );
    }

    const rawContact = parsed.data.contact.trim().toLowerCase();
    const contactDigits = rawContact.replace(/\D/g, "").slice(-10);
    const orderDigits = order.customerPhone.replace(/\D/g, "").slice(-10);
    const orderEmail = order.customerEmail.trim().toLowerCase();
    const matchesEmail = Boolean(orderEmail) && orderEmail === rawContact;
    const matchesPhone =
      contactDigits.length === 10 &&
      orderDigits.length === 10 &&
      contactDigits === orderDigits;

    if (!matchesEmail && !matchesPhone) {
      throw new CheckoutDomainError(
        "NOT_FOUND",
        404,
        "No matching order found for that reference and contact.",
      );
    }

    return {
      publicReference: order.publicReference,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod ?? "razorpay",
      paymentStatus: order.paymentStatus,
      fulfilmentStatus: order.fulfilmentStatus,
      deliveryArea: order.deliveryArea,
      deliveryDate: order.deliveryDate,
      deliverySlotLabel: order.deliverySlotLabel,
      totalPaise: order.totalPaise,
      items: order.items.map((item) => ({
        productTitle: item.productTitle,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
      })),
      createdAt: order.createdAt,
    };
  }
}
