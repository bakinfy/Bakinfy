import { randomUUID } from "node:crypto";
import { HealthSuccessEnvelopeSchema } from "@bakinfy/contracts";
import { DATABASE_OWNERSHIP_BOUNDARY } from "@bakinfy/database";
import {
  getLiveDeliverySnapshot,
  type DeliveryAreaOption,
  type ServerCatalogueCategory,
  type ServerCatalogueProduct,
  type ServerOutletRecord,
} from "./modules/catalogue/catalogue.store.js";
import { requireAdminClaims } from "./modules/admin/admin-auth.js";
import { AdminControlService } from "./modules/admin/admin-control.service.js";
import { AdminService, type AdminQuoteRecord } from "./modules/admin/admin.service.js";
import {
  requireCustomerClaims,
  verifyCustomerSessionToken,
} from "./modules/auth/customer-auth.js";
import {
  CheckoutDomainError,
  CheckoutService,
} from "./modules/checkout/checkout.service.js";
import { NotificationService } from "./modules/notifications/notification.service.js";
import { requirePartnerClaims } from "./modules/partners/partner-auth.js";
import {
  PartnersService,
  type PartnerAccountRecord,
  type PartnerDailyStockLog,
  type PartnerDispatchOrder,
} from "./modules/partners/partners.service.js";
import { RuntimePersistenceService } from "./modules/persistence/runtime-persistence.service.js";

export interface BackendDispatchInput {
  method: string;
  /** Route path relative to /v1 or /api, e.g. "/admin/products" or "checkout/orders" */
  path: string;
  query?: Record<string, string | undefined>;
  body?: unknown;
  rawBody?: Buffer;
  headers?: Record<string, string | undefined>;
  clientKey?: string;
}

export type BackendDispatchResult =
  | {
      kind: "json";
      status: number;
      payload: unknown;
    }
  | {
      kind: "binary";
      status: number;
      buffer: Buffer;
      contentType: string;
      cacheControl: string;
    };

interface ThrottleBucket {
  count: number;
  resetAt: number;
}

type HydrationScope =
  | "notifications"
  | "control"
  | "checkout"
  | "admin"
  | "partners";

const ALL_HYDRATION_SCOPES: readonly HydrationScope[] = [
  "notifications",
  "control",
  "checkout",
  "admin",
  "partners",
];

const SCOPE_NAMESPACES: Record<HydrationScope, readonly string[]> = {
  notifications: ["notification_logs"],
  control: ["control_tower"],
  checkout: ["checkout_orders", "checkout_coupons"],
  admin: ["live_store"],
  partners: ["partner_store"],
};

function getAdminReadScopes(cleanPath: string): readonly HydrationScope[] | null {
  if (cleanPath === "/admin/session" || cleanPath === "/admin/media/library") {
    return [];
  }
  if (
    cleanPath === "/admin/products" ||
    cleanPath === "/admin/categories" ||
    cleanPath === "/admin/site-content" ||
    cleanPath === "/admin/locations" ||
    cleanPath === "/admin/delivery" ||
    cleanPath === "/admin/invoice-profile" ||
    cleanPath === "/admin/quotes"
  ) {
    return ["admin"];
  }
  if (
    cleanPath === "/admin/orders" ||
    cleanPath.startsWith("/admin/orders/") ||
    cleanPath === "/admin/coupons"
  ) {
    return ["checkout"];
  }
  if (cleanPath === "/admin/notifications") {
    return ["notifications"];
  }
  if (cleanPath === "/admin/overview") {
    return ["admin", "checkout"];
  }
  if (cleanPath === "/admin/partners" || cleanPath.startsWith("/admin/partners/")) {
    return ["admin", "partners"];
  }
  if (cleanPath === "/admin/control") {
    return ["control", "partners", "admin"];
  }
  return null;
}

function readHeader(
  headers: Record<string, string | undefined> | undefined,
  name: string,
): string | undefined {
  if (!headers) return undefined;
  const direct = headers[name];
  if (direct !== undefined) return direct;
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) {
      return v;
    }
  }
  return undefined;
}

function getBearerOrHeaderToken(
  headers: Record<string, string | undefined> | undefined,
  headerName: string,
): string | undefined {
  const direct = readHeader(headers, headerName);
  if (direct) return direct;
  const auth = readHeader(headers, "authorization");
  if (auth && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return undefined;
}

export class BakinfyEngine {
  readonly persistence: RuntimePersistenceService;
  readonly notificationService: NotificationService;
  readonly controlService: AdminControlService;
  readonly checkoutService: CheckoutService;
  readonly adminService: AdminService;
  readonly partnersService: PartnersService;

  private readonly lastHydratedAtByScope: Record<HydrationScope, number> = {
    notifications: 0,
    control: 0,
    checkout: 0,
    admin: 0,
    partners: 0,
  };
  private readonly inFlightByScope: Partial<Record<HydrationScope, Promise<void>>> = {};
  private readonly throttleBuckets = new Map<string, ThrottleBucket>();

  constructor() {
    this.persistence = new RuntimePersistenceService();
    this.notificationService = new NotificationService(this.persistence);
    this.controlService = new AdminControlService(this.persistence);
    this.checkoutService = new CheckoutService(
      this.persistence,
      this.notificationService,
    );
    this.adminService = new AdminService(
      this.checkoutService,
      this.controlService,
      this.persistence,
      this.notificationService,
    );
    this.partnersService = new PartnersService(
      this.adminService,
      this.checkoutService,
      this.controlService,
      this.persistence,
    );
  }

  private async hydrateScope(scope: HydrationScope): Promise<void> {
    switch (scope) {
      case "notifications":
        await this.notificationService.onModuleInit();
        break;
      case "control":
        await this.controlService.onModuleInit();
        break;
      case "checkout":
        await this.checkoutService.onModuleInit();
        break;
      case "admin":
        await this.adminService.onModuleInit();
        break;
      case "partners":
        await this.partnersService.onModuleInit();
        break;
    }
  }

  private isScopeStale(scope: HydrationScope, maxAgeMs: number): boolean {
    const last = this.lastHydratedAtByScope[scope];
    if (last === 0) return true;
    return (
      process.env.VERCEL === "1" &&
      this.persistence.isCloudStoreActive() &&
      Date.now() - last > maxAgeMs
    );
  }

  private async ensureScopes(
    scopes: readonly HydrationScope[],
    maxAgeMs = 5_000,
  ): Promise<void> {
    if (scopes.length === 0) return;

    const pendingToAwait: Promise<void>[] = [];
    const scopesToLoad: HydrationScope[] = [];

    for (const scope of scopes) {
      const inFlight = this.inFlightByScope[scope];
      if (inFlight) {
        pendingToAwait.push(inFlight);
      } else if (this.isScopeStale(scope, maxAgeMs)) {
        scopesToLoad.push(scope);
      }
    }

    if (scopesToLoad.length > 0) {
      const namespaces = [
        ...new Set(scopesToLoad.flatMap((scope) => SCOPE_NAMESPACES[scope])),
      ];
      const batchPromise = this.persistence
        .withPreloadedSnapshots(namespaces, async () => {
          await Promise.all(scopesToLoad.map((scope) => this.hydrateScope(scope)));
        })
        .then(() => {
          const failed = this.persistence.didLastLoadFail();
          const now = failed ? 0 : Date.now();
          for (const scope of scopesToLoad) {
            this.lastHydratedAtByScope[scope] = now;
          }
        })
        .finally(() => {
          for (const scope of scopesToLoad) {
            if (this.inFlightByScope[scope] === batchPromise) {
              delete this.inFlightByScope[scope];
            }
          }
        });

      for (const scope of scopesToLoad) {
        this.inFlightByScope[scope] = batchPromise;
      }
      pendingToAwait.push(batchPromise);
    }

    if (pendingToAwait.length > 0) {
      await Promise.all(pendingToAwait);
    }
  }

  async init(): Promise<void> {
    await this.ensureScopes(ALL_HYDRATION_SCOPES, 5_000);
  }

  async initPublic(): Promise<void> {
    await this.ensureScopes(["admin"], 45_000);
  }

  private enforceThrottle(
    routeKey: string,
    clientKey: string,
    limit: number,
    ttlMs = 60_000,
  ): void {
    const key = `${routeKey}:${clientKey}`;
    const now = Date.now();
    const current = this.throttleBuckets.get(key);
    if (!current || current.resetAt <= now) {
      this.throttleBuckets.set(key, { count: 1, resetAt: now + ttlMs });
      return;
    }
    if (current.count >= limit) {
      throw new CheckoutDomainError(
        "RATE_LIMITED",
        429,
        "Too many requests. Please wait a minute before retrying.",
      );
    }
    current.count += 1;
  }

  async dispatch(input: BackendDispatchInput): Promise<BackendDispatchResult> {
    const method = input.method.toUpperCase();
    const cleanPath =
      "/" +
      input.path
        .replace(/^\/+/, "")
        .replace(/^v1\/?/, "")
        .replace(/\/+$/, "");

    const isFastPublicGet =
      method === "GET" &&
      (cleanPath === "/catalogue" ||
        cleanPath.startsWith("/catalogue/products/") ||
        cleanPath === "/site-content" ||
        cleanPath === "/locations" ||
        cleanPath === "/serviceability" ||
        cleanPath === "/invoice-profile" ||
        cleanPath === "/delivery/options");

    const adminReadScopes =
      method === "GET" && cleanPath.startsWith("/admin/")
        ? getAdminReadScopes(cleanPath)
        : null;

    const skipsSnapshotHydration =
      (method === "GET" &&
        (cleanPath === "/health" || cleanPath.startsWith("/media/"))) ||
      (method === "POST" &&
        (cleanPath === "/admin/media/upload" ||
          cleanPath === "/admin/media/upload-url"));

    if (skipsSnapshotHydration) {
      // Static media & direct upload endpoints require zero cloud snapshot hydration
    } else if (isFastPublicGet) {
      await this.initPublic();
    } else if (adminReadScopes !== null) {
      await this.ensureScopes(adminReadScopes, 5_000);
    } else {
      await this.init();
    }
    const requestId =
      readHeader(input.headers, "x-request-id") ?? `req_${randomUUID().slice(0, 8)}`;
    const clientKey = input.clientKey ?? "local";

    const ok = (data: unknown, status = 200): BackendDispatchResult => ({
      kind: "json",
      status,
      payload: { data, meta: { requestId, cursor: null } },
    });

    try {
      // --- Health ---
      if (method === "GET" && cleanPath === "/health") {
        const pgOk = await this.persistence.pingPostgres();
        const payload = HealthSuccessEnvelopeSchema.parse({
          data: {
            status: "ok",
            service: `bakinfy-web-bff (${DATABASE_OWNERSHIP_BOUNDARY}${pgOk ? ":pg" : ""})`,
            version: "0.1.0",
            timestamp: new Date().toISOString(),
          },
          meta: { requestId, cursor: null },
        });
        return { kind: "json", status: 200, payload };
      }

      // --- Public Catalogue, Site Content, Locations, Serviceability ---
      if (method === "GET" && cleanPath === "/catalogue") {
        return ok({
          ...this.adminService.getPublicCatalogue(),
          storeHydrated: this.adminService.isHydratedFromStore(),
        });
      }

      if (method === "GET" && cleanPath.startsWith("/catalogue/products/")) {
        const slug = decodeURIComponent(
          cleanPath.slice("/catalogue/products/".length),
        );
        return ok({ product: this.adminService.getPublicProduct(slug) });
      }

      if (method === "GET" && cleanPath === "/site-content") {
        return ok({ siteContent: this.adminService.getPublicSiteContent() });
      }

      if (method === "GET" && cleanPath === "/locations") {
        return ok({ outlets: this.adminService.getPublicOutlets() });
      }

      if (method === "GET" && cleanPath === "/serviceability") {
        return ok(this.adminService.searchServiceability(input.query?.q ?? ""));
      }

      if (method === "GET" && cleanPath === "/invoice-profile") {
        return ok({ invoiceProfile: this.adminService.getInvoiceProfile() });
      }

      if (method === "GET" && cleanPath === "/delivery/options") {
        const snapshot = getLiveDeliverySnapshot();
        return ok({
          areas: snapshot.areas.filter((a) => a.isActive !== false),
          slots: snapshot.slots,
          outlets: snapshot.outlets.filter((o) => o.isPublished),
        });
      }

      // --- Public Custom Cake Quotes & Contact Enquiries ---
      if (method === "POST" && cleanPath === "/quotes/custom") {
        this.enforceThrottle("quotes/custom", clientKey, 10, 60_000);
        return ok(await this.adminService.submitCustomQuote(input.body), 201);
      }

      if (method === "POST" && cleanPath === "/enquiries/contact") {
        this.enforceThrottle("enquiries/contact", clientKey, 10, 60_000);
        return ok(await this.adminService.submitContactEnquiry(input.body), 201);
      }

      // --- Checkout & Guest Order Tracking ---
      if (method === "POST" && cleanPath === "/checkout/orders") {
        this.enforceThrottle("checkout/orders", clientKey, 20, 60_000);
        const result = await this.checkoutService.createGuestOrder(input.body);
        return ok(result, 201);
      }

      if (method === "POST" && cleanPath === "/checkout/coupon-preview") {
        this.enforceThrottle("checkout/coupon-preview", clientKey, 30, 60_000);
        return ok(this.checkoutService.previewCoupon(input.body));
      }

      if (method === "POST" && cleanPath === "/checkout/razorpay/verify") {
        this.enforceThrottle("checkout/razorpay/verify", clientKey, 25, 60_000);
        const result = await this.checkoutService.verifyRazorpayPayment(input.body);
        return ok(result, 201);
      }

      if (
        method === "POST" &&
        (cleanPath === "/webhooks/razorpay" ||
          cleanPath === "/checkout/webhooks/razorpay")
      ) {
        const signature = readHeader(input.headers, "x-razorpay-signature");
        const eventId = readHeader(input.headers, "x-razorpay-event-id");
        const rawBuf =
          input.rawBody ??
          Buffer.from(
            typeof input.body === "string"
              ? input.body
              : JSON.stringify(input.body ?? {}),
            "utf8",
          );
        const result = await this.checkoutService.processRazorpayWebhook(
          rawBuf,
          signature,
          eventId,
        );
        return ok(result, 201);
      }

      if (method === "POST" && cleanPath === "/orders/track") {
        this.enforceThrottle("orders/track", clientKey, 15, 60_000);
        return ok(this.checkoutService.trackOrderByReferenceAndContact(input.body));
      }

      if (method === "GET" && cleanPath.startsWith("/orders/")) {
        this.enforceThrottle("orders/read", clientKey, 30, 60_000);
        const reference = decodeURIComponent(cleanPath.slice("/orders/".length));
        const tokenHeader = readHeader(input.headers, "x-guest-order-token");
        const customerClaims = verifyCustomerSessionToken(
          getBearerOrHeaderToken(input.headers, "x-customer-session"),
        );
        return ok(
          this.checkoutService.getOrderByReference(
            reference,
            tokenHeader ?? input.query?.token,
            customerClaims
              ? { email: customerClaims.email, phone: customerClaims.phone }
              : undefined,
          ),
        );
      }

      if (method === "GET" && cleanPath === "/account/overview") {
        const customerToken = getBearerOrHeaderToken(
          input.headers,
          "x-customer-session",
        );
        const claims = requireCustomerClaims(customerToken);
        return ok({
          customer: {
            id: claims.sub,
            email: claims.email ?? null,
            phone: claims.phone ?? null,
            name: claims.name,
            provider: claims.provider,
          },
          orders: this.checkoutService.listOrdersForCustomer({
            email: claims.email,
            phone: claims.phone,
          }),
          quotes: this.adminService.listQuotesForCustomer({
            email: claims.email,
            phone: claims.phone,
          }),
        });
      }

      // --- Local Media Fallback ---
      if (method === "GET" && cleanPath.startsWith("/media/")) {
        const filename = decodeURIComponent(cleanPath.slice("/media/".length));
        const file = this.adminService.readMediaFile(filename);
        return {
          kind: "binary",
          status: 200,
          buffer: file.buffer,
          contentType: file.contentType,
          cacheControl: "public, max-age=31536000, immutable",
        };
      }

      // --- Admin Auth ---
      if (method === "POST" && cleanPath === "/admin/auth/login") {
        this.enforceThrottle("admin/auth/login", clientKey, 15, 60_000);
        return ok(this.adminService.authenticateStaff(input.body), 201);
      }

      if (method === "POST" && cleanPath === "/admin/auth/otp/send") {
        this.enforceThrottle("admin/auth/otp/send", clientKey, 10, 60_000);
        return ok(await this.adminService.sendStaffEmailOtp(input.body));
      }

      if (method === "POST" && cleanPath === "/admin/auth/otp/verify") {
        this.enforceThrottle("admin/auth/otp/verify", clientKey, 15, 60_000);
        return ok(await this.adminService.verifyStaffEmailOtp(input.body), 201);
      }

      const adminToken = getBearerOrHeaderToken(input.headers, "x-admin-session");

      if (method === "GET" && cleanPath === "/admin/session") {
        const claims = requireAdminClaims(adminToken);
        return ok({
          email: claims.email,
          name: claims.name ?? claims.email,
          staffRole: claims.staffRole,
          aal: claims.aal,
        });
      }

      if (method === "GET" && cleanPath === "/admin/overview") {
        requireAdminClaims(adminToken);
        return ok(this.adminService.getOverview());
      }

      if (method === "GET" && cleanPath === "/admin/products") {
        requireAdminClaims(adminToken);
        return ok({ products: this.adminService.listProducts() });
      }

      if (method === "POST" && cleanPath === "/admin/products") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok({ product: this.adminService.createProduct(input.body) }, 201);
      }

      if (cleanPath.startsWith("/admin/products/")) {
        const rest = cleanPath.slice("/admin/products/".length);
        const variantSep = rest.indexOf("/variants/");
        if (method === "PATCH" && variantSep !== -1) {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          const slug = decodeURIComponent(rest.slice(0, variantSep));
          const variantId = decodeURIComponent(
            rest.slice(variantSep + "/variants/".length),
          );
          return ok({
            variant: this.adminService.updateVariantPrice(
              slug,
              variantId,
              input.body,
              claims,
            ),
          });
        }
        const slug = decodeURIComponent(rest);
        if (method === "PATCH") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok({ product: this.adminService.updateProduct(slug, input.body) });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.adminService.deleteProduct(slug, claims));
        }
      }

      if (method === "POST" && cleanPath === "/admin/media/upload-url") {
        requireAdminClaims(adminToken, ["owner"]);
        const uploadTarget = await this.adminService.createMediaUploadUrl(input.body);
        return ok(uploadTarget);
      }

      if (method === "POST" && cleanPath === "/admin/media/upload") {
        requireAdminClaims(adminToken, ["owner"]);
        const media = input.rawBody
          ? await this.adminService.uploadMediaBuffer(input.body, input.rawBody)
          : await this.adminService.uploadMedia(input.body);
        return ok({ media }, 201);
      }

      if (method === "GET" && cleanPath === "/admin/media/library") {
        requireAdminClaims(adminToken, ["owner"]);
        const items = await this.adminService.listMediaLibrary();
        return ok({ items });
      }

      if (method === "GET" && cleanPath === "/admin/orders") {
        requireAdminClaims(adminToken);
        return ok({ orders: this.adminService.listOrders() });
      }

      if (
        method === "PATCH" &&
        cleanPath.startsWith("/admin/orders/") &&
        cleanPath.endsWith("/mark-paid")
      ) {
        const claims = requireAdminClaims(adminToken, [
          "owner",
          "kitchen_dispatch",
        ]);
        const reference = decodeURIComponent(
          cleanPath.slice("/admin/orders/".length, -"/mark-paid".length),
        );
        return ok({
          order: this.adminService.markOrderCodPaid(reference, claims),
        });
      }

      if (
        method === "PATCH" &&
        cleanPath.startsWith("/admin/orders/") &&
        cleanPath.endsWith("/fulfilment")
      ) {
        const claims = requireAdminClaims(adminToken, [
          "owner",
          "kitchen_dispatch",
        ]);
        const reference = decodeURIComponent(
          cleanPath.slice("/admin/orders/".length, -"/fulfilment".length),
        );
        return ok({
          order: this.adminService.updateOrderFulfilment(
            reference,
            input.body,
            claims,
          ),
        });
      }

      if (method === "GET" && cleanPath.startsWith("/admin/orders/")) {
        requireAdminClaims(adminToken);
        const reference = decodeURIComponent(
          cleanPath.slice("/admin/orders/".length),
        );
        return ok(this.adminService.getOrderForAdmin(reference));
      }

      if (method === "GET" && cleanPath === "/admin/invoice-profile") {
        requireAdminClaims(adminToken);
        return ok({ invoiceProfile: this.adminService.getInvoiceProfile() });
      }

      if (method === "PATCH" && cleanPath === "/admin/invoice-profile") {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        return ok({
          invoiceProfile: this.adminService.updateInvoiceProfile(
            input.body,
            claims,
          ),
        });
      }

      if (method === "GET" && cleanPath === "/admin/quotes") {
        requireAdminClaims(adminToken);
        return ok({ quotes: this.adminService.listQuotes() });
      }

      if (cleanPath.startsWith("/admin/quotes/")) {
        const ref = decodeURIComponent(cleanPath.slice("/admin/quotes/".length));
        if (method === "PATCH") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok({
            quote: await this.adminService.updateQuote(ref, input.body),
          });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.adminService.deleteQuote(ref, claims));
        }
      }

      if (method === "GET" && cleanPath === "/admin/notifications") {
        requireAdminClaims(adminToken);
        return ok(this.notificationService.getChannelStatus());
      }

      if (method === "GET" && cleanPath === "/admin/coupons") {
        requireAdminClaims(adminToken);
        return ok({ coupons: this.checkoutService.listCouponsForAdmin() });
      }

      if (method === "POST" && cleanPath === "/admin/coupons") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok(
          { coupon: this.checkoutService.createCouponForAdmin(input.body) },
          201,
        );
      }

      if (cleanPath.startsWith("/admin/coupons/")) {
        const id = decodeURIComponent(cleanPath.slice("/admin/coupons/".length));
        if (method === "PATCH") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok({
            coupon: this.checkoutService.updateCouponForAdmin(id, input.body),
          });
        }
        if (method === "DELETE") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok(this.checkoutService.deleteCouponForAdmin(id));
        }
      }

      if (method === "GET" && cleanPath === "/admin/delivery") {
        requireAdminClaims(adminToken);
        return ok(this.adminService.getDeliveryConfig());
      }

      if (method === "POST" && cleanPath === "/admin/delivery/areas") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok(
          { area: this.adminService.createDeliveryArea(input.body) },
          201,
        );
      }

      if (method === "POST" && cleanPath === "/admin/delivery/areas/bulk") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok(this.adminService.bulkImportDeliveryAreas(input.body));
      }

      if (method === "PATCH" && cleanPath === "/admin/delivery/areas/bulk-status") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok(this.adminService.bulkUpdateDeliveryAreasByPincode(input.body));
      }

      if (cleanPath.startsWith("/admin/delivery/areas/")) {
        const id = decodeURIComponent(
          cleanPath.slice("/admin/delivery/areas/".length),
        );
        if (method === "PATCH") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok({
            area: this.adminService.updateDeliveryAreaFee(id, input.body),
          });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.adminService.deleteDeliveryArea(id, claims));
        }
      }

      if (method === "GET" && cleanPath === "/admin/categories") {
        requireAdminClaims(adminToken);
        return ok({ categories: this.adminService.listCategories() });
      }

      if (method === "POST" && cleanPath === "/admin/categories") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok(
          { category: this.adminService.createCategory(input.body) },
          201,
        );
      }

      if (cleanPath.startsWith("/admin/categories/")) {
        const slug = decodeURIComponent(
          cleanPath.slice("/admin/categories/".length),
        );
        if (method === "PATCH") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok({
            category: this.adminService.updateCategory(slug, input.body),
          });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.adminService.deleteCategory(slug, claims));
        }
      }

      if (method === "GET" && cleanPath === "/admin/site-content") {
        requireAdminClaims(adminToken);
        return ok({ siteContent: this.adminService.getSiteContent() });
      }

      if (method === "PATCH" && cleanPath === "/admin/site-content") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok({
          siteContent: this.adminService.updateSiteContent(input.body),
        });
      }

      if (method === "GET" && cleanPath === "/admin/locations") {
        requireAdminClaims(adminToken);
        return ok({ outlets: this.adminService.listOutlets() });
      }

      if (method === "POST" && cleanPath === "/admin/locations") {
        requireAdminClaims(adminToken, ["owner"]);
        return ok({ outlet: this.adminService.createOutlet(input.body) }, 201);
      }

      if (cleanPath.startsWith("/admin/locations/")) {
        const id = decodeURIComponent(
          cleanPath.slice("/admin/locations/".length),
        );
        if (method === "PATCH") {
          requireAdminClaims(adminToken, ["owner"]);
          return ok({ outlet: this.adminService.updateOutlet(id, input.body) });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.adminService.deleteOutlet(id, claims));
        }
      }

      // --- Admin Control Tower ---
      if (method === "GET" && cleanPath === "/admin/control") {
        const claims = requireAdminClaims(adminToken);
        const isOwner = claims.staffRole === "owner";
        return ok({
          currentUser: {
            email: claims.email,
            name: claims.name ?? claims.email,
            staffRole: claims.staffRole,
          },
          fraudSignals: this.partnersService.getFraudControlSignals(),
          pendingRequestsCount: this.controlService.getPendingRequestCount(),
          approvalRequests: this.controlService.listApprovalRequests(),
          auditLogs: isOwner
            ? this.controlService.listAuditLogs(120)
            : this.controlService
                .listAuditLogs(40)
                .filter((entry) => entry.actorEmail === claims.email),
          archiveVault: isOwner ? this.controlService.listArchiveVault() : [],
          staffAccounts: isOwner ? this.controlService.listStaffAccounts() : [],
        });
      }

      if (method === "POST" && cleanPath === "/admin/control/requests") {
        const claims = requireAdminClaims(adminToken);
        return ok(
          {
            approvalRequest: this.controlService.createApprovalRequest(
              input.body,
              claims,
            ),
          },
          201,
        );
      }

      if (
        method === "PATCH" &&
        cleanPath.startsWith("/admin/control/requests/")
      ) {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        const id = decodeURIComponent(
          cleanPath.slice("/admin/control/requests/".length),
        );
        const parsed = this.controlService.parseResolution(input.body);
        const pending = this.controlService.getApprovalRequest(id);

        if (parsed.decision === "approved") {
          const reason = `${pending.reason} (Requested by ${pending.requestedByEmail})`;
          switch (pending.entityType) {
            case "product":
              this.adminService.deleteProduct(pending.targetKey, claims, reason);
              break;
            case "category":
              this.adminService.deleteCategory(pending.targetKey, claims, reason);
              break;
            case "quote":
              this.adminService.deleteQuote(pending.targetKey, claims, reason);
              break;
            case "delivery_area":
              this.adminService.deleteDeliveryArea(
                pending.targetKey,
                claims,
                reason,
              );
              break;
            case "outlet":
              this.adminService.deleteOutlet(pending.targetKey, claims, reason);
              break;
            case "partner":
              this.partnersService.adminDeletePartner(
                pending.targetKey,
                claims,
                reason,
              );
              break;
            case "partner_order":
              this.partnersService.adminDeletePartnerOrder(
                pending.targetKey,
                claims,
                reason,
              );
              break;
            case "stock_log":
              this.partnersService.adminDeleteStockLog(
                pending.targetKey,
                claims,
                reason,
              );
              break;
          }
        }

        const resolved = this.controlService.markRequestResolved(
          id,
          parsed.decision,
          claims,
          parsed.resolutionNote,
        );
        return ok({ approvalRequest: resolved });
      }

      if (
        method === "POST" &&
        cleanPath.startsWith("/admin/control/archive/") &&
        cleanPath.endsWith("/restore")
      ) {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        const id = decodeURIComponent(
          cleanPath.slice("/admin/control/archive/".length, -"/restore".length),
        );
        const archived = this.controlService.getArchivedItem(id);
        switch (archived.entityType) {
          case "product":
            this.adminService.restoreProduct(
              archived.payload as ServerCatalogueProduct,
            );
            break;
          case "category":
            this.adminService.restoreCategory(
              archived.payload as ServerCatalogueCategory,
            );
            break;
          case "quote":
            this.adminService.restoreQuote(archived.payload as AdminQuoteRecord);
            break;
          case "delivery_area":
            this.adminService.restoreDeliveryArea(
              archived.payload as DeliveryAreaOption,
            );
            break;
          case "outlet":
            this.adminService.restoreOutlet(
              archived.payload as ServerOutletRecord,
            );
            break;
          case "partner":
            this.partnersService.restorePartner(
              archived.payload as PartnerAccountRecord,
            );
            break;
          case "partner_order":
            this.partnersService.restorePartnerOrder(
              archived.payload as PartnerDispatchOrder,
            );
            break;
          case "stock_log":
            this.partnersService.restoreStockLog(
              archived.payload as PartnerDailyStockLog,
            );
            break;
        }
        return ok(
          {
            archived: this.controlService.markArchiveRestored(id, claims),
          },
          201,
        );
      }

      if (method === "POST" && cleanPath === "/admin/control/staff") {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        return ok(
          { staff: this.controlService.createStaffAccount(input.body, claims) },
          201,
        );
      }

      if (method === "PATCH" && cleanPath.startsWith("/admin/control/staff/")) {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        const id = decodeURIComponent(
          cleanPath.slice("/admin/control/staff/".length),
        );
        return ok({
          staff: this.controlService.updateStaffAccount(id, input.body, claims),
        });
      }

      // --- Admin Partner Factory Tower ---
      if (method === "GET" && cleanPath === "/admin/partners") {
        requireAdminClaims(adminToken);
        return ok(this.partnersService.getAdminFactoryOverview());
      }

      if (
        method === "PATCH" &&
        cleanPath === "/admin/partners/commercial-config"
      ) {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        return ok({
          commercialConfig: this.partnersService.adminUpdateCommercialConfig(
            input.body,
            claims,
          ),
        });
      }

      if (cleanPath.startsWith("/admin/partners/orders/")) {
        const ref = decodeURIComponent(
          cleanPath.slice("/admin/partners/orders/".length),
        );
        if (method === "GET") {
          requireAdminClaims(adminToken);
          return ok(this.partnersService.getPartnerOrderInvoice(ref, null));
        }
        if (method === "PATCH") {
          const claims = requireAdminClaims(adminToken, [
            "owner",
            "kitchen_dispatch",
            "accounts",
          ]);
          return ok({
            order: this.partnersService.adminUpdatePartnerOrder(
              ref,
              input.body,
              claims,
            ),
          });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.partnersService.adminDeletePartnerOrder(ref, claims));
        }
      }

      if (
        method === "DELETE" &&
        cleanPath.startsWith("/admin/partners/stock-logs/")
      ) {
        const claims = requireAdminClaims(adminToken, ["owner"]);
        const id = decodeURIComponent(
          cleanPath.slice("/admin/partners/stock-logs/".length),
        );
        return ok(this.partnersService.adminDeleteStockLog(id, claims));
      }

      if (cleanPath.startsWith("/admin/partners/")) {
        const id = decodeURIComponent(cleanPath.slice("/admin/partners/".length));
        if (method === "PATCH") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok({
            partner: this.partnersService.adminUpdatePartner(
              id,
              input.body,
              claims,
            ),
          });
        }
        if (method === "DELETE") {
          const claims = requireAdminClaims(adminToken, ["owner"]);
          return ok(this.partnersService.adminDeletePartner(id, claims));
        }
      }

      // --- Public & Authenticated Partner Portal ---
      if (method === "GET" && cleanPath === "/partners/program") {
        return ok(this.partnersService.getPublicPartnerProgram());
      }

      if (method === "POST" && cleanPath === "/partners/apply") {
        this.enforceThrottle("partners/apply", clientKey, 10, 60_000);
        return ok(this.partnersService.applyForPartner(input.body), 201);
      }

      if (method === "POST" && cleanPath === "/partners/login") {
        this.enforceThrottle("partners/login", clientKey, 15, 60_000);
        return ok(this.partnersService.authenticatePartner(input.body));
      }

      const partnerToken = getBearerOrHeaderToken(
        input.headers,
        "x-partner-session",
      );

      if (method === "GET" && cleanPath === "/partners/portal") {
        const claims = requirePartnerClaims(partnerToken);
        return ok(this.partnersService.getPartnerPortalData(claims.partnerId));
      }

      if (method === "POST" && cleanPath === "/partners/orders") {
        const claims = requirePartnerClaims(partnerToken);
        return ok(
          {
            order: this.partnersService.createPartnerOrder(
              claims.partnerId,
              input.body,
            ),
          },
          201,
        );
      }

      if (
        method === "PATCH" &&
        cleanPath.startsWith("/partners/orders/") &&
        cleanPath.endsWith("/receive")
      ) {
        const claims = requirePartnerClaims(partnerToken);
        const ref = decodeURIComponent(
          cleanPath.slice("/partners/orders/".length, -"/receive".length),
        );
        return ok({
          order: this.partnersService.confirmOrderReceived(claims.partnerId, ref),
        });
      }

      if (method === "GET" && cleanPath.startsWith("/partners/orders/")) {
        const claims = requirePartnerClaims(partnerToken);
        const ref = decodeURIComponent(
          cleanPath.slice("/partners/orders/".length),
        );
        return ok(
          this.partnersService.getPartnerOrderInvoice(ref, claims.partnerId),
        );
      }

      if (method === "POST" && cleanPath === "/partners/stock-logs") {
        const claims = requirePartnerClaims(partnerToken);
        return ok(
          {
            log: this.partnersService.submitDailyStockLog(
              claims.partnerId,
              input.body,
            ),
          },
          201,
        );
      }

      return {
        kind: "json",
        status: 404,
        payload: {
          error: {
            code: "NOT_FOUND",
            message: `Unknown backend route: ${method} ${cleanPath}`,
          },
          meta: { requestId, cursor: null },
        },
      };
    } catch (err) {
      if (err instanceof CheckoutDomainError) {
        return {
          kind: "json",
          status: err.statusCode,
          payload: {
            error: {
              code: err.code,
              message: err.message,
            },
            meta: { requestId, cursor: null },
          },
        };
      }
      console.error(`[BakinfyEngine] Unhandled error on ${method} ${cleanPath}:`, err);
      return {
        kind: "json",
        status: 500,
        payload: {
          error: {
            code: "INTERNAL_ERROR",
            message: "Unexpected server error while processing BAKINFY request.",
          },
          meta: { requestId, cursor: null },
        },
      };
    } finally {
      await this.persistence.flush();
    }
  }
}

const globalForBakinfy = globalThis as typeof globalThis & {
  __bakinfyEngine?: BakinfyEngine;
};

export function createBakinfyEngine(): BakinfyEngine {
  return new BakinfyEngine();
}

export function getBakinfyEngine(): BakinfyEngine {
  if (!globalForBakinfy.__bakinfyEngine) {
    globalForBakinfy.__bakinfyEngine = new BakinfyEngine();
  }
  return globalForBakinfy.__bakinfyEngine;
}
