"use client";

import { useState } from "react";
import { uploadAdminMediaFiles } from "../lib/client-media-upload";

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

interface LibraryMediaEntry {
  filename: string;
  url: string;
  type: "image" | "video";
  createdAt?: string;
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
  const [uploadProgress, setUploadProgress] = useState("");
  const [manualType, setManualType] = useState<"image" | "video">("image");
  const [manualUrl, setManualUrl] = useState("");
  const [manualAlt, setManualAlt] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryItems, setLibraryItems] = useState<LibraryMediaEntry[]>([]);

  const handleToggleLibrary = async () => {
    if (showLibrary) {
      setShowLibrary(false);
      return;
    }
    setShowLibrary(true);
    setLoadingLibrary(true);
    try {
      const res = await fetch("/api/admin/media/library", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { data?: { items?: LibraryMediaEntry[] } };
        setLibraryItems(json.data?.items ?? []);
      }
    } finally {
      setLoadingLibrary(false);
    }
  };

  const handleAttachLibraryItem = (entry: LibraryMediaEntry) => {
    const cleanKey = entry.filename.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "item";
    const newItem: AdminMediaItem = {
      id: `media-lib-${cleanKey}-${items.length}`,
      type: entry.type,
      url: entry.url,
      alt: defaultAlt || entry.filename.replace(/\.[^.]+$/, ""),
      isPrimary: false,
    };
    onChange(mergeMediaWithSmartCover(items, [newItem]));
    onStatus?.(`Attached ${entry.filename}. Click Save to publish changes.`);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploading(true);
    setUploadProgress(`0 / ${files.length}`);
    onStatus?.("");
    try {
      const results = await uploadAdminMediaFiles(files, {
        concurrency: 3,
        onProgress: (done, total) => setUploadProgress(`${done} / ${total}`),
      });
      const uploaded: AdminMediaItem[] = results.map((result, idx) => ({
        id: result.id,
        type: result.type,
        url: result.url,
        alt: defaultAlt || files[idx]!.name.replace(/\.[^.]+$/, ""),
        isPrimary: false,
      }));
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
      setUploadProgress("");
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLibrary}
            className="inline-flex min-h-10 items-center rounded-md border border-navy bg-surface px-3.5 py-2 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
          >
            {showLibrary ? "Hide Uploaded Library" : "Choose Uploaded Media"}
          </button>
          <label className="bakinfy-pressable inline-flex min-h-10 cursor-pointer items-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
            {uploading ? `Uploading ${uploadProgress}…` : "+ Upload Photos / Videos"}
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
      </div>

      {showLibrary ? (
        <div className="mt-3 rounded-lg border border-border bg-surface p-3">
          <p className="text-xs font-semibold text-navy">
            Uploaded Media Library ({libraryItems.length})
          </p>
          {loadingLibrary ? (
            <p className="mt-2 text-xs text-cocoa">Loading uploaded files…</p>
          ) : libraryItems.length === 0 ? (
            <p className="mt-2 text-xs text-cocoa">No uploaded files found yet.</p>
          ) : (
            <div className="mt-2 grid max-h-64 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
              {libraryItems.map((entry) => {
                const alreadyAdded = items.some((m) => m.url === entry.url);
                return (
                  <button
                    key={entry.url}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => handleAttachLibraryItem(entry)}
                    className={`group flex flex-col overflow-hidden rounded-md border text-left transition-colors ${
                      alreadyAdded
                        ? "border-emerald-600/50 bg-emerald-50/40 opacity-65"
                        : "border-border bg-background hover:border-gold"
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full bg-background">
                      {entry.type === "video" ? (
                        <video
                          src={entry.url}
                          muted
                          playsInline
                          preload="none"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.url}
                          alt={entry.filename}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <span className="truncate px-1.5 py-1 text-[10px] font-medium text-navy">
                      {alreadyAdded ? "Added ✓" : entry.filename}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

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
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-background">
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
