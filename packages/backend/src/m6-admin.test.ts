import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BakinfyEngine } from "./engine.js";
import { signAdminSessionToken } from "./modules/admin/admin-auth.js";
import { CheckoutService } from "./modules/checkout/checkout.service.js";
import { createBackendTestApp } from "./test-harness.js";

describe("M6 Admin AAL2 Auth, Catalogue Management, Orders & Quotes", () => {
  it("enforces AAL2 Admin auth and allows product, order fulfilment, quote, and delivery management", async () => {
    const app = await createBackendTestApp();
    await app.init();

    try {
      // 1. Unauthenticated access to /v1/admin/overview MUST return 401
      const unauthRes = await app.inject({
        method: "GET",
        url: "/v1/admin/overview",
      });
      assert.equal(unauthRes.statusCode, 401);

      // 2. Bad MFA code MUST fail with 401
      const badLoginRes = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "000000",
        },
      });
      assert.equal(badLoginRes.statusCode, 401);

      // 3. Valid staff login returns signed AAL2 session token
      const loginRes = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "123456",
        },
      });
      assert.equal(loginRes.statusCode, 201);
      const token = loginRes.json().data.token as string;
      assert.ok(token.length > 20);

      const authHeaders = { "x-admin-session": token };

      // 4. Create product + update variant INR price
      const createProdRes = await app.inject({
        method: "POST",
        url: "/v1/admin/products",
        headers: authHeaders,
        payload: {
          title: "Pistachio Rose Tres Leches",
          categorySlug: "cheesecakes",
          variantLabel: "Single Tub",
          packDetail: "Serves 2",
          amountPaise: 49900,
        },
      });
      assert.equal(createProdRes.statusCode, 201);

      const patchPriceRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/products/belgian-chocolate-cake/variants/belgian-chocolate-cake-500g",
        headers: authHeaders,
        payload: { amountPaise: 52900 },
      });
      assert.equal(patchPriceRes.statusCode, 200);
      assert.equal(patchPriceRes.json().data.variant.amountPaise, 52900);

      // 5. Admin creates serviceable pincode, customer orders & pays, Admin advances fulfilment
      const addAreaRes = await app.inject({
        method: "POST",
        url: "/v1/admin/delivery/areas",
        headers: authHeaders,
        payload: {
          label: "Lanka",
          city: "Varanasi",
          pincodePrefix: "221005",
          deliveryFeePaise: 4900,
        },
      });
      assert.equal(addAreaRes.statusCode, 201);

      const bulkAreaRes = await app.inject({
        method: "POST",
        url: "/v1/admin/delivery/areas/bulk",
        headers: authHeaders,
        payload: {
          updateExisting: true,
          rows: [
            {
              label: "Sigra",
              city: "Varanasi",
              pincodePrefix: "221010",
              deliveryFeePaise: 3900,
              freeAbovePaise: 99900,
            },
            {
              label: "Lanka",
              city: "Varanasi",
              pincodePrefix: "221005",
              deliveryFeePaise: 4900,
              freeAbovePaise: 79900,
            },
            {
              label: "Bad Pin Row",
              pincodePrefix: "abc",
              deliveryFeePaise: 0,
            },
          ],
        },
      });
      assert.equal(bulkAreaRes.statusCode, 200);
      const bulkData = bulkAreaRes.json().data;
      assert.equal(bulkData.createdCount, 1);
      assert.equal(bulkData.updatedCount, 1);
      assert.equal(bulkData.errors.length, 1);

      const dedupeSkipRes = await app.inject({
        method: "POST",
        url: "/v1/admin/delivery/areas/bulk",
        headers: authHeaders,
        payload: {
          updateExisting: false,
          dedupeByPincode: true,
          rows: [
            {
              label: "Lanka Different Label",
              city: "Varanasi",
              pincodePrefix: "221005",
              deliveryFeePaise: 9900,
            },
          ],
        },
      });
      assert.equal(dedupeSkipRes.statusCode, 200);
      assert.equal(dedupeSkipRes.json().data.createdCount, 0);
      assert.equal(dedupeSkipRes.json().data.skippedCount, 1);

      // Multi-locality under same pincode + group ON/OFF toggle
      const multiVillageRes = await app.inject({
        method: "POST",
        url: "/v1/admin/delivery/areas/bulk",
        headers: authHeaders,
        payload: {
          updateExisting: false,
          dedupeByPincode: false,
          rows: [
            {
              label: "Assi Village",
              city: "Varanasi",
              pincodePrefix: "221005",
              deliveryFeePaise: 4900,
            },
          ],
        },
      });
      assert.equal(multiVillageRes.statusCode, 200);
      assert.equal(multiVillageRes.json().data.createdCount, 1);

      const srvPinRes = await app.inject({
        method: "GET",
        url: "/v1/serviceability?q=221005",
      });
      assert.equal(srvPinRes.statusCode, 200);
      assert.equal(srvPinRes.json().data.matchingAreas.length, 2);

      const groupOffRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/delivery/areas/bulk-status",
        headers: authHeaders,
        payload: { pincodePrefix: "221005", isActive: false },
      });
      assert.equal(groupOffRes.statusCode, 200);
      assert.equal(groupOffRes.json().data.updatedCount, 2);

      const groupOnRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/delivery/areas/bulk-status",
        headers: authHeaders,
        payload: { pincodePrefix: "221005", isActive: true },
      });
      assert.equal(groupOnRes.statusCode, 200);
      assert.equal(groupOnRes.json().data.updatedCount, 2);

      const checkoutRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          customerName: "Karan Mehta",
          customerEmail: "karan@example.com",
          customerPhone: "+91 98765 11111",
          deliveryArea: "Lanka, Varanasi",
          addressLine1: "10 Lanka Road",
          pincode: "221005",
          deliveryDate: "Today",
          deliverySlotId: "standard",
          items: [
            {
              slug: "belgian-chocolate-cake",
              variantId: "belgian-chocolate-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      const orderData = checkoutRes.json().data;
      const checkoutSvc = app.get(CheckoutService);
      const sig = checkoutSvc.computeRazorpayOrderSignature(
        orderData.razorpay.orderId,
        "pay_m6_01",
      );
      await app.inject({
        method: "POST",
        url: "/v1/checkout/razorpay/verify",
        payload: {
          publicReference: orderData.publicReference,
          razorpayOrderId: orderData.razorpay.orderId,
          razorpayPaymentId: "pay_m6_01",
          razorpaySignature: sig,
        },
      });

      const prepRes = await app.inject({
        method: "PATCH",
        url: `/v1/admin/orders/${orderData.publicReference}/fulfilment`,
        headers: authHeaders,
        payload: { fulfilmentStatus: "preparing" },
      });
      assert.equal(prepRes.statusCode, 200);
      assert.equal(prepRes.json().data.order.fulfilmentStatus, "preparing");

      const badTrackRes = await app.inject({
        method: "POST",
        url: "/v1/orders/track",
        payload: {
          publicReference: orderData.publicReference,
          contact: "wrong@example.com",
        },
      });
      assert.equal(badTrackRes.statusCode, 404);

      const goodTrackRes = await app.inject({
        method: "POST",
        url: "/v1/orders/track",
        payload: {
          publicReference: orderData.publicReference,
          contact: "9876511111",
        },
      });
      assert.equal(goodTrackRes.statusCode, 200);
      assert.equal(goodTrackRes.json().data.fulfilmentStatus, "preparing");

      // Printable B2C Admin order detail + Owner Invoice GST header update
      const adminOrderRes = await app.inject({
        method: "GET",
        url: `/v1/admin/orders/${orderData.publicReference}`,
        headers: authHeaders,
      });
      assert.equal(adminOrderRes.statusCode, 200);
      assert.equal(adminOrderRes.json().data.publicReference, orderData.publicReference);

      const patchInvProfileRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/invoice-profile",
        headers: authHeaders,
        payload: { gstin: "09AAACB1234F1Z5", gstPercent: 5 },
      });
      assert.equal(patchInvProfileRes.statusCode, 200);
      assert.equal(patchInvProfileRes.json().data.invoiceProfile.gstPercent, 5);

      // 6. Quote update & Delivery fee update
      const quoteRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/quotes/CCQ-SAMPLE01",
        headers: authHeaders,
        payload: {
          status: "quoted",
          quotedAmountPaise: 320000,
          adminNote: "Confirmed for 18 Dec delivery.",
        },
      });
      assert.equal(quoteRes.statusCode, 200);
      assert.equal(quoteRes.json().data.quote.status, "quoted");

      const deliveryRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/delivery/areas/lanka",
        headers: authHeaders,
        payload: { deliveryFeePaise: 5500 },
      });
      assert.equal(deliveryRes.statusCode, 200);
      assert.equal(deliveryRes.json().data.area.deliveryFeePaise, 5500);

      // Spoofed MIME type (HTML bytes disguised as PNG) MUST be rejected
      const spoofedUploadRes = await app.inject({
        method: "POST",
        url: "/v1/admin/media/upload",
        headers: authHeaders,
        payload: {
          filename: "evil.png",
          mimeType: "image/png",
          dataBase64: Buffer.from("<script>alert(1)</script>").toString("base64"),
        },
      });
      assert.equal(spoofedUploadRes.statusCode, 400);

      // 7. Media upload (photo + video) & full product editing + deletion
      const tinyPngBase64 =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
      const uploadRes = await app.inject({
        method: "POST",
        url: "/v1/admin/media/upload",
        headers: authHeaders,
        payload: {
          filename: "pistachio-cake.png",
          mimeType: "image/png",
          dataBase64: `data:image/png;base64,${tinyPngBase64}`,
        },
      });
      assert.equal(uploadRes.statusCode, 201);
      const uploadedMedia = uploadRes.json().data.media;
      assert.equal(uploadedMedia.type, "image");
      assert.ok(uploadedMedia.url.startsWith("/api/media/"));

      const fetchMediaRes = await app.inject({
        method: "GET",
        url: `/v1/media/${uploadedMedia.filename}`,
      });
      assert.equal(fetchMediaRes.statusCode, 200);
      assert.equal(fetchMediaRes.headers["content-type"], "image/png");

      const fullEditRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/products/pistachio-rose-tres-leches",
        headers: authHeaders,
        payload: {
          title: "Pistachio Rose Tres Leches Reserve",
          shortDescription: "Rich eggless milk cake with Iranian pistachios.",
          flavourNotes: ["Pistachio", "Rosewater"],
          isFeatured: true,
          media: [
            {
              id: uploadedMedia.id,
              type: "image",
              url: uploadedMedia.url,
              alt: "Pistachio Rose Tres Leches",
              isPrimary: true,
            },
          ],
          variants: [
            {
              id: "pistachio-v1",
              label: "600 g",
              packDetail: "Serves 4–6",
              sku: "BKF-ADM-PIST-600",
              amountPaise: 79900,
              isAvailable: true,
            },
            {
              id: "pistachio-v2",
              label: "1.2 kg",
              packDetail: "Serves 8–10",
              sku: "BKF-ADM-PIST-1200",
              amountPaise: 149900,
              isAvailable: true,
            },
          ],
        },
      });
      assert.equal(fullEditRes.statusCode, 200);
      const updatedProd = fullEditRes.json().data.product;
      assert.equal(updatedProd.title, "Pistachio Rose Tres Leches Reserve");
      assert.equal(updatedProd.variants.length, 2);
      assert.equal(updatedProd.media.length, 1);

      const deleteRes = await app.inject({
        method: "DELETE",
        url: "/v1/admin/products/pistachio-rose-tres-leches",
        headers: authHeaders,
      });
      assert.equal(deleteRes.statusCode, 200);
      assert.equal(deleteRes.json().data.deletedSlug, "pistachio-rose-tres-leches");

      // 8. Owner Recovery Vault restore & Staff RBAC / Maker-Checker enforcement
      const controlBeforeRestore = await app.inject({
        method: "GET",
        url: "/v1/admin/control",
        headers: authHeaders,
      });
      assert.equal(controlBeforeRestore.statusCode, 200);
      const archivedId = controlBeforeRestore.json().data.archiveVault[0].id as string;

      const restoreRes = await app.inject({
        method: "POST",
        url: `/v1/admin/control/archive/${archivedId}/restore`,
        headers: authHeaders,
      });
      assert.equal(restoreRes.statusCode, 201);

      // Kitchen Manager login cannot delete products, change prices, or self-approve requests
      const kitchenLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "kitchen@bakinfy.com",
          passcode: "KitchenOps#2026",
          totpCode: "123456",
        },
      });
      assert.equal(kitchenLogin.statusCode, 201);
      assert.equal(kitchenLogin.json().data.staffRole, "kitchen_dispatch");
      const kitchenHeaders = {
        "x-admin-session": kitchenLogin.json().data.token as string,
      };

      const kitchenDeleteBlocked = await app.inject({
        method: "DELETE",
        url: "/v1/admin/products/pistachio-rose-tres-leches",
        headers: kitchenHeaders,
      });
      assert.equal(kitchenDeleteBlocked.statusCode, 403);

      const kitchenPriceBlocked = await app.inject({
        method: "PATCH",
        url: "/v1/admin/products/belgian-chocolate-cake/variants/belgian-chocolate-cake-500g",
        headers: kitchenHeaders,
        payload: { amountPaise: 1000 },
      });
      assert.equal(kitchenPriceBlocked.statusCode, 403);

      const kitchenProductEditBlocked = await app.inject({
        method: "PATCH",
        url: "/v1/admin/products/belgian-chocolate-cake",
        headers: kitchenHeaders,
        payload: { title: "Unauthorized Rename" },
      });
      assert.equal(kitchenProductEditBlocked.statusCode, 403);

      const kitchenCategoryEditBlocked = await app.inject({
        method: "PATCH",
        url: "/v1/admin/categories/cakes",
        headers: kitchenHeaders,
        payload: { title: "Unauthorized Category" },
      });
      assert.equal(kitchenCategoryEditBlocked.statusCode, 403);

      const ownerCustomPriceRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/products/belgian-chocolate-cake/variants/belgian-chocolate-cake-500g",
        headers: authHeaders,
        payload: { amountPaise: 54900 },
      });
      assert.equal(ownerCustomPriceRes.statusCode, 200);
      assert.equal(ownerCustomPriceRes.json().data.variant.amountPaise, 54900);

      // Kitchen Manager submits Maker-Checker request -> cannot self-approve -> Owner approves
      const makerReq = await app.inject({
        method: "POST",
        url: "/v1/admin/control/requests",
        headers: kitchenHeaders,
        payload: {
          entityType: "product",
          targetKey: "pistachio-rose-tres-leches",
          targetLabel: "Pistachio Rose Tres Leches Reserve",
          reason: "Seasonal batch ended",
        },
      });
      assert.equal(makerReq.statusCode, 201);
      const reqId = makerReq.json().data.approvalRequest.id as string;

      const selfApproveBlocked = await app.inject({
        method: "PATCH",
        url: `/v1/admin/control/requests/${reqId}`,
        headers: kitchenHeaders,
        payload: { decision: "approved" },
      });
      assert.equal(selfApproveBlocked.statusCode, 403);

      const ownerApprove = await app.inject({
        method: "PATCH",
        url: `/v1/admin/control/requests/${reqId}`,
        headers: authHeaders,
        payload: { decision: "approved" },
      });
      assert.equal(ownerApprove.statusCode, 200);

      // Owner suspends staff account -> next login blocked with 403
      await app.inject({
        method: "PATCH",
        url: "/v1/admin/control/staff/staff-kitchen-01",
        headers: authHeaders,
        payload: { isActive: false },
      });
      const suspendedLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "kitchen@bakinfy.com",
          passcode: "KitchenOps#2026",
          totpCode: "123456",
        },
      });
      assert.equal(suspendedLogin.statusCode, 403);

      // 9. Brute-force 5 failed login attempts lock out account (429)
      for (let i = 0; i < 4; i++) {
        const failRes = await app.inject({
          method: "POST",
          url: "/v1/admin/auth/login",
          payload: {
            email: "accounts@bakinfy.com",
            passcode: "WrongPass123!",
            totpCode: "123456",
          },
        });
        assert.equal(failRes.statusCode, 401);
      }
      const lockedOutRes = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "accounts@bakinfy.com",
          passcode: "WrongPass123!",
          totpCode: "123456",
        },
      });
      assert.equal(lockedOutRes.statusCode, 429);
    } finally {
      await app.close();
    }
  });

  it("restricts Admin Email OTP to allowlisted active staff emails and issues a valid session", async () => {
    const app = await createBackendTestApp();
    await app.init();

    try {
      // Unlisted / public email MUST be rejected (403)
      const publicSend = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/otp/send",
        payload: { email: "random.shopper@example.com" },
      });
      assert.equal(publicSend.statusCode, 403);

      // Allowlisted staff email succeeds
      const staffSend = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/otp/send",
        payload: { email: "admin@bakinfy.com" },
      });
      assert.equal(staffSend.statusCode, 200);
      assert.equal(staffSend.json().data.sent, true);

      // Wrong 6-digit OTP fails (401)
      const wrongOtp = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/otp/verify",
        payload: { email: "admin@bakinfy.com", code: "000000" },
      });
      assert.equal(wrongOtp.statusCode, 401);

      // Valid OTP signs AAL2 Admin session token
      const validOtp = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/otp/verify",
        payload: { email: "admin@bakinfy.com", code: "654321" },
      });
      assert.equal(validOtp.statusCode, 201);
      const token = validOtp.json().data.token as string;
      assert.ok(token.length > 20);

      // Token authorizes protected /v1/admin/overview
      const overviewRes = await app.inject({
        method: "GET",
        url: "/v1/admin/overview",
        headers: { "x-admin-session": token },
      });
      assert.equal(overviewRes.statusCode, 200);

      // Logout revokes the active Admin token immediately
      const logoutRes = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/logout",
        headers: { "x-admin-session": token },
      });
      assert.equal(logoutRes.statusCode, 200);

      const revokedOverviewRes = await app.inject({
        method: "GET",
        url: "/v1/admin/overview",
        headers: { "x-admin-session": token },
      });
      assert.equal(revokedOverviewRes.statusCode, 401);

      // Rejects javascript: URLs in Admin site content / outlets
      const reLoginOtp = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/otp/send",
        payload: { email: "admin@bakinfy.com" },
      });
      assert.equal(reLoginOtp.statusCode, 200);
      const reVerifyOtp = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/otp/verify",
        payload: { email: "admin@bakinfy.com", code: "654321" },
      });
      const freshToken = reVerifyOtp.json().data.token as string;
      const badOutletUrl = await app.inject({
        method: "POST",
        url: "/v1/admin/locations",
        headers: { "x-admin-session": freshToken },
        payload: {
          name: "Unsafe Test Outlet",
          locality: "Lanka",
          addressLine: "12 Lanka Road",
          pincode: "221005",
          mapsUrl: "javascript:alert(1)",
        },
      });
      assert.equal(badOutletUrl.statusCode, 400);
      const badHeroUrl = await app.inject({
        method: "PATCH",
        url: "/v1/admin/site-content",
        headers: { "x-admin-session": freshToken },
        payload: {
          heroSlides: [
            {
              id: "bad-slide",
              ctaHref: "javascript:alert(1)",
              mediaType: "image",
              mediaUrl: "/images/hero-slide-cakes.jpg",
            },
          ],
        },
      });
      assert.equal(badHeroUrl.statusCode, 400);
    } finally {
      await app.close();
    }
  });

  it("persists public custom-cake quotes into /v1/admin/quotes and accepts contact enquiries", async () => {
    const app = await createBackendTestApp();
    await app.init();

    try {
      const loginRes = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "123456",
        },
      });
      assert.equal(loginRes.statusCode, 201);
      const token = loginRes.json().data.token as string;

      const quoteRes = await app.inject({
        method: "POST",
        url: "/v1/quotes/custom",
        payload: {
          occasion: "birthday",
          tiersOrWeight: "2-tier (approx. 3 kg)",
          eventDate: "25 December 2026",
          customerName: "Ananya Verma",
          contact: "ananya.verma@example.com",
          brief: "100% eggless hazelnut chocolate sponge with gold leaf accents.",
        },
      });
      assert.equal(quoteRes.statusCode, 201);
      const createdRef = quoteRes.json().data.quote.referenceCode as string;
      assert.ok(createdRef.startsWith("CCQ-"));

      const listRes = await app.inject({
        method: "GET",
        url: "/v1/admin/quotes",
        headers: { "x-admin-session": token },
      });
      assert.equal(listRes.statusCode, 200);
      const quotes = listRes.json().data.quotes as { referenceCode: string }[];
      assert.ok(quotes.some((q) => q.referenceCode === createdRef));

      const enquiryRes = await app.inject({
        method: "POST",
        url: "/v1/enquiries/contact",
        payload: {
          topic: "general",
          name: "Rohit Gupta",
          contact: "rohit@example.com",
          orderReference: "",
          message: "Do you deliver 100% eggless pastries to Sigra before noon?",
        },
      });
      assert.equal(enquiryRes.statusCode, 201);
      assert.ok((enquiryRes.json().data.referenceId as string).startsWith("ENQ-"));

      const catMediaRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/categories/cakes",
        headers: { "x-admin-session": token },
        payload: {
          media: [
            {
              id: "m-stock",
              type: "image",
              url: "/images/cat-cakes.jpg",
              alt: "Old stock cover",
              isPrimary: false,
            },
            {
              id: "m-new-cover",
              type: "image",
              url: "https://cdn.example.com/cakes/custom-cover.webp",
              alt: "Fresh custom cake box",
              isPrimary: true,
            },
            {
              id: "m-reel",
              type: "video",
              url: "https://cdn.example.com/cakes/frosting-reel.mp4",
              alt: "Eggless sponge decorating video",
              isPrimary: false,
            },
          ],
        },
      });
      assert.equal(catMediaRes.statusCode, 200);
      assert.equal(
        catMediaRes.json().data.category.imageSrc,
        "https://cdn.example.com/cakes/custom-cover.webp",
      );
      assert.equal(catMediaRes.json().data.category.media.length, 3);

      const pubCatRes = await app.inject({
        method: "GET",
        url: "/v1/catalogue",
      });
      assert.equal(pubCatRes.statusCode, 200);
      const pubCakes = (
        pubCatRes.json().data.categories as {
          slug: string;
          imageSrc: string;
          media?: { type: string; url: string }[];
        }[]
      ).find((c) => c.slug === "cakes");
      assert.equal(
        pubCakes?.imageSrc,
        "https://cdn.example.com/cakes/custom-cover.webp",
      );
      assert.equal(pubCakes?.media?.length, 3);
      assert.equal(pubCakes?.media?.[2]?.type, "video");
      assert.equal(typeof pubCatRes.json().data.storeHydrated, "boolean");

      const unauthLib = await app.inject({
        method: "GET",
        url: "/v1/admin/media/library",
      });
      assert.equal(unauthLib.statusCode, 401);

      const authLib = await app.inject({
        method: "GET",
        url: "/v1/admin/media/library",
        headers: { "x-admin-session": token },
      });
      assert.equal(authLib.statusCode, 200);
      assert.ok(Array.isArray(authLib.json().data.items));
    } finally {
      await app.close();
    }
  });

  it("skips full-store hydration on /admin/session and hydrates only required modules on admin reads", async () => {
    const engine = new BakinfyEngine();
    const loadedNamespaces: string[] = [];
    const origLoad = engine.persistence.load.bind(engine.persistence);
    engine.persistence.load = async <T>(namespace: string, fileName: string) => {
      loadedNamespaces.push(namespace);
      return origLoad<T>(namespace, fileName);
    };

    const token = signAdminSessionToken({
      sub: "staff-owner-1",
      email: "admin@bakinfy.com",
      name: "Founder",
      role: "admin",
      staffRole: "owner",
      aal: "aal2",
    });

      const sessionRes = await engine.dispatch({
        method: "GET",
        path: "/admin/session",
        headers: { "x-admin-session": token },
      });
      assert.equal(sessionRes.status, 200);
      assert.deepEqual(loadedNamespaces, []);

      const uploadUrlRes = await engine.dispatch({
        method: "POST",
        path: "/admin/media/upload-url",
        headers: { "x-admin-session": token },
        body: { filename: "cake.webp", mimeType: "image/webp" },
      });
      assert.equal(uploadUrlRes.status, 200);
      assert.deepEqual(loadedNamespaces, []);
      if (uploadUrlRes.kind === "json") {
        const data = (uploadUrlRes.payload as { data: { mode: string } }).data;
        assert.equal(data.mode, "server_fallback");
      }

      const staffToken = signAdminSessionToken({
        sub: "staff-cat-1",
        email: "catalog@bakinfy.com",
        name: "Catalog",
        role: "admin",
        staffRole: "catalog_content",
        aal: "aal2",
      });
      const nonOwnerSign = await engine.dispatch({
        method: "POST",
        path: "/admin/media/upload-url",
        headers: { "x-admin-session": staffToken },
        body: { filename: "cake.webp", mimeType: "image/webp" },
      });
      assert.equal(nonOwnerSign.status, 403);

    const [prodRes, catRes] = await Promise.all([
      engine.dispatch({
        method: "GET",
        path: "/admin/products",
        headers: { "x-admin-session": token },
      }),
      engine.dispatch({
        method: "GET",
        path: "/admin/categories",
        headers: { "x-admin-session": token },
      }),
    ]);
    assert.equal(prodRes.status, 200);
    assert.equal(catRes.status, 200);
    assert.deepEqual(loadedNamespaces, ["live_store"]);

    await engine.persistence.close();
  });
});
