import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createBackendTestApp } from "./test-harness.js";

describe("M8 Partner & Factory-to-Shop Control Tower", () => {
  it("blocks unapproved applicants, hides prices in Indent Mode by default, and tracks dispatch", async () => {
    const app = await createBackendTestApp();
    await app.init();
    try {
      // 1. Public application creates pending partner (no prices, no login)
      const applyRes = await app.inject({
        method: "POST",
        url: "/v1/partners/apply",
        payload: {
          shopName: "Assi Café Partner",
          ownerName: "Vikram Verma",
          email: "assi.cafe@example.com",
          phone: "9876500099",
          locality: "Assi Ghat",
          businessType: "Café / Restaurant",
        },
      });
      assert.equal(applyRes.statusCode, 201);
      assert.equal(applyRes.json().data.status, "pending");
      const newPartnerId = applyRes.json().data.applicationId;

      // 2. Approved partner logs in -> prices are visible at 20% flat wholesale discount off retail X
      const loginRes = await app.inject({
        method: "POST",
        url: "/v1/partners/login",
        payload: {
          email: "partner@bakinfy.com",
          passcode: "BakinfyPartner#2026",
        },
      });
      assert.equal(loginRes.statusCode, 200);
      const partnerToken = loginRes.json().data.token;
      assert.equal(loginRes.json().data.partner.hidePrices, false);
      assert.equal(loginRes.json().data.partner.discountPercent, 20);

      const portalRes = await app.inject({
        method: "GET",
        url: "/v1/partners/portal",
        headers: { "x-partner-session": partnerToken },
      });
      assert.equal(portalRes.statusCode, 200);
      const firstVariant = portalRes.json().data.products[0].variants[0];
      assert.ok(typeof firstVariant.retailUnitPricePaise === "number");
      assert.equal(
        firstVariant.unitPricePaise,
        Math.round(firstVariant.retailUnitPricePaise * 0.8),
      );

      // 3. Partner places stock indent & logs daily sell-through
      const indentRes = await app.inject({
        method: "POST",
        url: "/v1/partners/orders",
        headers: { "x-partner-session": partnerToken },
        payload: {
          requestedDispatchDate: "Tomorrow Morning (7:00 AM)",
          note: "Chilled crate",
          items: [
            {
              slug: "belgian-chocolate-pastry",
              variantId: "belgian-chocolate-pastry-pc",
              quantity: 4,
            },
          ],
        },
      });
      assert.equal(indentRes.statusCode, 201);
      const ref = indentRes.json().data.order.referenceCode;

      const stockLogRes = await app.inject({
        method: "POST",
        url: "/v1/partners/stock-logs",
        headers: { "x-partner-session": partnerToken },
        payload: {
          dateLabel: "2026-11-28",
          soldUnits: 18,
          remainingUnits: 4,
          wastageUnits: 0,
        },
      });
      assert.equal(stockLogRes.statusCode, 201);

      // 4. Admin logs in, views Factory Control Tower, advances dispatch, approves & suspends
      const adminLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "123456",
        },
      });
      const adminHeaders = { "x-admin-session": adminLogin.json().data.token };

      const factoryRes = await app.inject({
        method: "GET",
        url: "/v1/admin/partners",
        headers: adminHeaders,
      });
      assert.equal(factoryRes.statusCode, 200);
      assert.ok(factoryRes.json().data.summary.partnerOrdersCount >= 2);

      const dispatchRes = await app.inject({
        method: "PATCH",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: adminHeaders,
        payload: { dispatchStatus: "dispatched" },
      });
      assert.equal(dispatchRes.statusCode, 200);
      assert.equal(dispatchRes.json().data.order.dispatchStatus, "dispatched");

      // Partner confirms received
      const receiveRes = await app.inject({
        method: "PATCH",
        url: `/v1/partners/orders/${ref}/receive`,
        headers: { "x-partner-session": partnerToken },
      });
      assert.equal(receiveRes.statusCode, 200);
      assert.equal(receiveRes.json().data.order.dispatchStatus, "received_by_shop");

      // Admin approves new partner with passcode, then suspends -> login blocked
      const approveRes = await app.inject({
        method: "PATCH",
        url: `/v1/admin/partners/${newPartnerId}`,
        headers: adminHeaders,
        payload: { status: "approved", passcode: "AssiCafe#2026" },
      });
      assert.equal(approveRes.statusCode, 200);

      await app.inject({
        method: "PATCH",
        url: `/v1/admin/partners/${newPartnerId}`,
        headers: adminHeaders,
        payload: { status: "suspended" },
      });

      const blockedLogin = await app.inject({
        method: "POST",
        url: "/v1/partners/login",
        payload: {
          email: "assi.cafe@example.com",
          passcode: "AssiCafe#2026",
        },
      });
      assert.equal(blockedLogin.statusCode, 403);

      // Accounts role: blocked from deleting/dispatch, requires UTR to mark paid, blocked from underbilling
      const accountsLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "accounts@bakinfy.com",
          passcode: "AccountsOps#2026",
          totpCode: "123456",
        },
      });
      assert.equal(accountsLogin.statusCode, 201);
      const accountsHeaders = {
        "x-admin-session": accountsLogin.json().data.token as string,
      };

      const accDeleteBlocked = await app.inject({
        method: "DELETE",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: accountsHeaders,
      });
      assert.equal(accDeleteBlocked.statusCode, 403);

      const accNoUtrRes = await app.inject({
        method: "PATCH",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: accountsHeaders,
        payload: { paymentStatus: "paid" },
      });
      assert.equal(accNoUtrRes.statusCode, 400);

      const accUnderbillBlocked = await app.inject({
        method: "PATCH",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: accountsHeaders,
        payload: { adminBilledPaise: 100 },
      });
      assert.equal(accUnderbillBlocked.statusCode, 403);

      const accPaidWithUtr = await app.inject({
        method: "PATCH",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: accountsHeaders,
        payload: { paymentStatus: "paid", paymentReference: "UTR99887766" },
      });
      assert.equal(accPaidWithUtr.statusCode, 200);
      assert.equal(accPaidWithUtr.json().data.order.paymentReference, "UTR99887766");

      // Printable B2B Partner Invoice returns itemized 20% discounted invoice for Partner & Admin
      const partnerInvRes = await app.inject({
        method: "GET",
        url: `/v1/partners/orders/${ref}`,
        headers: { "x-partner-session": partnerToken },
      });
      assert.equal(partnerInvRes.statusCode, 200);
      assert.equal(partnerInvRes.json().data.mode, "invoice");
      assert.equal(partnerInvRes.json().data.order.paymentReference, "UTR99887766");

      const adminInvRes = await app.inject({
        method: "GET",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: adminHeaders,
      });
      assert.equal(adminInvRes.statusCode, 200);
      assert.equal(adminInvRes.json().data.order.referenceCode, ref);

      // Owner deletes partner order, stock log, and suspended partner cleanly
      const delOrderRes = await app.inject({
        method: "DELETE",
        url: `/v1/admin/partners/orders/${ref}`,
        headers: adminHeaders,
      });
      assert.equal(delOrderRes.statusCode, 200);

      const logId = stockLogRes.json().data.log.id;
      const delLogRes = await app.inject({
        method: "DELETE",
        url: `/v1/admin/partners/stock-logs/${logId}`,
        headers: adminHeaders,
      });
      assert.equal(delLogRes.statusCode, 200);

      const delPartnerRes = await app.inject({
        method: "DELETE",
        url: `/v1/admin/partners/${newPartnerId}`,
        headers: adminHeaders,
      });
      assert.equal(delPartnerRes.statusCode, 200);
    } finally {
      await app.close();
    }
  });

  it("validates Google Maps URLs, Admin-configurable MOQ, and B2B price precedence (override > tier > base)", async () => {
    const app = await createBackendTestApp();
    await app.init();
    try {
      const badMapRes = await app.inject({
        method: "POST",
        url: "/v1/partners/apply",
        payload: {
          shopName: "Bad URL Shop",
          ownerName: "Test Owner",
          email: "badurl@example.com",
          phone: "9876543210",
          locality: "Bhelupur",
          businessType: "Retail Stockist",
          googleMapsUrl: "javascript:alert(1)",
        },
      });
      assert.equal(badMapRes.statusCode, 400);

      const goodApplyRes = await app.inject({
        method: "POST",
        url: "/v1/partners/apply",
        payload: {
          shopName: "Godowlia Chiller Point",
          ownerName: "Rohan Gupta",
          email: "godowlia@example.com",
          phone: "9876501122",
          whatsappPhone: "9876501122",
          addressLine: "Shop 9, Godowlia Chauraha",
          pincode: "221001",
          googleMapsUrl: "https://maps.app.goo.gl/bakinfytest",
          chillerStatus: "need_company_chiller",
          locality: "Godowlia",
          businessType: "Retail Stockist",
        },
      });
      assert.equal(goodApplyRes.statusCode, 201);

      const adminLogin = await app.inject({
        method: "POST",
        url: "/v1/admin/auth/login",
        payload: {
          email: "admin@bakinfy.com",
          passcode: "BakinfyAdmin#2026",
          totpCode: "123456",
        },
      });
      const adminHeaders = { "x-admin-session": adminLogin.json().data.token };

      const cfgRes = await app.inject({
        method: "PATCH",
        url: "/v1/admin/partners/commercial-config",
        headers: adminHeaders,
        payload: {
          minOrderUnits: 10,
          quantitySlabs: [
            {
              id: "crate-10",
              label: "Crate 10+",
              minUnits: 10,
              discountPercent: 30,
            },
          ],
          dailyCutoffLabel: "Order before 8:00 PM for 7:00 AM van dispatch",
        },
      });
      assert.equal(cfgRes.statusCode, 200);
      assert.equal(cfgRes.json().data.commercialConfig.minOrderUnits, 10);

      const progRes = await app.inject({
        method: "GET",
        url: "/v1/partners/program",
      });
      assert.equal(progRes.statusCode, 200);
      assert.equal(
        progRes.json().data.commercialConfig.dailyCutoffLabel,
        "Order before 8:00 PM for 7:00 AM van dispatch",
      );

      const partnerLogin = await app.inject({
        method: "POST",
        url: "/v1/partners/login",
        payload: {
          email: "partner@bakinfy.com",
          passcode: "BakinfyPartner#2026",
        },
      });
      const partnerToken = partnerLogin.json().data.token as string;

      // Below MOQ (5 < 10) -> rejected
      const lowMoqRes = await app.inject({
        method: "POST",
        url: "/v1/partners/orders",
        headers: { "x-partner-session": partnerToken },
        payload: {
          requestedDispatchDate: "Tomorrow Morning (7:00 AM)",
          items: [
            {
              slug: "belgian-chocolate-pastry",
              variantId: "belgian-chocolate-pastry-pc",
              quantity: 5,
            },
          ],
        },
      });
      assert.equal(lowMoqRes.statusCode, 400);

      // Quantity tier (10 units -> 30% off)
      const tierRes = await app.inject({
        method: "POST",
        url: "/v1/partners/orders",
        headers: { "x-partner-session": partnerToken },
        payload: {
          requestedDispatchDate: "Tomorrow Morning (7:00 AM)",
          items: [
            {
              slug: "belgian-chocolate-pastry",
              variantId: "belgian-chocolate-pastry-pc",
              quantity: 10,
            },
          ],
        },
      });
      assert.equal(tierRes.statusCode, 201);
      assert.equal(tierRes.json().data.order.items[0].discountPercentApplied, 30);

      // Negotiated override (35% off beats 30% slab, no stacking)
      await app.inject({
        method: "PATCH",
        url: "/v1/admin/partners/ptr-lanka-cafe",
        headers: adminHeaders,
        payload: { negotiatedDiscountPercent: 35 },
      });

      const overrideRes = await app.inject({
        method: "POST",
        url: "/v1/partners/orders",
        headers: { "x-partner-session": partnerToken },
        payload: {
          requestedDispatchDate: "Tomorrow Morning (7:00 AM)",
          items: [
            {
              slug: "belgian-chocolate-pastry",
              variantId: "belgian-chocolate-pastry-pc",
              quantity: 10,
            },
          ],
        },
      });
      assert.equal(overrideRes.statusCode, 201);
      assert.equal(
        overrideRes.json().data.order.items[0].discountPercentApplied,
        35,
      );

      // Partner logout revokes the active partner token immediately
      const partnerLogout = await app.inject({
        method: "POST",
        url: "/v1/partners/auth/logout",
        headers: { "x-partner-session": partnerToken },
      });
      assert.equal(partnerLogout.statusCode, 200);
      const revokedPortal = await app.inject({
        method: "GET",
        url: "/v1/partners/portal",
        headers: { "x-partner-session": partnerToken },
      });
      assert.equal(revokedPortal.statusCode, 401);
    } finally {
      await app.close();
    }
  });
});
