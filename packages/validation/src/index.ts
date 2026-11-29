import { z } from "zod";

/**
 * Cursor pagination query parameters aligned with docs/33 §2.
 */
export const PaginationQuerySchema = z
  .object({
    cursor: z.string().min(1).max(256).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

/**
 * Idempotency-Key header constraint for retryable mutations (docs/33 §2).
 */
export const IdempotencyKeySchema = z
  .string()
  .trim()
  .min(8)
  .max(128)
  .regex(/^[A-Za-z0-9_.:-]+$/);

/**
 * Opaque request identifier format used in API response metadata.
 */
export const RequestIdSchema = z.string().min(4).max(128);
