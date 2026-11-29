export type PublicationStatus = "draft" | "published" | "archived";
export type SalesChannel = "b2c" | "b2b";
export type ClaimType = "ingredient" | "allergen" | "dietary";
export type OutletType = "company_owned" | "franchise_operated";

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "cancelled"
  | "completed";

export type PaymentStatus =
  | "not_started"
  | "pending"
  | "authorized"
  | "paid"
  | "failed"
  | "cancelled"
  | "refund_pending"
  | "partially_refunded"
  | "refunded";

export type FulfilmentStatus =
  | "not_started"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "picked_up"
  | "cancelled";

export type QuoteType = "b2c_custom_cake" | "b2b";

export type QuoteStatus =
  | "submitted"
  | "under_review"
  | "needs_information"
  | "quoted"
  | "accepted"
  | "declined"
  | "expired"
  | "withdrawn"
  | "converted_to_order";

export type JobStatus = "pending" | "processing" | "completed" | "dead_letter";

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export interface DatabaseConnectionConfig {
  /** Pooled connection URL for runtime queries (Supabase Supavisor :6543?pgbouncer=true). */
  pooledDatabaseUrl: string;
  /** Direct/session connection URL for Prisma Migrate and operational tooling (:5432). */
  directDatabaseUrl: string;
  /** Bounded pg Pool size to fit Supabase Pro + Cloud Run concurrency limits. */
  maxPoolConnections: number;
}

export interface PublicCategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isFeatured: boolean;
}

export interface PublicProductVariantSummary {
  id: string;
  label: string;
  sku: string | null;
  weightGrams: number | null;
  servingsLabel: string | null;
  sortOrder: number;
}

export interface PublicProductSummary {
  id: string;
  categoryId: string;
  categorySlug: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  isEggless: boolean;
  isCustomOrderOnly: boolean;
  variants: PublicProductVariantSummary[];
}

export interface PublishedOutletSummary {
  id: string;
  slug: string;
  displayName: string;
  outletType: OutletType;
  shortDescription: string | null;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  publicPhone: string | null;
  publicEmail: string | null;
  isFeatured: boolean;
}

export interface PublishedContentPageRecord {
  id: string;
  slug: string;
  title: string;
  bodyJson: JsonValue;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date | null;
}

export interface VariantPriceCandidate {
  amountPaise: number;
  validFrom: Date | null;
  validTo: Date | null;
}

export interface QuantityTierCandidate extends VariantPriceCandidate {
  minQuantity: number;
  maxQuantity: number | null;
}

export interface BusinessOverrideCandidate extends VariantPriceCandidate {
  id: string;
  reason: string;
}

export interface OutboxEventRecord {
  id: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payloadJson: JsonObject;
  idempotencyKey: string;
  status: JobStatus;
  attempts: number;
  maxAttempts: number;
  availableAt: Date;
  lockedUntil: Date | null;
  lockedBy: string | null;
  lastError: string | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface EnqueueOutboxInput {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payloadJson: JsonObject;
  idempotencyKey: string;
  maxAttempts?: number;
  availableAt?: Date;
}

export interface OutboxRepository {
  enqueue(input: EnqueueOutboxInput): Promise<OutboxEventRecord>;
  claimNextBatch(
    workerId: string,
    limit: number,
    leaseDurationMs: number,
  ): Promise<OutboxEventRecord[]>;
  markCompleted(jobId: string, workerId: string): Promise<void>;
  markFailedOrDeadLetter(
    jobId: string,
    workerId: string,
    errorSummary: string,
    nextAvailableAt: Date,
  ): Promise<JobStatus>;
  reclaimExpiredLeases(): Promise<number>;
}
