import { z } from "zod";
import { RequestIdSchema } from "@bakinfy/validation";
import type { components, operations, paths, webhooks } from "./generated/openapi-types.js";

export type { components, operations, paths, webhooks };

/**
 * Stable API error codes defined in docs/33 §2.1 and openapi.yaml.
 */
export const API_ERROR_CODES = [
  "VALIDATION_ERROR",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "CONFLICT",
  "RATE_LIMITED",
  "PRICE_CHANGED",
  "SLOT_UNAVAILABLE",
  "PAYMENT_NOT_VERIFIED",
  "QUOTE_NOT_ACTIONABLE",
  "IDEMPOTENCY_CONFLICT",
  "INTERNAL_ERROR",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
export type OpenApiErrorCode = components["schemas"]["ErrorCode"];

type AssertExact<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

const _assertErrorCodeParity: AssertExact<ApiErrorCode, OpenApiErrorCode> = true;
void _assertErrorCodeParity;

export const ApiMetaSchema = z.object({
  requestId: RequestIdSchema,
  cursor: z.string().nullable().optional(),
});

export type ApiMeta = z.infer<typeof ApiMetaSchema>;

export const HealthDataSchema = z.object({
  status: z.literal("ok"),
  service: z.string(),
  version: z.string(),
  timestamp: z.string(),
});

export type HealthData = z.infer<typeof HealthDataSchema>;

export const HealthSuccessEnvelopeSchema = z.object({
  data: HealthDataSchema,
  meta: ApiMetaSchema,
});

export type HealthSuccessEnvelope = z.infer<typeof HealthSuccessEnvelopeSchema>;

export const ApiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.enum(API_ERROR_CODES),
    message: z.string(),
    fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
    details: z.array(z.string()).optional(),
  }),
  meta: ApiMetaSchema,
});

export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>;
