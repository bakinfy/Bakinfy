import { AsyncLocalStorage } from "node:async_hooks";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  createRuntimeStateStoreFromEnv,
  type RuntimeStateStore,
} from "@bakinfy/database";
import {
  isSupabaseStateMirrorEnabled,
  loadSnapshotFromSupabaseStorage,
  saveSnapshotToSupabaseStorage,
} from "../admin/supabase-storage.js";

function resolveExistingSiblingDir(folderName: "data" | "uploads"): string {
  const candidates = [
    path.resolve(process.cwd(), folderName),
    path.resolve(process.cwd(), "..", "..", folderName),
    path.resolve(process.cwd(), "services", "api", folderName),
    path.resolve(process.cwd(), "..", "..", "services", "api", folderName),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[1] ?? path.resolve(process.cwd(), folderName);
}

export class RuntimePersistenceService {
  private readonly pgStore: RuntimeStateStore;
  private readonly fileStoreEnabled: boolean;
  private readonly dataDir: string;
  private readonly uploadsDir: string;
  private readonly pendingSaves = new Set<Promise<void>>();
  private readonly batchStore = new AsyncLocalStorage<Map<string, unknown>>();
  private readonly storageEmptyNamespaces = new Set<string>();
  private lastLoadFailed = false;

  constructor() {
    this.pgStore = createRuntimeStateStoreFromEnv(process.env);
    this.fileStoreEnabled =
      process.env.BAKINFY_DISABLE_FILE_STORE !== "1" &&
      process.env.VERCEL !== "1" &&
      !process.argv.some((arg) => arg.endsWith(".test.js"));
    this.dataDir =
      process.env.BAKINFY_DATA_DIR?.trim() || resolveExistingSiblingDir("data");
    this.uploadsDir =
      process.env.BAKINFY_UPLOADS_DIR?.trim() ||
      resolveExistingSiblingDir("uploads");
  }

  isPostgresActive(): boolean {
    return this.pgStore.isEnabled();
  }

  isCloudStoreActive(): boolean {
    return this.pgStore.isEnabled() || isSupabaseStateMirrorEnabled();
  }

  didLastLoadFail(): boolean {
    return this.lastLoadFailed;
  }

  getUploadsDir(): string {
    return this.uploadsDir;
  }

  async withPreloadedSnapshots<R>(
    namespaces: readonly string[],
    fn: () => Promise<R>,
  ): Promise<R> {
    if (!this.pgStore.isEnabled() || namespaces.length === 0) {
      return fn();
    }
    const batch = new Map<string, unknown>();
    try {
      const rows = await this.pgStore.loadSnapshots(namespaces);
      this.lastLoadFailed = false;
      for (const ns of namespaces) {
        batch.set(ns, Object.prototype.hasOwnProperty.call(rows, ns) ? rows[ns] : null);
      }
      return this.batchStore.run(batch, fn);
    } catch (err) {
      this.lastLoadFailed = true;
      console.error(
        `[RuntimePersistence] Failed to batch-load namespaces from PostgreSQL:`,
        err,
      );
      return fn();
    }
  }

  async load<T>(namespace: string, fileName: string): Promise<T | null> {
    let pgQuerySucceeded = false;
    const batch = this.batchStore.getStore();
    if (batch?.has(namespace)) {
      pgQuerySucceeded = true;
      const batchValue = batch.get(namespace);
      if (batchValue !== null && batchValue !== undefined) {
        return batchValue as T;
      }
    } else if (this.pgStore.isEnabled()) {
      try {
        const pgData = await this.pgStore.loadSnapshot<T>(namespace);
        this.lastLoadFailed = false;
        pgQuerySucceeded = true;
        if (pgData !== null) {
          return pgData;
        }
      } catch (err) {
        this.lastLoadFailed = true;
        console.error(
          `[RuntimePersistence] Failed to load '${namespace}' from PostgreSQL:`,
          err,
        );
      }
    }

    const skipKnownEmptyStorage =
      pgQuerySucceeded && this.storageEmptyNamespaces.has(namespace);

    if (isSupabaseStateMirrorEnabled() && !skipKnownEmptyStorage) {
      try {
        const cloudData = await loadSnapshotFromSupabaseStorage<T>(namespace);
        this.lastLoadFailed = false;
        if (cloudData !== null) {
          this.storageEmptyNamespaces.delete(namespace);
          return cloudData;
        }
        if (pgQuerySucceeded) {
          this.storageEmptyNamespaces.add(namespace);
        }
      } catch (err) {
        this.lastLoadFailed = true;
        console.error(
          `[RuntimePersistence] Failed to load '${namespace}' from Supabase Storage state:`,
          err,
        );
      }
    }

    if (!this.fileStoreEnabled) return null;
    try {
      const targetPath = path.resolve(this.dataDir, fileName);
      const raw = readFileSync(targetPath, "utf8");
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  saveSyncSnapshot(fileName: string, payload: unknown): void {
    if (!this.fileStoreEnabled) return;
    try {
      const targetPath = path.resolve(this.dataDir, fileName);
      mkdirSync(path.dirname(targetPath), { recursive: true });
      writeFileSync(targetPath, JSON.stringify(payload, null, 2), "utf8");
    } catch {
      // Ignore write failures on ephemeral/read-only filesystems
    }
  }

  save<T>(namespace: string, fileName: string, payload: T): Promise<void> {
    this.storageEmptyNamespaces.delete(namespace);
    this.saveSyncSnapshot(fileName, payload);

    const tasks: Promise<void>[] = [];

    if (this.pgStore.isEnabled()) {
      const pgOp = this.pgStore
        .saveSnapshot(namespace, payload)
        .catch((err: unknown) => {
          console.error(
            `[RuntimePersistence] Failed to save '${namespace}' to PostgreSQL:`,
            err,
          );
        })
        .finally(() => {
          this.pendingSaves.delete(pgOp);
        });
      this.pendingSaves.add(pgOp);
      tasks.push(pgOp);
    }

    if (isSupabaseStateMirrorEnabled()) {
      const cloudOp = saveSnapshotToSupabaseStorage(namespace, payload)
        .catch((err: unknown) => {
          console.error(
            `[RuntimePersistence] Failed to mirror '${namespace}' to Supabase Storage:`,
            err,
          );
        })
        .finally(() => {
          this.pendingSaves.delete(cloudOp);
        });
      this.pendingSaves.add(cloudOp);
      tasks.push(cloudOp);
    }

    if (tasks.length === 0) {
      return Promise.resolve();
    }
    return Promise.allSettled(tasks).then(() => undefined);
  }

  /**
   * Awaits all in-flight PostgreSQL snapshot writes before returning a serverless response.
   */
  async flush(): Promise<void> {
    while (this.pendingSaves.size > 0) {
      await Promise.allSettled([...this.pendingSaves]);
    }
  }

  async pingPostgres(): Promise<boolean> {
    if (!this.pgStore.isEnabled()) return false;
    try {
      return await this.pgStore.ping();
    } catch {
      return false;
    }
  }

  async close(): Promise<void> {
    await this.flush();
    await this.pgStore.close();
  }
}
