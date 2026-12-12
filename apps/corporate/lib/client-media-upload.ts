"use client";

export interface UploadedAdminMedia {
  id: string;
  type: "image" | "video";
  url: string;
}

const MAX_DIMENSION_PX = 1600;
const FAST_SKIP_IMAGE_BYTES = 350_000;
const MAX_VERCEL_RAW_BYTES = 3_800_000;

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to decode image"));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Optimizes large photos client-side into WebP (<=1600px) so product/hero photos
 * upload fast and render crisply on mobile, skipping work for already small photos.
 */
async function prepareOptimizedFile(file: File): Promise<{
  filename: string;
  mimeType: string;
  blob: Blob;
}> {
  if (
    !file.type.startsWith("image/") ||
    (file.size <= FAST_SKIP_IMAGE_BYTES &&
      (file.type === "image/webp" ||
        file.type === "image/jpeg" ||
        file.type === "image/avif"))
  ) {
    return { filename: file.name, mimeType: file.type, blob: file };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const scale = Math.min(
      1,
      MAX_DIMENSION_PX / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
    );
    const targetW = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const targetH = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { filename: file.name, mimeType: file.type, blob: file };
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "medium";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    const firstPass = await canvasToBlob(canvas, "image/webp", 0.82);
    if (
      firstPass &&
      (firstPass.size <= MAX_VERCEL_RAW_BYTES || file.size > MAX_VERCEL_RAW_BYTES) &&
      (firstPass.size < file.size || scale < 1 || file.type === "image/png")
    ) {
      return {
        filename: `${baseName}.webp`,
        mimeType: "image/webp",
        blob: firstPass,
      };
    }

    if (firstPass && firstPass.size > MAX_VERCEL_RAW_BYTES) {
      const compactPass = await canvasToBlob(canvas, "image/webp", 0.68);
      if (compactPass && compactPass.size < file.size) {
        return {
          filename: `${baseName}.webp`,
          mimeType: "image/webp",
          blob: compactPass,
        };
      }
    }

    return { filename: file.name, mimeType: file.type, blob: file };
  } catch {
    return { filename: file.name, mimeType: file.type, blob: file };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function tryDirectSupabaseUpload(prepared: {
  filename: string;
  mimeType: string;
  blob: Blob;
}): Promise<UploadedAdminMedia | null> {
  const signRes = await fetch("/api/admin/media/upload-url", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      filename: prepared.filename,
      mimeType: prepared.mimeType,
    }),
  });

  if (!signRes.ok) {
    const errJson = (await signRes.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (signRes.status === 401 || signRes.status === 403) {
      throw new Error(errJson?.error?.message ?? "Only Owner can upload media.");
    }
    return null;
  }

  const signJson = (await signRes.json()) as {
    data?: {
      mode?: "supabase_signed" | "server_fallback";
      id?: string;
      type?: "image" | "video";
      signedUrl?: string;
      publicUrl?: string;
    };
  };

  if (
    signJson.data?.mode !== "supabase_signed" ||
    !signJson.data.signedUrl ||
    !signJson.data.publicUrl ||
    !signJson.data.id ||
    !signJson.data.type
  ) {
    return null;
  }

  try {
    const putRes = await fetch(signJson.data.signedUrl, {
      method: "PUT",
      headers: { "content-type": prepared.mimeType },
      body: prepared.blob,
    });
    if (!putRes.ok) {
      return null;
    }
    return {
      id: signJson.data.id,
      type: signJson.data.type,
      url: signJson.data.publicUrl,
    };
  } catch {
    return null;
  }
}

export async function uploadAdminMediaFile(
  file: File,
): Promise<UploadedAdminMedia> {
  const prepared = await prepareOptimizedFile(file);

  const direct = await tryDirectSupabaseUpload(prepared);
  if (direct) {
    return direct;
  }

  if (prepared.blob.size > MAX_VERCEL_RAW_BYTES) {
    throw new Error(
      "File is too large for server upload (max ~3.8 MB after optimization). Compress videos/images or paste a hosted URL.",
    );
  }

  const formData = new FormData();
  formData.append("file", prepared.blob, prepared.filename);
  formData.append("filename", prepared.filename);
  formData.append("mimeType", prepared.mimeType);

  const res = await fetch("/api/admin/media/upload", {
    method: "POST",
    body: formData,
  });

  const json = (await res.json().catch(() => null)) as {
    data?: { media?: UploadedAdminMedia };
    error?: { message?: string };
  } | null;
  if (!res.ok || !json?.data?.media) {
    throw new Error(json?.error?.message ?? "Media upload failed");
  }
  return json.data.media;
}

export async function uploadAdminMediaFiles(
  files: readonly File[],
  options: {
    concurrency?: number;
    onProgress?: (completed: number, total: number) => void;
  } = {},
): Promise<UploadedAdminMedia[]> {
  if (files.length === 0) return [];
  const concurrency = Math.max(1, Math.min(options.concurrency ?? 3, files.length));
  const results = new Array<UploadedAdminMedia>(files.length);
  let nextIndex = 0;
  let completed = 0;

  async function worker() {
    while (nextIndex < files.length) {
      const idx = nextIndex;
      nextIndex += 1;
      results[idx] = await uploadAdminMediaFile(files[idx]!);
      completed += 1;
      options.onProgress?.(completed, files.length);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}
