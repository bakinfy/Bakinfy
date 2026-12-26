import assert from "node:assert/strict";
import crypto from "node:crypto";
import { describe, it } from "node:test";
import { AdminService } from "./modules/admin/admin.service.js";
import { signCustomerSessionToken } from "./modules/auth/customer-auth.js";
import { CheckoutService } from "./modules/checkout/checkout.service.js";
import { createBackendTestApp } from "./test-harness.js";

describe("M5 Checkout, Razorpay Sandbox & Guest Order Security", () => {
  it("calculates server-authoritative INR paise totals, verifies Razorpay HMAC, and protects guest orders via token", async () => {
    const app = await createBackendTestApp();
    await app.init();

    try {
      const catRes = await app.inject({ method: "GET", url: "/v1/catalogue" });
      assert.equal(catRes.statusCode, 200);
      const catBody = catRes.json();
      assert.ok(Array.isArray(catBody.data.products));
      assert.equal(catBody.data.products.length, 52);

      // Verify zero prefilled pincodes & outlets by default
      const emptyServiceRes = await app.inject({
        method: "GET",
        url: "/v1/serviceability?q=221005",
      });
      assert.equal(emptyServiceRes.statusCode, 200);
      assert.equal(emptyServiceRes.json().data.expansion.activePincodesCount, 0);
      assert.equal(emptyServiceRes.json().data.expansion.publishedOutletsCount, 0);

      // Unconfigured pincode checkout MUST reject with 400
      const blockedCheckout = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          customerName: "Ananya Verma",
          customerEmail: "ananya@example.com",
          customerPhone: "+91 98765 43210",
          deliveryArea: "Lanka, Varanasi",
          addressLine1: "42 Lanka Crossing, Varanasi",
          pincode: "221005",
          deliveryDate: "Tomorrow",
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
      assert.equal(blockedCheckout.statusCode, 400);

      // Admin adds serviceable pincode & nearby shop dynamically
      const adminSvc = app.get(AdminService);
      adminSvc.createDeliveryArea({
        label: "Lanka, Varanasi",
        city: "Varanasi",
        pincodePrefix: "221005",
        deliveryFeePaise: 4900,
      });
      const testOutlet = adminSvc.createOutlet({
        name: "BAKINFY Lanka Boutique",
        locality: "Lanka",
        city: "Varanasi",
        addressLine: "12 Lanka Crossing",
        pincode: "221005",
        phone: "+91 83180 00757",
        hoursLabel: "9 AM - 10 PM",
        outletType: "Flagship Boutique",
        isPublished: true,
      });

      const foundServiceRes = await app.inject({
        method: "GET",
        url: "/v1/serviceability?q=221005",
      });
      assert.equal(foundServiceRes.statusCode, 200);
      assert.equal(foundServiceRes.json().data.matchingAreas.length, 1);
      assert.equal(foundServiceRes.json().data.nearbyOutlets[0].id, testOutlet.id);

      // Shop Pickup order charges ₹0 delivery fee
      const pickupRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          fulfilmentMode: "pickup",
          pickupOutletId: testOutlet.id,
          customerName: "Rohan Das",
          customerEmail: "rohan@example.com",
          customerPhone: "+91 98765 00001",
          deliveryDate: "Tomorrow",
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
      assert.equal(pickupRes.statusCode, 201);
      assert.equal(pickupRes.json().data.deliveryPaise, 0);
      assert.equal(pickupRes.json().data.totalPaise, 44900);

      // Create guest home delivery order (500 g Belgian Chocolate Cake = 44900 paise + Lanka 4900 paise = 49800 paise)
      const createRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          customerName: "Ananya Verma",
          customerEmail: "ananya@example.com",
          customerPhone: "+91 98765 43210",
          deliveryArea: "Lanka, Varanasi",
          addressLine1: "42 Lanka Crossing, Varanasi",
          pincode: "221005",
          deliveryDate: "Tomorrow",
          deliverySlotId: "standard",
          items: [
            {
              slug: "belgian-chocolate-cake",
              variantId: "belgian-chocolate-cake-500g",
              quantity: 1,
              cakeMessage: "Happy Birthday",
            },
          ],
        },
      });
      assert.equal(createRes.statusCode, 201);
      const created = createRes.json().data;
      assert.equal(created.subtotalPaise, 44900);
      assert.equal(created.deliveryPaise, 4900);
      assert.equal(created.totalPaise, 49800);
      assert.ok(created.publicReference.startsWith("ORD-"));
      assert.ok(created.guestToken.length >= 32);

      // Order reference alone MUST NOT expose order data
      const unauthOrderRes = await app.inject({
        method: "GET",
        url: `/v1/orders/${created.publicReference}`,
      });
      assert.equal(unauthOrderRes.statusCode, 403);

      // Invalid signature must fail without marking order paid
      const badVerifyRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/razorpay/verify",
        payload: {
          publicReference: created.publicReference,
          razorpayOrderId: created.razorpay.orderId,
          razorpayPaymentId: "pay_sandbox_bad",
          razorpaySignature: "0".repeat(64),
        },
      });
      assert.equal(badVerifyRes.statusCode, 400);

      // In production mode, unsigned sandboxOutcome bypass MUST be rejected with 400
      const unpaidPickup = pickupRes.json().data;
      const prevNodeEnv = process.env.NODE_ENV;
      const prevRzpSecret = process.env.RAZORPAY_KEY_SECRET;
      (process.env as Record<string, string | undefined>).NODE_ENV = "production";
      process.env.RAZORPAY_KEY_SECRET = "rzp_test_prod_secret_at_least_8_chars";
      try {
        const prodBypassAttempt = await app.inject({
          method: "POST",
          url: "/v1/checkout/razorpay/verify",
          payload: {
            publicReference: unpaidPickup.publicReference,
            razorpayOrderId: unpaidPickup.razorpay.orderId,
            sandboxOutcome: "success",
          },
        });
        assert.equal(prodBypassAttempt.statusCode, 400);
      } finally {
        (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
        if (prevRzpSecret === undefined) {
          delete process.env.RAZORPAY_KEY_SECRET;
        } else {
          process.env.RAZORPAY_KEY_SECRET = prevRzpSecret;
        }
      }

      // Valid Razorpay HMAC signature transitions order to confirmed + paid
      const service = app.get(CheckoutService);
      const paymentId = "pay_sandbox_valid_01";
      const validSig = service.computeRazorpayOrderSignature(
        created.razorpay.orderId,
        paymentId,
      );
      const verifyRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/razorpay/verify",
        payload: {
          publicReference: created.publicReference,
          razorpayOrderId: created.razorpay.orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: validSig,
        },
      });
      assert.equal(verifyRes.statusCode, 201);
      const verified = verifyRes.json().data;
      assert.equal(verified.orderStatus, "confirmed");
      assert.equal(verified.paymentStatus, "paid");

      // Valid guest token retrieves full order confirmation
      const authOrderRes = await app.inject({
        method: "GET",
        url: `/v1/orders/${created.publicReference}?token=${created.guestToken}`,
      });
      assert.equal(authOrderRes.statusCode, 200);
      const orderDetail = authOrderRes.json().data;
      assert.equal(orderDetail.orderStatus, "confirmed");
      assert.equal(orderDetail.paymentStatus, "paid");
      assert.equal(orderDetail.totalPaise, 49800);

      // Webhook deduplication using rawBody HMAC
      const rawWebhook = JSON.stringify({ event: "payment.captured" });
      const webhookSig = crypto
        .createHmac("sha256", "bakinfy_sandbox_local_secret_not_prod")
        .update(rawWebhook)
        .digest("hex");

      const wh1 = await app.inject({
        method: "POST",
        url: "/v1/webhooks/razorpay",
        headers: {
          "content-type": "application/json",
          "x-razorpay-signature": webhookSig,
          "x-razorpay-event-id": "evt_100",
        },
        payload: rawWebhook,
      });
      assert.equal(wh1.statusCode, 201);
      assert.equal(wh1.json().data.duplicate, false);

      const wh2 = await app.inject({
        method: "POST",
        url: "/v1/webhooks/razorpay",
        headers: {
          "content-type": "application/json",
          "x-razorpay-signature": webhookSig,
          "x-razorpay-event-id": "evt_100",
        },
        payload: rawWebhook,
      });
      assert.equal(wh2.statusCode, 201);
      assert.equal(wh2.json().data.duplicate, true);
    } finally {
      await app.close();
    }
  });

  it("supports Admin-managed promo coupons and records masked Email/WhatsApp receipt notifications", async () => {
    const app = await createBackendTestApp();
    await app.init();
    try {
      const adminLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "123456",
        },
      });
      const adminHeaders = { "x-admin-session": adminLogin.json().data.token as string };

      const createCpn = await app.inject({
        method: "POST",
        url: "/v1/admin/coupons",
        headers: adminHeaders,
        payload: {
          code: "FIRST10",
          description: "10% off launch offer",
          discountType: "percent",
          discountValue: 10,
          minOrderPaise: 20000,
          usageLimit: 1,
        },
      });
      assert.equal(createCpn.statusCode, 201);

      // Below minOrderPaise (₹49 < ₹200) -> rejected
      const lowPreview = await app.inject({
        method: "POST",
        url: "/v1/checkout/coupon-preview",
        payload: {
          couponCode: "FIRST10",
          items: [
            {
              slug: "chocolate-truffle-pastry",
              variantId: "chocolate-truffle-pastry-pc",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(lowPreview.statusCode, 400);

      // Valid subtotal (₹399 -> 10% = ₹39.90 discount)
      const validPreview = await app.inject({
        method: "POST",
        url: "/v1/checkout/coupon-preview",
        payload: {
          couponCode: "first10",
          items: [
            {
              slug: "chocolate-truffle-cake",
              variantId: "chocolate-truffle-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(validPreview.statusCode, 200);
      assert.equal(validPreview.json().data.discountPaise, 3990);

      // Checkout order with FIRST10 -> subtotal 39900 - discount 3990 + pickup 0 = 35910
      const adminSvc = app.get(AdminService);
      const testOutlet = adminSvc.createOutlet({
        name: "BAKINFY Lanka Boutique",
        locality: "Lanka",
        city: "Varanasi",
        addressLine: "12 Lanka Crossing",
        pincode: "221005",
        phone: "+91 83180 00757",
        hoursLabel: "9 AM - 10 PM",
        outletType: "Flagship Boutique",
        isPublished: true,
      });

      const orderRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          fulfilmentMode: "pickup",
          pickupOutletId: testOutlet.id,
          customerName: "Karan Mehta",
          customerEmail: "karan@example.com",
          customerPhone: "9876543210",
          deliveryDate: "Tomorrow",
          deliverySlotId: "standard",
          couponCode: "FIRST10",
          items: [
            {
              slug: "chocolate-truffle-cake",
              variantId: "chocolate-truffle-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(orderRes.statusCode, 201);
      const orderData = orderRes.json().data;
      assert.equal(orderData.discountPaise, 3990);
      assert.equal(orderData.totalPaise, 35910);

      // Verify payment (triggers NotificationService email + WhatsApp log entries)
      const verifyRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/razorpay/verify",
        payload: {
          publicReference: orderData.publicReference,
          razorpayOrderId: orderData.razorpay.orderId,
          sandboxOutcome: "success",
          guestToken: orderData.guestToken,
        },
      });
      assert.equal(verifyRes.statusCode, 201);

      // Verify Notification logs recorded masked entries without exposing full PII
      const ntfRes = await app.inject({
        method: "GET",
        url: "/v1/admin/notifications",
        headers: adminHeaders,
      });
      assert.equal(ntfRes.statusCode, 200);
      const logs = ntfRes.json().data.recentLogs as {
        channel: string;
        referenceCode: string;
        recipientMasked: string;
      }[];
      assert.ok(
        logs.some(
          (l) =>
            l.channel === "email" &&
            l.referenceCode === orderData.publicReference &&
            l.recipientMasked === "ka***@example.com",
        ),
      );
      assert.ok(
        logs.some(
          (l) =>
            l.channel === "whatsapp" &&
            l.referenceCode === orderData.publicReference &&
            l.recipientMasked === "******3210",
        ),
      );

      // Usage limit reached (1/1) -> reusing FIRST10 rejected
      const exhaustedRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/coupon-preview",
        payload: {
          couponCode: "FIRST10",
          items: [
            {
              slug: "chocolate-truffle-cake",
              variantId: "chocolate-truffle-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(exhaustedRes.statusCode, 400);
    } finally {
      await app.close();
    }
  });

  it("enforces customer session auth on /account/overview and authorizes matching customer orders", async () => {
    const app = await createBackendTestApp();
    await app.init();

    try {
      const unauthRes = await app.inject({
        method: "GET",
        url: "/v1/account/overview",
      });
      assert.equal(unauthRes.statusCode, 401);

      const adminSvc = app.get(AdminService);
      const outlet = adminSvc.createOutlet({
        name: "BAKINFY Assi Store",
        locality: "Assi Ghat",
        city: "Varanasi",
        addressLine: "8 Assi Road",
        pincode: "221005",
        phone: "+91 83180 00757",
        hoursLabel: "9 AM - 10 PM",
        outletType: "Flagship Boutique",
        isPublished: true,
      });

      const orderRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          fulfilmentMode: "pickup",
          pickupOutletId: outlet.id,
          customerName: "Priya Singh",
          customerEmail: "priya.singh@example.com",
          customerPhone: "9876543211",
          deliveryDate: "Tomorrow",
          deliverySlotId: "standard",
          items: [
            {
              slug: "chocolate-truffle-cake",
              variantId: "chocolate-truffle-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(orderRes.statusCode, 201);
      const publicRef = orderRes.json().data.publicReference as string;

      const priyaToken = signCustomerSessionToken({
        sub: "supa-user-1",
        email: "priya.singh@example.com",
        name: "Priya Singh",
        provider: "google",
      });
      const otherToken = signCustomerSessionToken({
        sub: "supa-user-2",
        email: "someone.else@example.com",
        name: "Other User",
        provider: "email",
      });

      // Signed-in Priya sees her order on /v1/account/overview
      const overviewRes = await app.inject({
        method: "GET",
        url: "/v1/account/overview",
        headers: { "x-customer-session": priyaToken },
      });
      assert.equal(overviewRes.statusCode, 200);
      assert.equal(overviewRes.json().data.customer.provider, "google");
      assert.equal(overviewRes.json().data.orders.length, 1);
      assert.equal(overviewRes.json().data.orders[0].publicReference, publicRef);

      // Priya can fetch full order confirmation without guestToken URL parameter
      const ownOrderRes = await app.inject({
        method: "GET",
        url: `/v1/orders/${publicRef}`,
        headers: { "x-customer-session": priyaToken },
      });
      assert.equal(ownOrderRes.statusCode, 200);
      assert.equal(ownOrderRes.json().data.publicReference, publicRef);

      // Another customer CANNOT read Priya's order
      const otherOrderRes = await app.inject({
        method: "GET",
        url: `/v1/orders/${publicRef}`,
        headers: { "x-customer-session": otherToken },
      });
      assert.equal(otherOrderRes.statusCode, 403);

      // Phone-only signed-in customer matches order by 10-digit Indian mobile number
      const phoneToken = signCustomerSessionToken({
        sub: "supa-phone-1",
        phone: "9876543211",
        name: "Priya Mobile",
        provider: "phone",
      });
      const phoneOverview = await app.inject({
        method: "GET",
        url: "/v1/account/overview",
        headers: { "x-customer-session": phoneToken },
      });
      assert.equal(phoneOverview.statusCode, 200);
      assert.equal(phoneOverview.json().data.customer.provider, "phone");
      assert.equal(phoneOverview.json().data.customer.phone, "+919876543211");
      assert.equal(phoneOverview.json().data.orders.length, 1);
      assert.equal(phoneOverview.json().data.orders[0].publicReference, publicRef);

      const phoneOrderRes = await app.inject({
        method: "GET",
        url: `/v1/orders/${publicRef}`,
        headers: { "x-customer-session": phoneToken },
      });
      assert.equal(phoneOrderRes.statusCode, 200);

      // Customer logout revokes the active session jti immediately
      const custLogout = await app.inject({
        method: "POST",
        url: "/v1/auth/customer/logout",
        headers: { "x-customer-session": phoneToken },
      });
      assert.equal(custLogout.statusCode, 200);
      const afterLogoutOverview = await app.inject({
        method: "GET",
        url: "/v1/account/overview",
        headers: { "x-customer-session": phoneToken },
      });
      assert.equal(afterLogoutOverview.statusCode, 401);
    } finally {
      await app.close();
    }
  });

  it("supports native Cash on Delivery orders with optional email and Admin mark-paid", async () => {
    const app = await createBackendTestApp();
    await app.init();

    try {
      const adminLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "123456",
        },
      });
      const adminHeaders = { "x-admin-session": adminLogin.json().data.token as string };

      const adminSvc = app.get(AdminService);
      adminSvc.createDeliveryArea({
        label: "Lanka, Varanasi",
        city: "Varanasi",
        pincodePrefix: "221005",
        deliveryFeePaise: 4900,
      });

      // Phone-only COD order (no email required)
      const codRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          paymentMethod: "cod",
          fulfilmentMode: "delivery",
          customerName: "Amit Kumar",
          customerPhone: "9876543299",
          deliveryArea: "Lanka, Varanasi",
          addressLine1: "14 Lanka Road, Varanasi",
          pincode: "221005",
          deliveryDate: "Tomorrow",
          deliverySlotId: "standard",
          items: [
            {
              slug: "black-forest-cake",
              variantId: "black-forest-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(codRes.statusCode, 201);
      const codOrder = codRes.json().data;
      assert.equal(codOrder.paymentMethod, "cod");
      assert.equal(codOrder.orderStatus, "confirmed");
      assert.equal(codOrder.paymentStatus, "pending");
      assert.equal(codOrder.subtotalPaise, 37900);
      assert.equal(codOrder.deliveryPaise, 4900);
      assert.equal(codOrder.totalPaise, 42800);
      assert.equal(codOrder.razorpay, undefined);

      // Empty email MUST NOT authorize guest order tracking
      const badTrack = await app.inject({
        method: "POST",
        url: "/v1/orders/track",
        payload: {
          publicReference: codOrder.publicReference,
          contact: "     ",
        },
      });
      assert.equal(badTrack.statusCode, 400);

      // Phone number tracks COD order and returns paymentMethod = cod
      const okTrack = await app.inject({
        method: "POST",
        url: "/v1/orders/track",
        payload: {
          publicReference: codOrder.publicReference,
          contact: "9876543299",
        },
      });
      assert.equal(okTrack.statusCode, 200);
      assert.equal(okTrack.json().data.paymentMethod, "cod");
      assert.equal(okTrack.json().data.paymentStatus, "pending");

      // Admin marks COD cash collected -> paid
      const markPaidRes = await app.inject({
        method: "PATCH",
        url: `/v1/admin/orders/${codOrder.publicReference}/mark-paid`,
        headers: adminHeaders,
      });
      assert.equal(markPaidRes.statusCode, 200);
      assert.equal(markPaidRes.json().data.order.paymentStatus, "paid");

      // Prepaid order MUST reject manual mark-paid
      const prepaidRes = await app.inject({
        method: "POST",
        url: "/v1/checkout/orders",
        payload: {
          paymentMethod: "razorpay",
          fulfilmentMode: "delivery",
          customerName: "Sita Verma",
          customerEmail: "sita@example.com",
          customerPhone: "9876543288",
          deliveryArea: "Lanka, Varanasi",
          addressLine1: "18 Lanka Road, Varanasi",
          pincode: "221005",
          deliveryDate: "Tomorrow",
          deliverySlotId: "standard",
          items: [
            {
              slug: "black-forest-cake",
              variantId: "black-forest-cake-500g",
              quantity: 1,
            },
          ],
        },
      });
      assert.equal(prepaidRes.statusCode, 201);
      const prepaidOrder = prepaidRes.json().data;
      const rejectMarkPaid = await app.inject({
        method: "PATCH",
        url: `/v1/admin/orders/${prepaidOrder.publicReference}/mark-paid`,
        headers: adminHeaders,
      });
      assert.equal(rejectMarkPaid.statusCode, 409);

      // Signed payment.captured webhook auto-reconciles pending order without browser /verify
      const webhookSecret = "whsec_test_bakinfy_reconcile_1234";
      const prevWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
      process.env.RAZORPAY_WEBHOOK_SECRET = webhookSecret;
      try {
        const sign = (body: string) =>
          crypto.createHmac("sha256", webhookSecret).update(body).digest("hex");

        // Underpaid webhook must be rejected
        const underpaidBody = JSON.stringify({
          event: "payment.captured",
          payload: {
            payment: {
              entity: {
                id: "pay_underpaid_1",
                order_id: prepaidOrder.razorpay.orderId,
                amount: 100,
                currency: "INR",
              },
            },
          },
        });
        const underpaidRes = await app.inject({
          method: "POST",
          url: "/v1/webhooks/razorpay",
          headers: {
            "x-razorpay-signature": sign(underpaidBody),
            "x-razorpay-event-id": "evt_underpaid_1",
          },
          payload: JSON.parse(underpaidBody),
        });
        assert.equal(underpaidRes.statusCode, 400);

        // Missing amount/currency and invalid JSON webhook payloads MUST be rejected
        const missingAmountBody = JSON.stringify({
          event: "payment.captured",
          payload: {
            payment: {
              entity: {
                id: "pay_no_amt",
                order_id: prepaidOrder.razorpay.orderId,
              },
            },
          },
        });
        const missingAmountRes = await app.inject({
          method: "POST",
          url: "/v1/webhooks/razorpay",
          headers: {
            "x-razorpay-signature": sign(missingAmountBody),
            "x-razorpay-event-id": "evt_missing_amt",
          },
          payload: missingAmountBody,
        });
        assert.equal(missingAmountRes.statusCode, 400);

        const invalidJsonBody = "{not-valid-json";
        const invalidJsonRes = await app.inject({
          method: "POST",
          url: "/v1/webhooks/razorpay",
          headers: {
            "x-razorpay-signature": sign(invalidJsonBody),
            "x-razorpay-event-id": "evt_bad_json",
          },
          payload: invalidJsonBody,
        });
        assert.equal(invalidJsonRes.statusCode, 400);

        // Matching captured webhook marks order paid
        const capturedBody = JSON.stringify({
          event: "payment.captured",
          payload: {
            payment: {
              entity: {
                id: "pay_captured_1",
                order_id: prepaidOrder.razorpay.orderId,
                amount: prepaidOrder.totalPaise,
                currency: "INR",
              },
            },
          },
        });
        const capturedRes = await app.inject({
          method: "POST",
          url: "/v1/webhooks/razorpay",
          headers: {
            "x-razorpay-signature": sign(capturedBody),
            "x-razorpay-event-id": "evt_captured_1",
          },
          payload: JSON.parse(capturedBody),
        });
        assert.equal(capturedRes.statusCode, 201);
        assert.equal(capturedRes.json().data.reconciledReference, prepaidOrder.publicReference);

        const afterWebhook = await app.inject({
          method: "POST",
          url: "/v1/orders/track",
          payload: {
            publicReference: prepaidOrder.publicReference,
            contact: "9876543288",
          },
        });
        assert.equal(afterWebhook.json().data.paymentStatus, "paid");

        // Duplicate event ID is ignored idempotently
        const dupRes = await app.inject({
          method: "POST",
          url: "/v1/webhooks/razorpay",
          headers: {
            "x-razorpay-signature": sign(capturedBody),
            "x-razorpay-event-id": "evt_captured_1",
          },
          payload: JSON.parse(capturedBody),
        });
        assert.equal(dupRes.json().data.duplicate, true);

        // Late payment.failed webhook MUST NOT overwrite an already-paid order
        const failedBody = JSON.stringify({
          event: "payment.failed",
          payload: {
            payment: {
              entity: {
                id: "pay_failed_late",
                order_id: prepaidOrder.razorpay.orderId,
                amount: prepaidOrder.totalPaise,
                currency: "INR",
              },
            },
          },
        });
        const failedRes = await app.inject({
          method: "POST",
          url: "/v1/webhooks/razorpay",
          headers: {
            "x-razorpay-signature": sign(failedBody),
            "x-razorpay-event-id": "evt_failed_late",
          },
          payload: JSON.parse(failedBody),
        });
        assert.equal(failedRes.statusCode, 201);
        assert.equal(failedRes.json().data.reconciledReference, undefined);

        const stillPaid = await app.inject({
          method: "POST",
          url: "/v1/orders/track",
          payload: {
            publicReference: prepaidOrder.publicReference,
            contact: "9876543288",
          },
        });
        assert.equal(stillPaid.json().data.paymentStatus, "paid");
      } finally {
        if (prevWebhookSecret === undefined) {
          delete process.env.RAZORPAY_WEBHOOK_SECRET;
        } else {
          process.env.RAZORPAY_WEBHOOK_SECRET = prevWebhookSecret;
        }
      }
    } finally {
      await app.close();
    }
  });
});
