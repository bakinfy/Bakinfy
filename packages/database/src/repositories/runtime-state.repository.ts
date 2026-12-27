import pg from "pg";

export interface RuntimeStateStore {
  isEnabled(): boolean;
  loadSnapshot<T>(namespace: string): Promise<T | null>;
  loadSnapshots(namespaces: readonly string[]): Promise<Record<string, unknown>>;
  saveSnapshot<T>(namespace: string, payload: T): Promise<void>;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

/**
 * Durable PostgreSQL JSONB store for Supabase / Cloud Run deployments.
 * Automatically provisions `bakinfy_runtime_states` on first connect so
 * storefront, orders, partners, audit logs, and control state survive restarts.
 */
export function createRuntimeStateStoreFromEnv(
  env: Record<string, string | undefined>,
): RuntimeStateStore {
  const connectionString = env.DATABASE_URL?.trim();
  const isTestProcess = process.argv.some((arg) => arg.endsWith(".test.js"));

  if (!connectionString || isTestProcess || env.BAKINFY_DISABLE_PG_STORE === "1") {
    return {
      isEnabled: () => false,
      async loadSnapshot() {
        return null;
      },
      async loadSnapshots() {
        return {};
      },
      async saveSnapshot() {
        // No-op when DATABASE_URL is absent or running isolated tests
      },
      async ping() {
        return false;
      },
      async close() {
        // No-op
      },
    };
  }

  const parsedPool = Number(env.DATABASE_POOL_MAX ?? "10");
  const max =
    Number.isInteger(parsedPool) && parsedPool >= 1 && parsedPool <= 50
      ? parsedPool
      : 10;

  const isSupabaseHost =
    connectionString.includes("supabase.co") ||
    connectionString.includes("supabase.com");
  const sslCa = env.DATABASE_SSL_CA?.trim().replace(/\\n/g, "\n");
  const strictSsl =
    Boolean(sslCa) || env.DATABASE_SSL_REJECT_UNAUTHORIZED === "true";

  const pool = new pg.Pool({
    connectionString,
    max,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ...(sslCa
      ? { ssl: { ca: sslCa, rejectUnauthorized: true } }
      : isSupabaseHost
        ? { ssl: { rejectUnauthorized: strictSsl } }
        : {}),
  });

  let schemaReadyPromise: Promise<void> | null = null;

  async function ensureSchema() {
    if (!schemaReadyPromise) {
      schemaReadyPromise = pool
        .query(
          `CREATE TABLE IF NOT EXISTS bakinfy_runtime_states (
             namespace TEXT PRIMARY KEY,
             payload JSONB NOT NULL,
             updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
           );`,
        )
        .then(() => undefined);
    }
    await schemaReadyPromise;
  }

  return {
    isEnabled: () => true,
    async loadSnapshot<T>(namespace: string): Promise<T | null> {
      await ensureSchema();
      const result = await pool.query<{ payload: T }>(
        "SELECT payload FROM bakinfy_runtime_states WHERE namespace = $1 LIMIT 1",
        [namespace],
      );
      return result.rows[0]?.payload ?? null;
    },
    async loadSnapshots(
      namespaces: readonly string[],
    ): Promise<Record<string, unknown>> {
      if (namespaces.length === 0) return {};
      await ensureSchema();
      const result = await pool.query<{ namespace: string; payload: unknown }>(
        "SELECT namespace, payload FROM bakinfy_runtime_states WHERE namespace = ANY($1::text[])",
        [namespaces],
      );
      const map: Record<string, unknown> = {};
      for (const row of result.rows) {
        map[row.namespace] = row.payload;
      }
      return map;
    },
    async saveSnapshot<T>(namespace: string, payload: T): Promise<void> {
      await ensureSchema();
      await pool.query(
        `INSERT INTO bakinfy_runtime_states (namespace, payload, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (namespace)
         DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW();`,
        [namespace, JSON.stringify(payload)],
      );
    },
    async ping(): Promise<boolean> {
      await pool.query("SELECT 1");
      return true;
    },
    async close(): Promise<void> {
      await pool.end();
    },
  };
}
