import {
  createInternalDatabaseRuntime,
  parseDatabaseConfig,
  type InternalDatabaseRuntime,
} from "./client.js";
import {
  createCatalogueReadRepository,
  createContentReadRepository,
  createLocationsReadRepository,
  createPricingReadRepository,
  type CatalogueReadRepository,
  type ContentReadRepository,
  type LocationsReadRepository,
  type PricingReadRepository,
} from "./repositories/domain.repositories.js";
import { createPrismaOutboxRepository } from "./repositories/outbox.repository.js";
import type { DatabaseConnectionConfig, OutboxRepository } from "./types.js";

export const DATABASE_OWNERSHIP_BOUNDARY = "services/api-only" as const;

export { parseDatabaseConfig } from "./client.js";
export { assertSafeOutboxPayload } from "./repositories/outbox.repository.js";
export {
  createRuntimeStateStoreFromEnv,
  type RuntimeStateStore,
} from "./repositories/runtime-state.repository.js";
export type {
  CatalogueReadRepository,
  ContentReadRepository,
  LocationsReadRepository,
  PricingReadRepository,
} from "./repositories/domain.repositories.js";
export type {
  BusinessOverrideCandidate,
  ClaimType,
  DatabaseConnectionConfig,
  EnqueueOutboxInput,
  FulfilmentStatus,
  JobStatus,
  JsonObject,
  JsonPrimitive,
  JsonValue,
  OrderStatus,
  OutboxEventRecord,
  OutboxRepository,
  OutletType,
  PaymentStatus,
  PublicationStatus,
  PublicCategorySummary,
  PublicProductSummary,
  PublicProductVariantSummary,
  PublishedContentPageRecord,
  PublishedOutletSummary,
  QuantityTierCandidate,
  QuoteStatus,
  QuoteType,
  SalesChannel,
  VariantPriceCandidate,
} from "./types.js";

export interface DatabaseRepositories {
  readonly catalogue: CatalogueReadRepository;
  readonly pricing: PricingReadRepository;
  readonly locations: LocationsReadRepository;
  readonly content: ContentReadRepository;
  readonly outbox: OutboxRepository;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

/**
 * Creates the repository facade for services/api without leaking Prisma types (ADR-004, VAL-11).
 */
export function createDatabaseRepositories(
  config: DatabaseConnectionConfig,
): DatabaseRepositories {
  const runtime: InternalDatabaseRuntime = createInternalDatabaseRuntime(config);

  return {
    catalogue: createCatalogueReadRepository(runtime.prisma),
    pricing: createPricingReadRepository(runtime.prisma),
    locations: createLocationsReadRepository(runtime.prisma),
    content: createContentReadRepository(runtime.prisma),
    outbox: createPrismaOutboxRepository(runtime.prisma),
    ping: () => runtime.ping(),
    close: () => runtime.close(),
  };
}

/**
 * Convenience helper validating env config before opening repository pool.
 */
export function createDatabaseRepositoriesFromEnv(
  env: Record<string, string | undefined>,
): DatabaseRepositories {
  return createDatabaseRepositories(parseDatabaseConfig(env));
}
