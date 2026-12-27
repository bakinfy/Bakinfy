import { CheckoutDomainError } from "../checkout/checkout.service.js";

const PRIVATE_RUNTIME_BUCKET = "bakinfy-runtime";
let privateBucketReadyPromise: Promise<void> | null = null;
let mediaBucketReadyPromise: Promise<void> | null = null;

function getSupabaseStorageConfig(): {
  supabaseUrl: string;
  serviceRoleKey: string;
  mediaBucket: string;
} | null {
  const isTest = process.argv.some((arg) => arg.endsWith(".test.js"));
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (isTest || !supabaseUrl || !serviceRoleKey) {
    return null;
  }
  return {
    supabaseUrl,
    serviceRoleKey,
    mediaBucket: process.env.SUPABASE_STORAGE_BUCKET?.trim() || "bakinfy-media",
  };
}

export function isSupabaseStateMirrorEnabled(): boolean {
  if (process.env.BAKINFY_DISABLE_SUPABASE_STATE === "1") {
    return false;
  }
  return getSupabaseStorageConfig() !== null;
}

async function ensurePrivateRuntimeBucket(cfg: {
  supabaseUrl: string;
  serviceRoleKey: string;
}): Promise<void> {
  if (!privateBucketReadyPromise) {
    privateBucketReadyPromise = fetch(`${cfg.supabaseUrl}/storage/v1/bucket`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        apikey: cfg.serviceRoleKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        id: PRIVATE_RUNTIME_BUCKET,
        name: PRIVATE_RUNTIME_BUCKET,
        public: false,
      }),
    })
      .then(() => undefined)
      .catch(() => {
        privateBucketReadyPromise = null;
      });
  }
  await privateBucketReadyPromise;
}

export async function loadSnapshotFromSupabaseStorage<T>(
  namespace: string,
): Promise<T | null> {
  if (!isSupabaseStateMirrorEnabled()) return null;
  const cfg = getSupabaseStorageConfig();
  if (!cfg) return null;

  const res = await fetch(
    `${cfg.supabaseUrl}/storage/v1/object/${PRIVATE_RUNTIME_BUCKET}/${encodeURIComponent(namespace)}.json`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        apikey: cfg.serviceRoleKey,
        "cache-control": "no-store",
      },
    },
  );
  if (res.status === 404 || res.status === 400) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Supabase state load failed (${res.status}) for ${namespace}`);
  }
  return (await res.json()) as T;
}

export async function saveSnapshotToSupabaseStorage<T>(
  namespace: string,
  payload: T,
): Promise<void> {
  if (!isSupabaseStateMirrorEnabled()) return;
  const cfg = getSupabaseStorageConfig();
  if (!cfg) return;

  await ensurePrivateRuntimeBucket(cfg);
  const res = await fetch(
    `${cfg.supabaseUrl}/storage/v1/object/${PRIVATE_RUNTIME_BUCKET}/${encodeURIComponent(namespace)}.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        apikey: cfg.serviceRoleKey,
        "content-type": "application/json",
        "x-upsert": "true",
      },
      body: JSON.stringify(payload),
    },
  );
  if (!res.ok) {
    throw new Error(`Supabase state save failed (${res.status}) for ${namespace}`);
  }
}

export interface UploadedMediaLibraryEntry {
  filename: string;
  url: string;
  type: "image" | "video";
  createdAt?: string;
}

export async function listSupabaseMediaLibrary(): Promise<UploadedMediaLibraryEntry[]> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) return [];

  const res = await fetch(
    `${cfg.supabaseUrl}/storage/v1/object/list/${encodeURIComponent(cfg.mediaBucket)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        apikey: cfg.serviceRoleKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        prefix: "",
        limit: 200,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      }),
    },
  );

  if (!res.ok) {
    return [];
  }

  const rows = (await res.json().catch(() => [])) as Array<{
    name?: string;
    created_at?: string;
    metadata?: { mimetype?: string };
  }>;

  return rows
    .filter((row) => Boolean(row.name && !row.name.endsWith("/")))
    .map((row) => {
      const name = row.name!;
      const mime = row.metadata?.mimetype ?? "";
      const isVideo =
        mime.startsWith("video/") || /\.(mp4|webm|mov)(\?|$)/i.test(name);
      return {
        filename: name,
        url: `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.mediaBucket}/${encodeURIComponent(name)}`,
        type: isVideo ? ("video" as const) : ("image" as const),
        createdAt: row.created_at,
      };
    });
}

async function ensurePublicMediaBucket(cfg: {
  supabaseUrl: string;
  serviceRoleKey: string;
  mediaBucket: string;
}): Promise<void> {
  if (!mediaBucketReadyPromise) {
    mediaBucketReadyPromise = fetch(`${cfg.supabaseUrl}/storage/v1/bucket`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        apikey: cfg.serviceRoleKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        id: cfg.mediaBucket,
        name: cfg.mediaBucket,
        public: true,
      }),
    })
      .then(() => undefined)
      .catch(() => {
        mediaBucketReadyPromise = null;
      });
  }
  await mediaBucketReadyPromise;
}

export async function createSupabaseSignedMediaUploadUrl(params: {
  filename: string;
}): Promise<{ signedUrl: string; publicUrl: string } | null> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) {
    return null;
  }

  await ensurePublicMediaBucket(cfg);

  try {
    const signRes = await fetch(
      `${cfg.supabaseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(cfg.mediaBucket)}/${encodeURIComponent(params.filename)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.serviceRoleKey}`,
          apikey: cfg.serviceRoleKey,
          "content-type": "application/json",
        },
        body: "{}",
      },
    );
    if (!signRes.ok) {
      return null;
    }

    const body = (await signRes.json().catch(() => null)) as {
      url?: string;
      signedURL?: string;
    } | null;
    const rawSigned = body?.url ?? body?.signedURL;
    if (!rawSigned) {
      return null;
    }

    const signedUrl = rawSigned.startsWith("http")
      ? rawSigned
      : `${cfg.supabaseUrl}/storage/v1${rawSigned.startsWith("/") ? "" : "/"}${rawSigned}`;

    return {
      signedUrl,
      publicUrl: `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.mediaBucket}/${encodeURIComponent(params.filename)}`,
    };
  } catch {
    return null;
  }
}

export async function uploadToSupabaseStorageIfConfigured(params: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ storageMode: "supabase"; url: string } | null> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) {
    return null;
  }

  await ensurePublicMediaBucket(cfg);

  const uploadRes = await fetch(
    `${cfg.supabaseUrl}/storage/v1/object/${encodeURIComponent(cfg.mediaBucket)}/${encodeURIComponent(params.filename)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        apikey: cfg.serviceRoleKey,
        "content-type": params.mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(params.buffer),
    },
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    console.error(`[SupabaseStorage] Upload failed (${uploadRes.status}):`, errText.slice(0, 400));
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      502,
      `Cloud media upload failed (HTTP ${uploadRes.status}). Please retry or check storage configuration.`,
    );
  }

  return {
    storageMode: "supabase",
    url: `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.mediaBucket}/${encodeURIComponent(params.filename)}`,
  };
}
