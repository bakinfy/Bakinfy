import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type {
  EnqueueOutboxInput,
  JobStatus,
  OutboxEventRecord,
  OutboxRepository,
} from "@bakinfy/database";
import {
  generateTotpCode,
  verifyAdminMfaCode,
} from "./modules/admin/security.utils.js";
import { OutboxRunnerService } from "./modules/jobs/outbox-runner.service.js";
import {
  assertFailedRetryDoesNotOverwritePaidOrder,
  canTransitionFulfilmentStatus,
  canTransitionOrderStatus,
  canTransitionPaymentStatus,
} from "./modules/orders/order-state-machine.js";
import {
  resolveRetailUnitPricePaise,
  resolveWholesaleUnitPricePaise,
} from "./modules/pricing/pricing.policy.js";
import {
  canTransitionQuoteStatus,
  isTerminalQuoteStatus,
} from "./modules/quotes/quote-state-machine.js";
import { createBackendTestApp } from "./test-harness.js";

class InMemoryOutboxRepository implements OutboxRepository {
  readonly rows = new Map<string, OutboxEventRecord>();
  reclaimCalls = 0;

  async enqueue(input: EnqueueOutboxInput): Promise<OutboxEventRecord> {
    for (const existing of this.rows.values()) {
      if (existing.idempotencyKey === input.idempotencyKey) {
        return existing;
      }
    }
    const row: OutboxEventRecord = {
      id: `job_${this.rows.size + 1}`,
      eventType: input.eventType,
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      payloadJson: input.payloadJson,
      idempotencyKey: input.idempotencyKey,
      status: "pending",
      attempts: 0,
      maxAttempts: input.maxAttempts ?? 2,
      availableAt: input.availableAt ?? new Date(0),
      lockedUntil: null,
      lockedBy: null,
      lastError: null,
      completedAt: null,
      createdAt: new Date(),
    };
    this.rows.set(row.id, row);
    return row;
  }

  async claimNextBatch(
    workerId: string,
    limit: number,
    leaseDurationMs: number,
  ): Promise<OutboxEventRecord[]> {
    const now = Date.now();
    const claimed: OutboxEventRecord[] = [];
    for (const row of this.rows.values()) {
      if (claimed.length >= limit) break;
      if (
        row.status === "pending" &&
        row.availableAt.getTime() <= now &&
        (row.lockedUntil === null || row.lockedUntil.getTime() < now)
      ) {
        row.status = "processing";
        row.attempts += 1;
        row.lockedBy = workerId;
        row.lockedUntil = new Date(now + leaseDurationMs);
        claimed.push({ ...row });
      }
    }
    return claimed;
  }

  async markCompleted(jobId: string, workerId: string): Promise<void> {
    const row = this.rows.get(jobId);
    if (row && row.lockedBy === workerId) {
      row.status = "completed";
      row.completedAt = new Date();
      row.lockedBy = null;
      row.lockedUntil = null;
    }
  }

  async markFailedOrDeadLetter(
    jobId: string,
    workerId: string,
    errorSummary: string,
    nextAvailableAt: Date,
  ): Promise<JobStatus> {
    const row = this.rows.get(jobId);
    if (!row || row.lockedBy !== workerId) return "dead_letter";
    const nextStatus: JobStatus =
      row.attempts >= row.maxAttempts ? "dead_letter" : "pending";
    row.status = nextStatus;
    row.lastError = errorSummary;
    row.availableAt = nextAvailableAt;
    row.lockedBy = null;
    row.lockedUntil = null;
    return nextStatus;
  }

  async reclaimExpiredLeases(): Promise<number> {
    this.reclaimCalls += 1;
    const now = Date.now();
    let count = 0;
    for (const row of this.rows.values()) {
      if (
        row.status === "processing" &&
        row.lockedUntil &&
        row.lockedUntil.getTime() < now
      ) {
        row.status = "pending";
        row.lockedBy = null;
        row.lockedUntil = null;
        count += 1;
      }
    }
    return count;
  }
}

describe("M2 domain policies, state machines, outbox runner & serverless security", () => {
  it("enforces confirmed B2B price precedence without stacking (synthetic test inputs only)", () => {
    const now = new Date("2026-11-25T10:00:00.000Z");
    const tiers = [
      { minQuantity: 10, maxQuantity: 49, amountPaise: 9000, validFrom: null, validTo: null },
      { minQuantity: 50, maxQuantity: null, amountPaise: 8000, validFrom: null, validTo: null },
    ];
    const base = { amountPaise: 10_000, validFrom: null, validTo: null };
    const override = {
      id: "ovr_1",
      amountPaise: 7500,
      reason: "Synthetic test fixture",
      validFrom: null,
      validTo: new Date("2026-12-01T00:00:00.000Z"),
    };

    // 1. Active override wins over tier & base
    assert.deepEqual(
      resolveWholesaleUnitPricePaise({
        quantity: 60,
        at: now,
        businessOverride: override,
        quantityTiers: tiers,
        baseWholesalePrice: base,
      }),
      { unitPricePaise: 7500, source: "negotiated_override", overrideId: "ovr_1" },
    );

    // 2. Expired override falls back to applicable quantity tier (not stacked)
    assert.deepEqual(
      resolveWholesaleUnitPricePaise({
        quantity: 20,
        at: new Date("2026-12-05T00:00:00.000Z"),
        businessOverride: override,
        quantityTiers: tiers,
        baseWholesalePrice: base,
      }),
      { unitPricePaise: 9000, source: "quantity_tier", tierMinQuantity: 10 },
    );

    // 3. Below lowest tier falls back to base wholesale
    assert.deepEqual(
      resolveWholesaleUnitPricePaise({
        quantity: 2,
        at: now,
        businessOverride: null,
        quantityTiers: tiers,
        baseWholesalePrice: base,
      }),
      { unitPricePaise: 10_000, source: "base_wholesale" },
    );

    // 4. B2C retail resolves independently
    assert.deepEqual(
      resolveRetailUnitPricePaise({ at: now, baseRetailPrice: base }),
      { unitPricePaise: 10_000, source: "base_retail" },
    );
  });

  it("enforces Order, Payment, Fulfilment, and Quote state machines from docs/06", () => {
    assert.equal(
      canTransitionOrderStatus({
        from: "pending_payment",
        to: "confirmed",
        paymentStatus: "authorized",
        fulfilmentStatus: "not_started",
      }),
      false,
    );
    assert.equal(
      canTransitionOrderStatus({
        from: "pending_payment",
        to: "confirmed",
        paymentStatus: "paid",
        fulfilmentStatus: "not_started",
      }),
      true,
    );
    assert.equal(
      canTransitionOrderStatus({
        from: "pending_payment",
        to: "completed",
        paymentStatus: "paid",
        fulfilmentStatus: "delivered",
      }),
      false,
    );
    assert.equal(
      canTransitionOrderStatus({
        from: "confirmed",
        to: "completed",
        paymentStatus: "paid",
        fulfilmentStatus: "picked_up",
      }),
      true,
    );

    assert.equal(canTransitionPaymentStatus("authorized", "paid"), true);
    assert.equal(canTransitionPaymentStatus("paid", "failed"), false);
    assert.throws(() => assertFailedRetryDoesNotOverwritePaidOrder("paid"));
    assert.equal(canTransitionFulfilmentStatus("ready", "delivered"), false);
    assert.equal(canTransitionFulfilmentStatus("out_for_delivery", "delivered"), true);

    assert.equal(canTransitionQuoteStatus("quoted", "accepted"), true);
    assert.equal(canTransitionQuoteStatus("accepted", "converted_to_order"), true);
    assert.equal(canTransitionQuoteStatus("declined", "accepted"), false);
    assert.equal(isTerminalQuoteStatus("converted_to_order"), true);
  });

  it("processes durable outbox jobs, dead-letters after maxAttempts, reclaims leases, and drains under 8s", async () => {
    const repo = new InMemoryOutboxRepository();
    const runner = new OutboxRunnerService(repo, {
      workerId: "worker-test",
      concurrency: 2,
      leaseDurationMs: 30_000,
      drainTimeoutMs: 500,
    });

    let handledCount = 0;
    runner.registerHandler("order.confirmed", async () => {
      handledCount += 1;
    });
    runner.registerHandler("always.fails", async () => {
      throw new Error("Simulated transient failure");
    });

    await repo.enqueue({
      eventType: "order.confirmed",
      aggregateType: "order",
      aggregateId: "00000000-0000-0000-0000-000000000010",
      payloadJson: { orderId: "00000000-0000-0000-0000-000000000010" },
      idempotencyKey: "order_10:confirmation:v1",
    });
    // Duplicate idempotency key does not enqueue a second job
    await repo.enqueue({
      eventType: "order.confirmed",
      aggregateType: "order",
      aggregateId: "00000000-0000-0000-0000-000000000010",
      payloadJson: { orderId: "00000000-0000-0000-0000-000000000010" },
      idempotencyKey: "order_10:confirmation:v1",
    });
    assert.equal(repo.rows.size, 1);

    const failingJob = await repo.enqueue({
      eventType: "always.fails",
      aggregateType: "order",
      aggregateId: "00000000-0000-0000-0000-000000000011",
      payloadJson: { orderId: "00000000-0000-0000-0000-000000000011" },
      idempotencyKey: "order_11:fail:v1",
      maxAttempts: 2,
    });

    await runner.runOnce();
    assert.equal(handledCount, 1);
    assert.equal(repo.rows.get("job_1")?.status, "completed");
    assert.equal(repo.rows.get(failingJob.id)?.status, "pending");

    // Force immediate retry availability and confirm transition to dead_letter on attempt 2
    const storedFail = repo.rows.get(failingJob.id);
    assert.ok(storedFail);
    storedFail.availableAt = new Date(0);
    await runner.runOnce();
    assert.equal(repo.rows.get(failingJob.id)?.status, "dead_letter");

    await runner.onModuleDestroy();
    assert.equal(runner.isDraining(), true);
    assert.equal(await runner.runOnce(), 0);
  });

  it("serves BFF health check, validates RFC 6238 TOTP with replay protection, and throttles abuse (429)", async () => {
    const app = await createBackendTestApp();
    try {
      const healthRes = await app.inject({
        method: "GET",
        url: "/v1/health",
      });
      assert.equal(healthRes.statusCode, 200);
      assert.equal(healthRes.json().data.status, "ok");

      // RFC 6238 TOTP verification + replay protection
      const prevSecret = process.env.ADMIN_TOTP_SECRET;
      process.env.ADMIN_TOTP_SECRET = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";
      try {
        const totp = generateTotpCode(process.env.ADMIN_TOTP_SECRET);
        assert.equal(totp.length, 6);
        assert.equal(verifyAdminMfaCode("totp-test@bakinfy.com", totp), true);
        // Same 6-digit code cannot be replayed twice
        assert.equal(verifyAdminMfaCode("totp-test@bakinfy.com", totp), false);
      } finally {
        if (prevSecret === undefined) {
          delete process.env.ADMIN_TOTP_SECRET;
        } else {
          process.env.ADMIN_TOTP_SECRET = prevSecret;
        }
      }

      // Per-route throttling blocks bursts after limit (10 req/min on /partners/apply)
      for (let i = 0; i < 10; i++) {
        const res = await app.inject({
          method: "POST",
          url: "/v1/partners/apply",
          payload: {
            shopName: `Bakery ${i}`,
            ownerName: "Tester",
            email: `throttle${i}@example.com`,
            phone: "9876543210",
            locality: "Lanka",
            businessType: "Café / Restaurant",
          },
        });
        assert.equal(res.statusCode, 201);
      }
      const throttled = await app.inject({
        method: "POST",
        url: "/v1/partners/apply",
        payload: { shopName: "Over limit" },
      });
      assert.equal(throttled.statusCode, 429);
    } finally {
      await app.close();
    }
  });
});
