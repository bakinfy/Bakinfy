"use client";

export interface UploadedAdminMedia {
  id: string;
  type: "image" | "video";
  url: string;
}

const MAX_DIMENSION_PX = 1600;
const MAX_VERCEL_RAW_BYTES = 3_100_000;

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Unable to read media file"));
    };
    reader.onerror = () => reject(new Error("Failed to read media file"));
    reader.readAsDataURL(blob);
  });
}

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
 * Optimizes uploaded photos client-side into WebP (<=1600px) so product/hero photos
 * load quickly for mobile shoppers and stay well under Vercel Serverless body limits.
 */
async function prepareOptimizedFile(file: File): Promise<{
  filename: string;
  mimeType: string;
  blob: Blob;
}> {
  if (!file.type.startsWith("image/")) {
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
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    for (const quality of [0.85, 0.72, 0.6]) {
      const webp = await canvasToBlob(canvas, "image/webp", quality);
      if (
        webp &&
        webp.size <= MAX_VERCEL_RAW_BYTES &&
        (webp.size < file.size || scale < 1 || file.size > MAX_VERCEL_RAW_BYTES)
      ) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
        return {
          filename: `${baseName}.webp`,
          mimeType: "image/webp",
          blob: webp,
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

export async function uploadAdminMediaFile(
  file: File,
): Promise<UploadedAdminMedia> {
  const prepared = await prepareOptimizedFile(file);

  if (prepared.blob.size > MAX_VERCEL_RAW_BYTES) {
    throw new Error(
      "File is too large for serverless upload (max ~3 MB after optimization). Compress videos/images or paste a hosted URL.",
    );
  }

  const dataBase64 = await readBlobAsDataUrl(prepared.blob);
  const res = await fetch("/api/admin/media/upload", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      filename: prepared.filename,
      mimeType: prepared.mimeType,
      dataBase64,
    }),
  });

  const json = (await res.json()) as {
    data?: { media?: UploadedAdminMedia };
    error?: { message?: string };
  };
  if (!res.ok || !json.data?.media) {
    throw new Error(json.error?.message ?? "Media upload failed");
  }
  return json.data.media;
}
