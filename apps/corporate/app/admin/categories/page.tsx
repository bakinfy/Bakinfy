"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "../../../components/admin-shell";
import { uploadAdminMediaFile } from "../../../lib/client-media-upload";
import {
  executeOwnerDeleteOrRequest,
  useAdminSession,
} from "../../../lib/use-admin-role";

interface AdminCategory {
  slug: string;
  title: string;
  badge: string;
  summary: string;
  heroNote: string;
  imageSrc: string;
  imageAlt: string;
  isActive: boolean;
  sortOrder: number;
}

async function uploadImageFile(file: File): Promise<string> {
  const media = await uploadAdminMediaFile(file);
  return media.url;
}

export default function AdminCategoriesPage() {
  const { isOwner } = useAdminSession();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [editing, setEditing] = useState<AdminCategory | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newBadge, setNewBadge] = useState("Collection");
  const [newSummary, setNewSummary] = useState("");
  const [newImageSrc, setNewImageSrc] = useState("/images/cat-cakes.jpg");

  const loadCategories = async () => {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { data: { categories: AdminCategory[] } };
      setCategories(json.data.categories);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/categories", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: { categories: AdminCategory[] } } | null) => {
        if (!active) return;
        if (json?.data?.categories) setCategories(json.data.categories);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        badge: newBadge,
        summary: newSummary,
        imageSrc: newImageSrc,
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewSummary("");
      setStatusMsg("Category added and live on www.bakinfy.com.");
      await loadCategories();
    } else {
      const err = (await res.json()) as { error?: { message?: string } };
      setStatusMsg(err.error?.message ?? "Unable to create category.");
    }
  };

  const handleSaveEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setStatusMsg("");
    const res = await fetch(
      `/api/admin/categories/${encodeURIComponent(editing.slug)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: editing.title,
          badge: editing.badge,
          summary: editing.summary,
          heroNote: editing.heroNote,
          imageSrc: editing.imageSrc,
          imageAlt: editing.imageAlt,
          isActive: editing.isActive,
          sortOrder: editing.sortOrder,
        }),
      },
    );
    if (res.ok) {
      setStatusMsg(`Updated "${editing.title}" on live site.`);
      setEditing(null);
      await loadCategories();
    } else {
      const err = (await res.json()) as { error?: { message?: string } };
      setStatusMsg(err.error?.message ?? "Unable to update category.");
    }
  };

  const handleDelete = async (slug: string, title: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/categories/${encodeURIComponent(slug)}`,
      entityType: "category",
      targetKey: slug,
      targetLabel: title,
    });
    setStatusMsg(result.message);
    setEditing(null);
    if (result.outcome === "deleted") {
      await loadCategories();
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Categories &amp; Collection Covers
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Create, rename, reorder, hide, or replace cover photos for storefront collections.
        </p>
      </header>

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      <section className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl font-medium text-navy">
          Add New Category
        </h2>
        <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="cat-title" className="block text-xs font-semibold text-navy">
              Category Title
            </label>
            <input
              id="cat-title"
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Festive Hampers"
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label htmlFor="cat-badge" className="block text-xs font-semibold text-navy">
              Badge / Subtitle
            </label>
            <input
              id="cat-badge"
              type="text"
              required
              value={newBadge}
              onChange={(e) => setNewBadge(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="cat-summary" className="block text-xs font-semibold text-navy">
              Summary
            </label>
            <input
              id="cat-summary"
              type="text"
              required
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="Curated gift boxes and artisan assortments."
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="cat-img" className="block text-xs font-semibold text-navy">
              Cover Photo URL or Upload
            </label>
            <div className="mt-1 flex flex-wrap gap-2">
              <input
                id="cat-img"
                type="text"
                required
                value={newImageSrc}
                onChange={(e) => setNewImageSrc(e.target.value)}
                className="min-h-11 flex-1 rounded-md border border-border bg-background px-3 text-xs text-navy"
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy">
                Upload Photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const url = await uploadImageFile(file);
                      setNewImageSrc(url);
                      setStatusMsg("Uploaded cover photo.");
                    } catch (err) {
                      setStatusMsg(err instanceof Error ? err.message : "Upload failed");
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="bakinfy-pressable inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Add Category
            </button>
          </div>
        </form>
      </section>

      {editing ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-3 backdrop-blur-sm sm:p-6"
        >
          <section className="mx-auto my-4 w-full max-w-2xl rounded-2xl border-2 border-gold bg-surface p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-display text-2xl font-medium text-navy">
                Edit Category: {editing.title}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy">Title</label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Badge</label>
                  <input
                    type="text"
                    required
                    value={editing.badge}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Sort Order</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={editing.sortOrder}
                    onChange={(e) =>
                      setEditing({ ...editing, sortOrder: Number(e.target.value) || 1 })
                    }
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                  />
                </div>
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 pt-5 text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={editing.isActive}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                    className="h-4 w-4 accent-navy"
                  />
                  Visible on Website
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy">Summary</label>
                <textarea
                  rows={2}
                  required
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy">
                  Cover Photo
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={editing.imageSrc}
                    alt={editing.imageAlt || editing.title}
                    className="h-20 w-20 rounded-lg border border-border object-cover"
                  />
                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      type="text"
                      value={editing.imageSrc}
                      onChange={(e) => setEditing({ ...editing, imageSrc: e.target.value })}
                      className="min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                    />
                    <label className="inline-flex min-h-10 w-fit cursor-pointer items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground">
                      Upload New Cover Photo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await uploadImageFile(file);
                            setEditing({ ...editing, imageSrc: url });
                          } catch (err) {
                            setStatusMsg(err instanceof Error ? err.message : "Upload failed");
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => handleDelete(editing.slug, editing.title)}
                  className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-4 text-xs font-semibold text-cocoa"
                >
                  {isOwner ? "Delete Category" : "Request Category Removal"}
                </button>
                <button
                  type="submit"
                  className="bakinfy-pressable inline-flex min-h-11 items-center rounded-md bg-primary px-6 text-xs font-semibold text-primary-foreground"
                >
                  Save Category
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {loading ? (
          <p className="text-sm text-cocoa">Loading categories…</p>
        ) : (
          categories.map((cat) => (
            <article
              key={cat.slug}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.imageSrc}
                  alt={cat.imageAlt || cat.title}
                  className="h-20 w-20 shrink-0 rounded-lg border border-border object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-medium text-navy">
                      {cat.title}
                    </h3>
                    <span className="rounded-sm bg-background px-2 py-0.5 text-[11px] font-semibold text-cocoa">
                      {cat.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-cocoa">{cat.summary}</p>
                  <p className="mt-1 text-[11px] text-cocoa">
                    Order #{cat.sortOrder} · {cat.isActive ? "Visible" : "Hidden"}
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEditing({ ...cat })}
                  className="bakinfy-pressable inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground"
                >
                  Edit Category &amp; Photo
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </AdminShell>
  );
}
