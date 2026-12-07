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

  async load<T>(namespace: string, fileName: string): Promise<T | null> {
    if (this.pgStore.isEnabled()) {
      try {
        const pgData = await this.pgStore.loadSnapshot<T>(namespace);
        this.lastLoadFailed = false;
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

    if (isSupabaseStateMirrorEnabled()) {
      try {
        const cloudData = await loadSnapshotFromSupabaseStorage<T>(namespace);
        this.lastLoadFailed = false;
        if (cloudData !== null) {
          return cloudData;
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
