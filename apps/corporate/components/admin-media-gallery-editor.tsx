"use client";

import { useState } from "react";
import { uploadAdminMediaFile } from "../lib/client-media-upload";

export interface AdminMediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  alt: string;
  isPrimary?: boolean;
}

/**
 * Appends uploaded or attached media items and promotes the first new upload
 * to Cover if there is no cover yet or the existing cover is a stock `/images/` asset.
 */
export function mergeMediaWithSmartCover(
  existing: readonly AdminMediaItem[],
  added: readonly AdminMediaItem[],
): AdminMediaItem[] {
  if (added.length === 0) return [...existing];
  const currentPrimary =
    existing.find((item) => item.isPrimary) ?? existing[0] ?? null;
  const shouldPromoteFirstAdded =
    !currentPrimary || currentPrimary.url.startsWith("/images/");

  if (shouldPromoteFirstAdded) {
    return [
      ...existing.map((item) => ({ ...item, isPrimary: false })),
      ...added.map((item, idx) => ({ ...item, isPrimary: idx === 0 })),
    ];
  }

  return [...existing, ...added.map((item) => ({ ...item, isPrimary: false }))];
}

export function AdminMediaGalleryEditor({
  title = "Photos & Videos",
  subtitle = "Upload multiple photos (JPG, PNG, WebP) and videos (MP4, WebM, MOV up to 25 MB).",
  defaultAlt,
  items,
  onChange,
  onStatus,
}: {
  title?: string;
  subtitle?: string;
  defaultAlt: string;
  items: readonly AdminMediaItem[];
  onChange: (next: AdminMediaItem[]) => void;
  onStatus?: (message: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [manualType, setManualType] = useState<"image" | "video">("image");
  const [manualUrl, setManualUrl] = useState("");
  const [manualAlt, setManualAlt] = useState("");

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    onStatus?.("");
    try {
      const uploaded: AdminMediaItem[] = [];
      for (const file of Array.from(files)) {
        const result = await uploadAdminMediaFile(file);
        uploaded.push({
          id: result.id,
          type: result.type,
          url: result.url,
          alt: defaultAlt || file.name.replace(/\.[^.]+$/, ""),
          isPrimary: false,
        });
      }
      onChange(mergeMediaWithSmartCover(items, uploaded));
      onStatus?.(
        `Uploaded ${uploaded.length} file(s). Click Save to publish changes.`,
      );
    } catch (err) {
      onStatus?.(
        err instanceof Error ? err.message : "Unable to upload media file.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleAttachUrl = () => {
    const cleanUrl = manualUrl.trim();
    if (!cleanUrl) return;
    const newItem: AdminMediaItem = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: manualType,
      url: cleanUrl,
      alt: manualAlt.trim() || defaultAlt || "BAKINFY creation",
      isPrimary: false,
    };
    onChange(mergeMediaWithSmartCover(items, [newItem]));
    setManualUrl("");
    setManualAlt("");
  };

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-medium text-navy">{title}</h3>
          <p className="text-xs text-cocoa">{subtitle}</p>
        </div>
        <label className="bakinfy-pressable inline-flex min-h-10 cursor-pointer items-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
          {uploading ? "Uploading…" : "+ Upload Photos / Videos"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
            onChange={handleFileUpload}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
        <select
          aria-label="Media type"
          value={manualType}
          onChange={(e) => setManualType(e.target.value as "image" | "video")}
          className="min-h-10 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
        >
          <option value="image">Photo URL</option>
          <option value="video">Video URL</option>
        </select>
        <input
          type="text"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          placeholder="/images/hero-showcase.jpg or https://..."
          className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy sm:col-span-2"
        />
        <button
          type="button"
          onClick={handleAttachUrl}
          className="inline-flex min-h-10 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
        >
          + Attach URL
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-xs text-cocoa">
          No photos or videos attached yet. Upload files above to showcase multiple angles or videos.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-background">
                {item.type === "video" ? (
                  <video
                    src={item.url}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.alt || defaultAlt}
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute left-2 top-2 rounded-sm bg-navy/90 px-2 py-0.5 text-[10px] font-semibold text-ivory uppercase">
                  {item.type} {item.isPrimary ? "· Cover" : ""}
                </span>
              </div>

              <input
                type="text"
                value={item.alt}
                aria-label="Media alt description"
                placeholder="Describe photo/video..."
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, alt: e.target.value };
                  onChange(next);
                }}
                className="min-h-9 rounded-md border border-border bg-background px-2.5 text-xs text-navy"
              />

              <div className="flex flex-wrap gap-1.5">
                {!item.isPrimary ? (
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        items.map((m, mIdx) => ({
                          ...m,
                          isPrimary: mIdx === idx,
                        })),
                      )
                    }
                    className="inline-flex min-h-8 items-center rounded border border-border bg-background px-2 text-[11px] font-semibold text-navy"
                  >
                    Set Cover
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    const next = items.filter((_, mIdx) => mIdx !== idx);
                    const first = next[0];
                    if (first && !next.some((m) => m.isPrimary)) {
                      next[0] = { ...first, isPrimary: true };
                    }
                    onChange(next);
                  }}
                  className="inline-flex min-h-8 items-center rounded border border-border bg-background px-2 text-[11px] font-semibold text-cocoa hover:text-navy"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
