import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  FulfilmentStatus as PrismaFulfilmentStatus,
  JobStatus as PrismaJobStatus,
  OrderStatus as PrismaOrderStatus,
  PaymentStatus as PrismaPaymentStatus,
  QuoteStatus as PrismaQuoteStatus,
} from "@prisma/client";
import {
  assertSafeOutboxPayload,
  parseDatabaseConfig,
} from "./index.js";

describe("@bakinfy/database foundation (ADR-004, ADR-005, VAL-11, VAL-14)", () => {
  it("validates Supavisor :6543?pgbouncer=true and DIRECT_URL :5432 rules", () => {
    const valid = parseDatabaseConfig({
      DATABASE_URL:
        "postgresql://postgres.ref:secret@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true",
      DIRECT_URL: "postgresql://postgres:secret@db.ref.supabase.co:5432/postgres",
      DATABASE_POOL_MAX: "8",
    });
    assert.equal(valid.maxPoolConnections, 8);

    assert.throws(
      () =>
        parseDatabaseConfig({
          DATABASE_URL:
            "postgresql://postgres.ref:secret@aws-0-ap-south-1.pooler.supabase.com:6543/postgres",
          DIRECT_URL:
            "postgresql://postgres:secret@db.ref.supabase.co:5432/postgres",
        }),
      /pgbouncer=true/,
    );

    assert.throws(
      () => parseDatabaseConfig({ DIRECT_URL: "postgresql://localhost:5432/db" }),
      /DATABASE_URL is required/,
    );
  });

  it("blocks PII or secret fields in ADR-005 outbox payloads", () => {
    assert.doesNotThrow(() =>
      assertSafeOutboxPayload({
        orderId: "00000000-0000-0000-0000-000000000001",
        template: "order_confirmed",
      }),
    );

    assert.throws(
      () =>
        assertSafeOutboxPayload({
          orderId: "00000000-0000-0000-0000-000000000001",
          customerEmail: "guest@example.com",
          email: "guest@example.com",
        }),
      /job payloads must contain entity IDs\/references only/,
    );
  });

  it("matches confirmed Order, Payment, Fulfilment, Quote and Job enum states from docs/06", () => {
    assert.deepEqual(Object.values(PrismaOrderStatus), [
      "pending_payment",
      "confirmed",
      "cancelled",
      "completed",
    ]);
    assert.deepEqual(Object.values(PrismaPaymentStatus), [
      "not_started",
      "pending",
      "authorized",
      "paid",
      "failed",
      "cancelled",
      "refund_pending",
      "partially_refunded",
      "refunded",
    ]);
    assert.deepEqual(Object.values(PrismaFulfilmentStatus), [
      "not_started",
      "preparing",
      "ready",
      "out_for_delivery",
      "delivered",
      "picked_up",
      "cancelled",
    ]);
    assert.deepEqual(Object.values(PrismaQuoteStatus), [
      "submitted",
      "under_review",
      "needs_information",
      "quoted",
      "accepted",
      "declined",
      "expired",
      "withdrawn",
      "converted_to_order",
    ]);
    assert.deepEqual(Object.values(PrismaJobStatus), [
      "pending",
      "processing",
      "completed",
      "dead_letter",
    ]);
  });

  it("never leaks @prisma/client types from dist/index.d.ts", () => {
    const dtsPath = path.resolve(process.cwd(), "dist", "index.d.ts");
    const dts = readFileSync(dtsPath, "utf8");
    assert.equal(dts.includes("@prisma/client"), false);
    assert.equal(dts.includes("PrismaClient"), false);
  });
});
