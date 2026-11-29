"use client";

import { useEffect, useMemo, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import { uploadAdminMediaFile } from "../../../lib/client-media-upload";
import {
  executeOwnerDeleteOrRequest,
  useAdminSession,
} from "../../../lib/use-admin-role";

interface AdminVariant {
  id: string;
  label: string;
  packDetail: string;
  sku: string;
  amountPaise: number;
  isAvailable?: boolean;
}

interface AdminMediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  alt: string;
  isPrimary?: boolean;
}

interface AdminCategory {
  slug: string;
  title: string;
}

interface AdminProduct {
  slug: string;
  title: string;
  categorySlug: string;
  shortDescription?: string;
  craftStory?: string;
  flavourNotes?: string[];
  craftAttribute?: "Daily Bake" | "Chilled Craft" | "Gift-Ready";
  storageNote?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  media?: AdminMediaItem[];
  variants: AdminVariant[];
}

const DEFAULT_CATEGORIES: readonly AdminCategory[] = [
  { slug: "cakes", title: "Whole Cakes" },
  { slug: "pastries", title: "Fresh Pastries" },
  { slug: "cheesecakes", title: "Whole Cheesecakes" },
  { slug: "cheesecake-slices", title: "Cheesecake Slices" },
];

const CRAFT_ATTRIBUTES: readonly ("Daily Bake" | "Chilled Craft" | "Gift-Ready")[] = [
  "Daily Bake",
  "Chilled Craft",
  "Gift-Ready",
];

async function uploadMediaFile(file: File): Promise<AdminMediaItem> {
  const uploaded = await uploadAdminMediaFile(file);
  return {
    id: uploaded.id,
    type: uploaded.type,
    url: uploaded.url,
    alt: file.name.replace(/\.[^.]+$/, ""),
    isPrimary: false,
  };
}

export default function AdminProductsPage() {
  const { isOwner } = useAdminSession();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([...DEFAULT_CATEGORIES]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("all");

  // Quick-Add New Product state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState("cakes");
  const [variantLabel, setVariantLabel] = useState("500 g");
  const [packDetail, setPackDetail] = useState("Serves 4–6");
  const [priceRupees, setPriceRupees] = useState("699");
  const [createShortDesc, setCreateShortDesc] = useState("");
  const [createMedia, setCreateMedia] = useState<AdminMediaItem[]>([]);
  const [uploadingCreateMedia, setUploadingCreateMedia] = useState(false);

  // Full Editor state
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [flavourNotesInput, setFlavourNotesInput] = useState("");
  const [uploadingEditMedia, setUploadingEditMedia] = useState(false);
  const [manualMediaUrl, setManualMediaUrl] = useState("");
  const [manualMediaType, setManualMediaType] = useState<"image" | "video">("image");
  const [manualMediaAlt, setManualMediaAlt] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadProducts = async () => {
    const [prodRes, catRes] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/admin/categories", { cache: "no-store" }),
    ]);
    if (prodRes.ok) {
      const json = (await prodRes.json()) as { data: { products: AdminProduct[] } };
      setProducts(json.data.products);
    }
    if (catRes.ok) {
      const json = (await catRes.json()) as { data: { categories: AdminCategory[] } };
      if (json.data.categories.length > 0) {
        setCategories(json.data.categories);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch("/api/admin/categories", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
    ]).then(
      ([prodJson, catJson]: [
        { data?: { products: AdminProduct[] } } | null,
        { data?: { categories: AdminCategory[] } } | null,
      ]) => {
        if (!active) return;
        if (prodJson?.data?.products) setProducts(prodJson.data.products);
        if (catJson?.data?.categories && catJson.data.categories.length > 0) {
          setCategories(catJson.data.categories);
        }
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCat =
        activeCategoryFilter === "all" ||
        product.categorySlug === activeCategoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        q.length === 0 ||
        product.title.toLowerCase().includes(q) ||
        product.variants.some((v) => v.sku.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [products, activeCategoryFilter, searchQuery]);

  const openEditor = (product: AdminProduct) => {
    const cloned: AdminProduct = {
      ...product,
      flavourNotes: product.flavourNotes ? [...product.flavourNotes] : [],
      media: product.media ? product.media.map((m) => ({ ...m })) : [],
      variants: product.variants.map((v) => ({
        ...v,
        isAvailable: v.isAvailable ?? true,
      })),
    };
    setEditingProduct(cloned);
    setFlavourNotesInput((cloned.flavourNotes ?? []).join(", "));
    setManualMediaUrl("");
    setManualMediaAlt("");
    setStatusMsg("");
  };

  const handleCreateMediaUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploadingCreateMedia(true);
    setStatusMsg("");
    try {
      const uploaded: AdminMediaItem[] = [];
      for (const file of Array.from(files)) {
        const item = await uploadMediaFile(file);
        uploaded.push(item);
      }
      setCreateMedia((prev) => {
        const merged = [...prev, ...uploaded];
        const first = merged[0];
        if (first && !merged.some((m) => m.isPrimary)) {
          merged[0] = { ...first, isPrimary: true };
        }
        return merged;
      });
      setStatusMsg(`Uploaded ${uploaded.length} media file(s) ready for new item.`);
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? err.message : "Unable to upload media file.",
      );
    } finally {
      setUploadingCreateMedia(false);
      event.target.value = "";
    }
  };

  const handleCreateProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMsg("");
    const amountPaise = Math.round(Number(priceRupees) * 100);
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title,
        categorySlug,
        variantLabel,
        packDetail,
        amountPaise,
        ...(createShortDesc.trim()
          ? { shortDescription: createShortDesc.trim() }
          : {}),
        ...(createMedia.length > 0 ? { media: createMedia } : {}),
      }),
    });
    if (res.ok) {
      setTitle("");
      setCreateShortDesc("");
      setCreateMedia([]);
      setShowCreateForm(false);
      setStatusMsg("Product added to live menu on www.bakinfy.com.");
      await loadProducts();
    } else {
      const err = (await res.json()) as { error?: { message?: string } };
      setStatusMsg(err.error?.message ?? "Unable to create product.");
    }
  };

  const handlePriceUpdate = async (
    slug: string,
    variantId: string,
    nextPaise: number,
  ) => {
    setStatusMsg("");
    const res = await fetch(
      `/api/admin/products/${encodeURIComponent(slug)}/variants/${encodeURIComponent(variantId)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ amountPaise: nextPaise }),
      },
    );
    if (res.ok) {
      setStatusMsg("Updated INR price on live menu.");
      await loadProducts();
    }
  };

  const handleQuickVisibilityToggle = async (product: AdminProduct) => {
    const nextActive = !(product.isActive ?? true);
    const res = await fetch(
      `/api/admin/products/${encodeURIComponent(product.slug)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      },
    );
    if (res.ok) {
      setStatusMsg(
        nextActive
          ? `${product.title} is now visible on www.bakinfy.com.`
          : `${product.title} is now hidden from www.bakinfy.com.`,
      );
      await loadProducts();
    }
  };

  const handleEditMediaUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!editingProduct) return;
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploadingEditMedia(true);
    setStatusMsg("");
    try {
      const uploaded: AdminMediaItem[] = [];
      for (const file of Array.from(files)) {
        const item = await uploadMediaFile(file);
        uploaded.push(item);
      }
      setEditingProduct((prev) => {
        if (!prev) return null;
        const merged = [...(prev.media ?? []), ...uploaded];
        const first = merged[0];
        if (first && !merged.some((m) => m.isPrimary)) {
          merged[0] = { ...first, isPrimary: true };
        }
        return { ...prev, media: merged };
      });
      setStatusMsg(`Uploaded ${uploaded.length} file(s). Click Save All Changes to publish.`);
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? err.message : "Unable to upload media file.",
      );
    } finally {
      setUploadingEditMedia(false);
      event.target.value = "";
    }
  };

  const handleAddManualMediaUrl = () => {
    if (!editingProduct || !manualMediaUrl.trim()) return;
    const newItem: AdminMediaItem = {
      id: `media-${Date.now()}`,
      type: manualMediaType,
      url: manualMediaUrl.trim(),
      alt: manualMediaAlt.trim() || editingProduct.title,
      isPrimary: (editingProduct.media ?? []).length === 0,
    };
    setEditingProduct({
      ...editingProduct,
      media: [...(editingProduct.media ?? []), newItem],
    });
    setManualMediaUrl("");
    setManualMediaAlt("");
  };

  const handleSaveEditor = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingProduct) return;
    setSavingEdit(true);
    setStatusMsg("");
    const parsedNotes = flavourNotesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(editingProduct.slug)}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            title: editingProduct.title,
            categorySlug: editingProduct.categorySlug,
            shortDescription: editingProduct.shortDescription ?? "",
            craftStory: editingProduct.craftStory ?? "",
            flavourNotes: parsedNotes,
            craftAttribute: editingProduct.craftAttribute ?? "Daily Bake",
            storageNote: editingProduct.storageNote ?? "",
            isActive: editingProduct.isActive ?? true,
            isFeatured: editingProduct.isFeatured ?? false,
            media: editingProduct.media ?? [],
            variants: editingProduct.variants,
          }),
        },
      );

      if (res.ok) {
        setStatusMsg(`Saved all changes to "${editingProduct.title}" — live on website.`);
        setEditingProduct(null);
        await loadProducts();
      } else {
        const err = (await res.json()) as { error?: { message?: string } };
        setStatusMsg(err.error?.message ?? "Unable to save product changes.");
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteProduct = async (slug: string, productTitle: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/products/${encodeURIComponent(slug)}`,
      entityType: "product",
      targetKey: slug,
      targetLabel: productTitle,
    });
    setStatusMsg(result.message);
    setEditingProduct(null);
    if (result.outcome === "deleted") {
      await loadProducts();
    }
  };

  return (
    <AdminShell>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
            Menu, Media &amp; INR Pricing
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Add, edit, hide, or delete cakes, photos, videos, variants, and INR prices — synced live to the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="bakinfy-pressable inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
        >
          {showCreateForm ? "Close New Item Form" : "+ Add New Menu Item"}
        </button>
      </header>

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      {showCreateForm ? (
        <section className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="font-display text-2xl font-medium text-navy">
            Add New Product
          </h2>
          <form onSubmit={handleCreateProduct} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label htmlFor="prod-title" className="block text-xs font-semibold text-navy">
                Product Title
              </label>
              <input
                id="prod-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pistachio Rose Tres Leches"
                className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
              />
            </div>
            <div>
              <label htmlFor="prod-cat" className="block text-xs font-semibold text-navy">
                Category
              </label>
              <select
                id="prod-cat"
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prod-var" className="block text-xs font-semibold text-navy">
                Variant / Serves
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="prod-var"
                  type="text"
                  required
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                  className="min-h-11 w-1/2 rounded-md border border-border bg-background px-2.5 py-2 text-sm text-navy"
                />
                <input
                  type="text"
                  required
                  aria-label="Serving info"
                  value={packDetail}
                  onChange={(e) => setPackDetail(e.target.value)}
                  className="min-h-11 w-1/2 rounded-md border border-border bg-background px-2.5 py-2 text-sm text-navy"
                />
              </div>
            </div>
            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-navy">
                Price (INR)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="prod-price"
                  type="number"
                  min={10}
                  required
                  value={priceRupees}
                  onChange={(e) => setPriceRupees(e.target.value)}
                  className="min-h-11 w-24 rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                />
                <button
                  type="submit"
                  className="bakinfy-pressable inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="prod-short-desc" className="block text-xs font-semibold text-navy">
                Short Description (optional)
              </label>
              <input
                id="prod-short-desc"
                type="text"
                value={createShortDesc}
                onChange={(e) => setCreateShortDesc(e.target.value)}
                placeholder="100% eggless cake layered with roasted pistachios & rose milk."
                className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label htmlFor="create-media-upload" className="block text-xs font-semibold text-navy">
                Upload Photos / Videos (JPG, PNG, WebP, MP4, WebM)
              </label>
              <input
                id="create-media-upload"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                onChange={handleCreateMediaUpload}
                disabled={uploadingCreateMedia}
                className="mt-1 block w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-navy"
              />
              {createMedia.length > 0 ? (
                <p className="mt-1 text-xs text-cocoa">
                  {createMedia.length} file(s) attached.
                </p>
              ) : null}
            </div>
          </form>
        </section>
      ) : null}

      {/* Full Product Editor Modal */}
      {editingProduct ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full Product Editor"
          className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-3 backdrop-blur-sm sm:p-6"
        >
          <section className="mx-auto my-4 w-full max-w-4xl rounded-2xl border-2 border-gold bg-surface p-5 shadow-2xl sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-cocoa uppercase">
                  Editing Menu Item
                </p>
                <h2 className="font-display text-2xl font-medium text-navy sm:text-3xl">
                  {editingProduct.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy"
              >
                Close Editor
              </button>
            </div>

            <form onSubmit={handleSaveEditor} className="mt-5 flex flex-col gap-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <label htmlFor="edit-title" className="block text-xs font-semibold text-navy">
                    Product Title
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    required
                    value={editingProduct.title}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, title: e.target.value })
                    }
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  />
                </div>

                <div>
                  <label htmlFor="edit-category" className="block text-xs font-semibold text-navy">
                    Category
                  </label>
                  <select
                    id="edit-category"
                    value={editingProduct.categorySlug}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        categorySlug: e.target.value,
                      })
                    }
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-craft" className="block text-xs font-semibold text-navy">
                    Craft Badge
                  </label>
                  <select
                    id="edit-craft"
                    value={editingProduct.craftAttribute ?? "Daily Bake"}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        craftAttribute: e.target.value as AdminProduct["craftAttribute"],
                      })
                    }
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  >
                    {CRAFT_ATTRIBUTES.map((attr) => (
                      <option key={attr} value={attr}>
                        {attr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-notes" className="block text-xs font-semibold text-navy">
                    Flavour Notes (comma separated)
                  </label>
                  <input
                    id="edit-notes"
                    type="text"
                    value={flavourNotesInput}
                    onChange={(e) => setFlavourNotesInput(e.target.value)}
                    placeholder="Dark couverture, Roasted cocoa, Velvet ganache"
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-5">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                    <input
                      type="checkbox"
                      checked={editingProduct.isActive ?? true}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isActive: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    Visible on Menu
                  </label>
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                    <input
                      type="checkbox"
                      checked={editingProduct.isFeatured ?? false}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isFeatured: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    Featured Item
                  </label>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label htmlFor="edit-short-desc" className="block text-xs font-semibold text-navy">
                    Short Description
                  </label>
                  <textarea
                    id="edit-short-desc"
                    rows={2}
                    value={editingProduct.shortDescription ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortDescription: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="edit-craft-story" className="block text-xs font-semibold text-navy">
                    Tasting Notes &amp; Craft Story
                  </label>
                  <textarea
                    id="edit-craft-story"
                    rows={2}
                    value={editingProduct.craftStory ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        craftStory: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  />
                </div>

                <div>
                  <label htmlFor="edit-storage" className="block text-xs font-semibold text-navy">
                    Storage &amp; Serving Note
                  </label>
                  <textarea
                    id="edit-storage"
                    rows={2}
                    value={editingProduct.storageNote ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        storageNote: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  />
                </div>
              </div>

              {/* Photos & Videos Gallery */}
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-medium text-navy">
                      Photos &amp; Videos
                    </h3>
                    <p className="text-xs text-cocoa">
                      Upload photos (JPG, PNG, WebP) &amp; videos (MP4, WebM, MOV up to 25 MB) or replace existing ones.
                    </p>
                  </div>
                  <label className="bakinfy-pressable inline-flex min-h-11 cursor-pointer items-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
                    {uploadingEditMedia ? "Uploading…" : "Upload Photo / Video"}
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                      onChange={handleEditMediaUpload}
                      disabled={uploadingEditMedia}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <select
                    aria-label="Media type"
                    value={manualMediaType}
                    onChange={(e) =>
                      setManualMediaType(e.target.value as "image" | "video")
                    }
                    className="min-h-10 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                  >
                    <option value="image">Photo URL</option>
                    <option value="video">Video URL</option>
                  </select>
                  <input
                    type="text"
                    value={manualMediaUrl}
                    onChange={(e) => setManualMediaUrl(e.target.value)}
                    placeholder="/images/hero-showcase.jpg or https://..."
                    className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualMediaUrl}
                    className="inline-flex min-h-10 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
                  >
                    + Attach URL
                  </button>
                </div>

                {(editingProduct.media ?? []).length === 0 ? (
                  <p className="mt-4 text-xs text-cocoa">
                    No photos or videos attached yet. Upload files above to showcase this item.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(editingProduct.media ?? []).map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-background">
                          {item.type === "video" ? (
                            <video
                              src={item.url}
                              controls
                              muted
                              playsInline
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.url}
                              alt={item.alt || editingProduct.title}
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
                            const nextMedia = [...(editingProduct.media ?? [])];
                            nextMedia[idx] = { ...item, alt: e.target.value };
                            setEditingProduct({ ...editingProduct, media: nextMedia });
                          }}
                          className="min-h-9 rounded-md border border-border bg-background px-2.5 text-xs text-navy"
                        />

                        <div className="flex flex-wrap gap-1.5">
                          {!item.isPrimary ? (
                            <button
                              type="button"
                              onClick={() => {
                                const nextMedia = (editingProduct.media ?? []).map(
                                  (m, mIdx) => ({ ...m, isPrimary: mIdx === idx }),
                                );
                                setEditingProduct({ ...editingProduct, media: nextMedia });
                              }}
                              className="inline-flex min-h-8 items-center rounded border border-border bg-background px-2 text-[11px] font-semibold text-navy"
                            >
                              Set Cover
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => {
                              const nextMedia = (editingProduct.media ?? []).filter(
                                (_, mIdx) => mIdx !== idx,
                              );
                              const firstMedia = nextMedia[0];
                              if (
                                firstMedia &&
                                !nextMedia.some((m) => m.isPrimary)
                              ) {
                                nextMedia[0] = { ...firstMedia, isPrimary: true };
                              }
                              setEditingProduct({ ...editingProduct, media: nextMedia });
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

              {/* Variants & Exact INR Prices */}
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-medium text-navy">
                      Variants, Sizes &amp; Exact INR Prices
                    </h3>
                    <p className="text-xs text-cocoa">
                      Edit weights/boxes, SKUs, serving notes, stock availability, and exact INR prices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIndex = editingProduct.variants.length + 1;
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          ...editingProduct.variants,
                          {
                            id: `${editingProduct.slug}-v${Date.now()}`,
                            label: `Size ${nextIndex}`,
                            packDetail: "Serves 4–6",
                            sku: `BKF-${editingProduct.slug.slice(0, 6).toUpperCase()}-${nextIndex}`,
                            amountPaise: 69900,
                            isAvailable: true,
                          },
                        ],
                      });
                    }}
                    className="inline-flex min-h-10 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
                  >
                    + Add Variant
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-3">
                  {editingProduct.variants.map((variant, vIdx) => (
                    <div
                      key={variant.id}
                      className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-surface p-3 sm:grid-cols-6 sm:items-end"
                    >
                      <div>
                        <label className="block text-[11px] font-semibold text-navy">
                          Size / Label
                        </label>
                        <input
                          type="text"
                          required
                          value={variant.label}
                          onChange={(e) => {
                            const next = [...editingProduct.variants];
                            next[vIdx] = { ...variant, label: e.target.value };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-2.5 text-xs text-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-navy">
                          Serving / Pack
                        </label>
                        <input
                          type="text"
                          required
                          value={variant.packDetail}
                          onChange={(e) => {
                            const next = [...editingProduct.variants];
                            next[vIdx] = { ...variant, packDetail: e.target.value };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-2.5 text-xs text-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-navy">
                          SKU
                        </label>
                        <input
                          type="text"
                          required
                          value={variant.sku}
                          onChange={(e) => {
                            const next = [...editingProduct.variants];
                            next[vIdx] = { ...variant, sku: e.target.value };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs text-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-navy">
                          Price (₹ INR)
                        </label>
                        <input
                          type="number"
                          min={10}
                          required
                          value={Math.round(variant.amountPaise / 100)}
                          onChange={(e) => {
                            const rupees = Math.max(10, Number(e.target.value) || 0);
                            const next = [...editingProduct.variants];
                            next[vIdx] = {
                              ...variant,
                              amountPaise: Math.round(rupees * 100),
                            };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-2.5 text-xs text-navy"
                        />
                      </div>
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                        <input
                          type="checkbox"
                          checked={variant.isAvailable ?? true}
                          onChange={(e) => {
                            const next = [...editingProduct.variants];
                            next[vIdx] = {
                              ...variant,
                              isAvailable: e.target.checked,
                            };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="h-4 w-4 accent-navy"
                        />
                        In Stock
                      </label>
                      <div className="flex justify-end">
                        {editingProduct.variants.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              const next = editingProduct.variants.filter(
                                (_, i) => i !== vIdx,
                              );
                              setEditingProduct({ ...editingProduct, variants: next });
                            }}
                            className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-cocoa hover:text-navy"
                          >
                            Remove
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteProduct(editingProduct.slug, editingProduct.title)
                  }
                  className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-4 text-xs font-semibold text-cocoa hover:text-navy"
                >
                  {isOwner ? "Delete Menu Item" : "Request Item Removal"}
                </button>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-4 text-xs font-semibold text-navy"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="bakinfy-pressable inline-flex min-h-11 items-center rounded-md bg-primary px-6 text-xs font-semibold text-primary-foreground"
                  >
                    {savingEdit ? "Saving…" : "Save All Changes"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {/* Filter & Search Bar */}
      <section className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategoryFilter("all")}
            className={`min-h-10 rounded-full px-3.5 text-xs font-semibold ${
              activeCategoryFilter === "all"
                ? "bg-navy text-ivory"
                : "border border-border bg-surface text-navy"
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategoryFilter(cat.slug)}
              className={`min-h-10 rounded-full px-3.5 text-xs font-semibold ${
                activeCategoryFilter === cat.slug
                  ? "bg-navy text-ivory"
                  : "border border-border bg-surface text-navy"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label="Search menu items"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search cake or SKU…"
          className="min-h-10 w-full rounded-md border border-border bg-surface px-3 text-xs text-navy sm:w-60"
        />
      </section>

      {/* Menu List */}
      <section className="mt-6 flex flex-col gap-4">
        {loading ? (
          <p className="text-sm text-cocoa">Loading products…</p>
        ) : filteredProducts.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface p-6 text-sm text-cocoa">
            No menu items match this filter.
          </p>
        ) : (
          filteredProducts.map((product) => {
            const mediaList = product.media ?? [];
            const photoCount = mediaList.filter((m) => m.type === "image").length;
            const videoCount = mediaList.filter((m) => m.type === "video").length;
            const cover =
              mediaList.find((m) => m.isPrimary) ?? mediaList[0] ?? null;

            return (
              <div
                key={product.slug}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-4">
                    {cover ? (
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                        {cover.type === "video" ? (
                          <video
                            src={cover.url}
                            muted
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cover.url}
                            alt={cover.alt || product.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-2xl font-medium text-navy">
                          {product.title}
                        </h3>
                        <span className="rounded-sm bg-background px-2.5 py-1 text-xs font-medium text-cocoa">
                          {product.categorySlug}
                        </span>
                        <span
                          className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold ${
                            (product.isActive ?? true)
                              ? "bg-navy/10 text-navy"
                              : "bg-cocoa/15 text-cocoa"
                          }`}
                        >
                          {(product.isActive ?? true) ? "Visible" : "Hidden"}
                        </span>
                        {product.isFeatured ? (
                          <span className="rounded-sm bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-navy">
                            Featured
                          </span>
                        ) : null}
                      </div>
                      {product.shortDescription ? (
                        <p className="mt-1 text-xs text-cocoa">
                          {product.shortDescription}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[11px] text-cocoa">
                        {photoCount} photo(s) · {videoCount} video(s) ·{" "}
                        {product.variants.length} variant(s)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickVisibilityToggle(product)}
                      className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy hover:border-gold"
                    >
                      {(product.isActive ?? true) ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditor(product)}
                      className="bakinfy-pressable inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground"
                    >
                      Edit Full Details
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {product.variants.map((variant) => (
                    <div
                      key={variant.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy">
                          {variant.label} · {variant.packDetail}
                        </p>
                        <p className="font-mono text-xs text-cocoa">{variant.sku}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-navy">
                          {formatInrFromPaise(variant.amountPaise)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handlePriceUpdate(
                              product.slug,
                              variant.id,
                              variant.amountPaise + 5000,
                            )
                          }
                          className="inline-flex min-h-10 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
                        >
                          +₹50
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>
    </AdminShell>
  );
}
