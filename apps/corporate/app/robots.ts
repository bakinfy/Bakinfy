import type { MetadataRoute } from "next";
import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api"],
    },
    sitemap: `${CANONICAL_APP_ORIGINS.corporate}/sitemap.xml`,
  };
}
