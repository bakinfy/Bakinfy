import type { MetadataRoute } from "next";
import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";
import {
  CATALOGUE_CATEGORIES,
  SAMPLE_CATALOGUE_PRODUCTS,
} from "../lib/catalogue-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = CANONICAL_APP_ORIGINS.corporate;
  const staticPaths = [
    "",
    "/shop",
    "/custom-cakes",
    "/about",
    "/our-kitchen",
    "/contact",
    "/faq",
  ];

  const categoryPaths = CATALOGUE_CATEGORIES.map((c) => `/categories/${c.slug}`);
  const productPaths = SAMPLE_CATALOGUE_PRODUCTS.map((p) => `/products/${p.slug}`);

  return [...staticPaths, ...categoryPaths, ...productPaths].map((path) => ({
    url: `${baseUrl}${path || "/"}`,
    changeFrequency: "weekly",
    priority: path === "" || path === "/shop" ? 1 : 0.7,
  }));
}
