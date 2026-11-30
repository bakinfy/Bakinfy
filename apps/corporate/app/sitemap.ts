import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";
import { fetchLiveCatalogue } from "../lib/live-catalogue";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");

  const baseUrl = CANONICAL_APP_ORIGINS.corporate;
  const generatedAt = new Date();
  const { categories, products } = await fetchLiveCatalogue();

  const corePaths = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/shop", priority: 0.95, changeFrequency: "daily" as const },
    { path: "/locations", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/custom-cakes", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/partners", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/our-kitchen", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/faq", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.75, changeFrequency: "monthly" as const },
    {
      path: "/policies/shipping-delivery",
      priority: 0.5,
      changeFrequency: "monthly" as const,
    },
    {
      path: "/policies/cancellation-refund",
      priority: 0.5,
      changeFrequency: "monthly" as const,
    },
    { path: "/policies/privacy", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/policies/terms", priority: 0.5, changeFrequency: "monthly" as const },
  ];

  const categoryEntries: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${baseUrl}/categories/${c.slug}`,
    lastModified: generatedAt,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: generatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...corePaths.map((entry) => ({
      url: `${baseUrl}${entry.path || "/"}`,
      lastModified: generatedAt,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
    ...categoryEntries,
    ...productEntries,
  ];
}
