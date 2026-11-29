import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";
import type { DatabaseConnectionConfig } from "./types.js";

/**
 * Validates runtime and migration PostgreSQL connection settings (ADR-004, ADR-008).
 * Enforces Supavisor transaction mode (?pgbouncer=true on port 6543) when pooled port 6543 is used.
 */
export function parseDatabaseConfig(
  env: Record<string, string | undefined>,
): DatabaseConnectionConfig {
  const pooledDatabaseUrl = env.DATABASE_URL?.trim();
  const directDatabaseUrl = env.DIRECT_URL?.trim();

  if (!pooledDatabaseUrl) {
    throw new Error("DATABASE_URL is required for @bakinfy/database runtime");
  }
  if (!directDatabaseUrl) {
    throw new Error("DIRECT_URL is required for Prisma Migrate tooling");
  }

  let pooledParsed: URL;
  let directParsed: URL;

  try {
    pooledParsed = new URL(pooledDatabaseUrl);
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL");
  }

  try {
    directParsed = new URL(directDatabaseUrl);
  } catch {
    throw new Error("DIRECT_URL must be a valid PostgreSQL connection URL");
  }

  if (
    pooledParsed.protocol !== "postgres:" &&
    pooledParsed.protocol !== "postgresql:"
  ) {
    throw new Error("DATABASE_URL must use postgres:// or postgresql:// scheme");
  }
  if (
    directParsed.protocol !== "postgres:" &&
    directParsed.protocol !== "postgresql:"
  ) {
    throw new Error("DIRECT_URL must use postgres:// or postgresql:// scheme");
  }

  if (
    pooledParsed.port === "6543" &&
    pooledParsed.searchParams.get("pgbouncer") !== "true"
  ) {
    throw new Error(
      "DATABASE_URL on Supavisor transaction port 6543 must include ?pgbouncer=true",
    );
  }

  const parsedPool = Number(env.DATABASE_POOL_MAX ?? "10");
  const maxPoolConnections =
    Number.isInteger(parsedPool) && parsedPool >= 1 && parsedPool <= 50
      ? parsedPool
      : 10;

  return {
    pooledDatabaseUrl,
    directDatabaseUrl,
    maxPoolConnections,
  };
}

export interface InternalDatabaseRuntime {
  readonly prisma: PrismaClient;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

/**
 * Internal-only Prisma + pg Pool factory.
 * Never export PrismaClient or Prisma namespace types outside @bakinfy/database.
 */
export function createInternalDatabaseRuntime(
  config: DatabaseConnectionConfig,
): InternalDatabaseRuntime {
  const pool = new pg.Pool({
    connectionString: config.pooledDatabaseUrl,
    max: config.maxPoolConnections,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  return {
    prisma,
    async ping(): Promise<boolean> {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    },
    async close(): Promise<void> {
      await prisma.$disconnect();
      await pool.end();
    },
  };
}
