"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "../../../components/admin-shell";
import { uploadAdminMediaFile } from "../../../lib/client-media-upload";

interface HeroSlide {
  id: string;
  headlineStart: string;
  headlineItalic: string;
  microLine: string;
  ctaLabel: string;
  ctaHref: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  mediaAlt: string;
  showTextOverlay?: boolean;
}

interface SiteContent {
  heroSlides: HeroSlide[];
  kitchenSection: {
    heading: string;
    description: string;
    imageSrc: string;
    imageAlt: string;
    points: string[];
  };
  announcementBanner: string;
}

async function uploadMedia(file: File): Promise<{ type: "image" | "video"; url: string }> {
  const media = await uploadAdminMediaFile(file);
  return { type: media.type, url: media.url };
}

export default function AdminContentPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/site-content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: { siteContent: SiteContent } } | null) => {
        if (!active) return;
        if (json?.data?.siteContent) setContent(json.data.siteContent);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      });
      if (res.ok) {
        setStatusMsg("Homepage Hero, Kitchen Craft & Banner updated live on www.bakinfy.com.");
      } else {
        const err = (await res.json()) as { error?: { message?: string } };
        setStatusMsg(err.error?.message ?? "Unable to save site content.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Homepage, Hero &amp; Brand Media
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Upload Hero photos or videos, edit homepage headlines, and update the Our Kitchen showcase.
        </p>
      </header>

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      {!content ? (
        <p className="mt-6 text-sm text-cocoa">Loading homepage content…</p>
      ) : (
        <form onSubmit={handleSave} className="mt-6 flex flex-col gap-8">
          {/* Hero Slides */}
          <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-medium text-navy">
                Homepage Hero Slides
              </h2>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    heroSlides: [
                      ...content.heroSlides,
                      {
                        id: `hero-${Date.now()}`,
                        headlineStart: "Freshly baked,",
                        headlineItalic: "crafted for you.",
                        microLine: "100% eggless cakes · Varanasi",
                        ctaLabel: "Order Now",
                        ctaHref: "/shop",
                        mediaType: "image",
                        mediaUrl: "/images/hero-slide-cakes.jpg",
                        mediaAlt: "BAKINFY cake showcase",
                        showTextOverlay: false,
                      },
                    ],
                  })
                }
                className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy"
              >
                + Add Hero Slide
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-5">
              {content.heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-surface">
                        {slide.mediaType === "video" ? (
                          <video
                            src={slide.mediaUrl}
                            controls
                            muted
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={slide.mediaUrl}
                            alt={slide.mediaAlt || slide.headlineStart}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <label className="mt-2 inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground">
                        Upload Hero Photo / Video
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const media = await uploadMedia(file);
                              const nextSlides = [...content.heroSlides];
                              nextSlides[idx] = {
                                ...slide,
                                mediaType: media.type,
                                mediaUrl: media.url,
                              };
                              setContent({ ...content, heroSlides: nextSlides });
                              setStatusMsg("Hero media uploaded. Click Save All Changes to publish.");
                            } catch (err) {
                              setStatusMsg(err instanceof Error ? err.message : "Upload failed");
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8">
                      <div>
                        <label className="block text-xs font-semibold text-navy">
                          Headline (Main)
                        </label>
                        <input
                          type="text"
                          required
                          value={slide.headlineStart}
                          onChange={(e) => {
                            const nextSlides = [...content.heroSlides];
                            nextSlides[idx] = { ...slide, headlineStart: e.target.value };
                            setContent({ ...content, heroSlides: nextSlides });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-navy">
                          Headline (Gold Italic)
                        </label>
                        <input
                          type="text"
                          required
                          value={slide.headlineItalic}
                          onChange={(e) => {
                            const nextSlides = [...content.heroSlides];
                            nextSlides[idx] = { ...slide, headlineItalic: e.target.value };
                            setContent({ ...content, heroSlides: nextSlides });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-navy"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-navy">
                          Subtitle Line
                        </label>
                        <input
                          type="text"
                          required
                          value={slide.microLine}
                          onChange={(e) => {
                            const nextSlides = [...content.heroSlides];
                            nextSlides[idx] = { ...slide, microLine: e.target.value };
                            setContent({ ...content, heroSlides: nextSlides });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-navy">
                          Button Label
                        </label>
                        <input
                          type="text"
                          required
                          value={slide.ctaLabel}
                          onChange={(e) => {
                            const nextSlides = [...content.heroSlides];
                            nextSlides[idx] = { ...slide, ctaLabel: e.target.value };
                            setContent({ ...content, heroSlides: nextSlides });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-navy">
                          Button / Slide Link (/x path)
                        </label>
                        <input
                          type="text"
                          required
                          value={slide.ctaHref}
                          onChange={(e) => {
                            const nextSlides = [...content.heroSlides];
                            nextSlides[idx] = { ...slide, ctaHref: e.target.value };
                            setContent({ ...content, heroSlides: nextSlides });
                          }}
                          className="mt-1 min-h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-navy"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                          <input
                            type="checkbox"
                            checked={slide.showTextOverlay === false}
                            onChange={(e) => {
                              const nextSlides = [...content.heroSlides];
                              nextSlides[idx] = {
                                ...slide,
                                showTextOverlay: !e.target.checked,
                              };
                              setContent({ ...content, heroSlides: nextSlides });
                            }}
                            className="h-4 w-4 accent-navy"
                          />
                          Image already has text (show pure image in slide)
                        </label>
                        {content.heroSlides.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              const nextSlides = content.heroSlides.filter(
                                (_, sIdx) => sIdx !== idx,
                              );
                              setContent({ ...content, heroSlides: nextSlides });
                            }}
                            className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-cocoa hover:text-navy"
                          >
                            Remove Slide
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Our Kitchen Section */}
          <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="font-display text-2xl font-medium text-navy">
              Our Kitchen Craft Section
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.kitchenSection.imageSrc}
                  alt={content.kitchenSection.imageAlt}
                  className="aspect-[4/3] w-full rounded-lg border border-border object-cover"
                />
                <label className="mt-2 inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground">
                  Upload Kitchen Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const media = await uploadMedia(file);
                        setContent({
                          ...content,
                          kitchenSection: {
                            ...content.kitchenSection,
                            imageSrc: media.url,
                          },
                        });
                        setStatusMsg("Kitchen photo uploaded. Click Save All Changes to publish.");
                      } catch (err) {
                        setStatusMsg(err instanceof Error ? err.message : "Upload failed");
                      }
                    }}
                  />
                </label>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-8">
                <div>
                  <label className="block text-xs font-semibold text-navy">Heading</label>
                  <input
                    type="text"
                    required
                    value={content.kitchenSection.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        kitchenSection: {
                          ...content.kitchenSection,
                          heading: e.target.value,
                        },
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={content.kitchenSection.description}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        kitchenSection: {
                          ...content.kitchenSection,
                          description: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bakinfy-pressable inline-flex min-h-12 items-center rounded-lg bg-primary px-8 text-sm font-semibold text-primary-foreground"
            >
              {saving ? "Saving…" : "Save All Changes"}
            </button>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
