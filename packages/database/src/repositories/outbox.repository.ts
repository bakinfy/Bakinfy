import { Prisma, type OutboxEvent, type PrismaClient } from "@prisma/client";
import type {
  EnqueueOutboxInput,
  JobStatus,
  JsonObject,
  OutboxEventRecord,
  OutboxRepository,
} from "../types.js";

const FORBIDDEN_PAYLOAD_KEYS = new Set([
  "password",
  "token",
  "secret",
  "apikey",
  "authorization",
  "cvv",
  "cardnumber",
  "email",
  "phone",
  "mobile",
  "address",
]);

function scanObjectForSensitiveKeys(value: unknown, trail = "payloadJson"): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      scanObjectForSensitiveKeys(item, `${trail}[${index}]`),
    );
    return;
  }

  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      const normalized = key.replace(/[_-]/g, "").toLowerCase();
      if (FORBIDDEN_PAYLOAD_KEYS.has(normalized)) {
        throw new Error(
          `Outbox payload violation at ${trail}.${key}: job payloads must contain entity IDs/references only, never PII or secrets (ADR-005).`,
        );
      }
      scanObjectForSensitiveKeys(nested, `${trail}.${key}`);
    }
  }
}

/**
 * Validates that ADR-005 outbox payloads carry non-PII references only.
 */
export function assertSafeOutboxPayload(payload: JsonObject): void {
  scanObjectForSensitiveKeys(payload);
}

function toRecord(row: OutboxEvent): OutboxEventRecord {
  return {
    id: row.id,
    eventType: row.eventType,
    aggregateType: row.aggregateType,
    aggregateId: row.aggregateId,
    payloadJson: row.payloadJson as JsonObject,
    idempotencyKey: row.idempotencyKey,
    status: row.status,
    attempts: row.attempts,
    maxAttempts: row.maxAttempts,
    availableAt: row.availableAt,
    lockedUntil: row.lockedUntil,
    lockedBy: row.lockedBy,
    lastError: row.lastError,
    completedAt: row.completedAt,
    createdAt: row.createdAt,
  };
}

/**
 * PostgreSQL durable outbox repository (ADR-005, VAL-14) using FOR UPDATE SKIP LOCKED.
 */
export function createPrismaOutboxRepository(
  prisma: PrismaClient,
): OutboxRepository {
  return {
    async enqueue(input: EnqueueOutboxInput): Promise<OutboxEventRecord> {
      assertSafeOutboxPayload(input.payloadJson);

      const created = await prisma.outboxEvent.upsert({
        where: { idempotencyKey: input.idempotencyKey },
        update: {},
        create: {
          eventType: input.eventType,
          aggregateType: input.aggregateType,
          aggregateId: input.aggregateId,
          payloadJson: input.payloadJson as Prisma.InputJsonObject,
          idempotencyKey: input.idempotencyKey,
          maxAttempts: input.maxAttempts ?? 5,
          availableAt: input.availableAt ?? new Date(),
        },
      });

      return toRecord(created);
    },

    async claimNextBatch(
      workerId: string,
      limit: number,
      leaseDurationMs: number,
    ): Promise<OutboxEventRecord[]> {
      const safeLimit = Math.max(1, Math.min(limit, 50));
      const leaseSeconds = Math.max(5, Math.ceil(leaseDurationMs / 1000));

      const claimed = await prisma.$queryRaw<OutboxEvent[]>(
        Prisma.sql`
          WITH candidate AS (
            SELECT id
            FROM public.outbox_events
            WHERE status = 'pending'::"JobStatus"
              AND available_at <= NOW()
              AND (locked_until IS NULL OR locked_until < NOW())
            ORDER BY available_at ASC, created_at ASC
            FOR UPDATE SKIP LOCKED
            LIMIT ${safeLimit}
          )
          UPDATE public.outbox_events AS target
          SET status = 'processing'::"JobStatus",
              attempts = target.attempts + 1,
              locked_by = ${workerId},
              locked_until = NOW() + (${leaseSeconds} * INTERVAL '1 second'),
              updated_at = NOW()
          FROM candidate
          WHERE target.id = candidate.id
          RETURNING target.*;
        `,
      );

      return claimed.map(toRecord);
    },

    async markCompleted(jobId: string, workerId: string): Promise<void> {
      await prisma.outboxEvent.updateMany({
        where: {
          id: jobId,
          lockedBy: workerId,
          status: "processing",
        },
        data: {
          status: "completed",
          completedAt: new Date(),
          lockedUntil: null,
          lockedBy: null,
          lastError: null,
        },
      });
    },

    async markFailedOrDeadLetter(
      jobId: string,
      workerId: string,
      errorSummary: string,
      nextAvailableAt: Date,
    ): Promise<JobStatus> {
      const current = await prisma.outboxEvent.findFirst({
        where: { id: jobId, lockedBy: workerId, status: "processing" },
        select: { attempts: true, maxAttempts: true },
      });

      if (!current) {
        return "dead_letter";
      }

      const nextStatus: JobStatus =
        current.attempts >= current.maxAttempts ? "dead_letter" : "pending";

      await prisma.outboxEvent.update({
        where: { id: jobId },
        data: {
          status: nextStatus,
          availableAt: nextAvailableAt,
          lockedUntil: null,
          lockedBy: null,
          lastError: errorSummary.slice(0, 1000),
        },
      });

      return nextStatus;
    },

    async reclaimExpiredLeases(): Promise<number> {
      const result = await prisma.outboxEvent.updateMany({
        where: {
          status: "processing",
          lockedUntil: { lt: new Date() },
        },
        data: {
          status: "pending",
          lockedUntil: null,
          lockedBy: null,
        },
      });

      return result.count;
    },
  };
}
