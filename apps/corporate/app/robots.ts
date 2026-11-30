import type { MetadataRoute } from "next";
import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";

const PRIVATE_PATHS = [
  "/admin",
  "/api",
  "/checkout",
  "/account",
  "/login",
  "/partners/portal",
  "/partners/login",
  "/invoice",
  "/order",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Google-Extended",
          "Claude-Web",
          "Applebot-Extended",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${CANONICAL_APP_ORIGINS.corporate}/sitemap.xml`,
    host: CANONICAL_APP_ORIGINS.corporate,
  };
}
