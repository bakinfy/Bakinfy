import { randomUUID } from "node:crypto";
import type { OutboxEventRecord, OutboxRepository } from "@bakinfy/database";

export type OutboxJobHandler = (job: OutboxEventRecord) => Promise<void>;

export interface OutboxRunnerOptions {
  workerId?: string;
  concurrency?: number;
  leaseDurationMs?: number;
  drainTimeoutMs?: number;
}

/**
 * Bounded in-process durable outbox runner (ADR-005, VAL-14..VAL-16).
 * Stops claiming new work immediately on shutdown and drains in-flight handlers within 8s.
 */
export class OutboxRunnerService {
  private readonly workerId: string;
  private readonly concurrency: number;
  private readonly leaseDurationMs: number;
  private readonly drainTimeoutMs: number;
  private readonly handlers = new Map<string, OutboxJobHandler>();
  private readonly inFlight = new Set<Promise<void>>();
  private draining = false;

  constructor(
    private readonly repository: OutboxRepository,
    options?: OutboxRunnerOptions,
  ) {
    this.workerId = options?.workerId ?? `worker-${randomUUID()}`;
    this.concurrency = Math.max(1, Math.min(options?.concurrency ?? 2, 10));
    this.leaseDurationMs = options?.leaseDurationMs ?? 60_000;
    this.drainTimeoutMs = Math.min(options?.drainTimeoutMs ?? 7_500, 8_000);
  }

  registerHandler(eventType: string, handler: OutboxJobHandler): void {
    this.handlers.set(eventType, handler);
  }

  isDraining(): boolean {
    return this.draining;
  }

  async runOnce(): Promise<number> {
    if (this.draining) {
      return 0;
    }

    const availableSlots = this.concurrency - this.inFlight.size;
    if (availableSlots <= 0) {
      return 0;
    }

    await this.repository.reclaimExpiredLeases();
    const claimed = await this.repository.claimNextBatch(
      this.workerId,
      availableSlots,
      this.leaseDurationMs,
    );

    if (claimed.length === 0) {
      return 0;
    }

    const batchPromises = claimed.map((job) => {
      const task = this.executeJob(job).finally(() => {
        this.inFlight.delete(task);
      });
      this.inFlight.add(task);
      return task;
    });

    await Promise.allSettled(batchPromises);
    return claimed.length;
  }

  private async executeJob(job: OutboxEventRecord): Promise<void> {
    const handler = this.handlers.get(job.eventType);
    if (!handler) {
      await this.repository.markFailedOrDeadLetter(
        job.id,
        this.workerId,
        `No registered handler for eventType '${job.eventType}'`,
        new Date(Date.now() + 60_000),
      );
      return;
    }

    try {
      await handler(job);
      await this.repository.markCompleted(job.id, this.workerId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown outbox handler failure";
      const backoffMs = Math.min(60_000, 1_000 * 2 ** Math.max(0, job.attempts));
      await this.repository.markFailedOrDeadLetter(
        job.id,
        this.workerId,
        message,
        new Date(Date.now() + backoffMs),
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    this.draining = true;
    if (this.inFlight.size === 0) {
      return;
    }

    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        Promise.allSettled([...this.inFlight]),
        new Promise<void>((resolve) => {
          timeoutHandle = setTimeout(resolve, this.drainTimeoutMs);
        }),
      ]);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }
}
