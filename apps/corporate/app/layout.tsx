import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";
import { CorporateShell } from "../components/corporate-shell";
import { JsonLd } from "../components/json-ld";
import { StorefrontProvider } from "../components/storefront-provider";
import { buildOrganizationAndWebsiteJsonLd } from "../lib/seo-schema";
import "./globals.css";

const cormorantGaramond = localFont({
  variable: "--font-cormorant-garamond",
  display: "swap",
  src: [
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2",
      weight: "500",
      style: "italic",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2",
      weight: "600",
      style: "italic",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-italic.woff2",
      weight: "700",
      style: "italic",
    },
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#182D71",
};

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_APP_ORIGINS.corporate),
  title: {
    default: "BAKINFY — 100% Eggless Bakery in India | Cakes, Cheesecakes & Pastries",
    template: "%s | BAKINFY",
  },
  description:
    "BAKINFY is India's 100% eggless artisan bakery brand, handcrafted fresh daily in Varanasi and expanding across India. Order Whole Cakes from ₹249, Cheesecakes, Cheesecake Slices (₹79), Fresh Pastries (from ₹39), and Custom Celebration Cakes.",
  applicationName: "BAKINFY",
  keywords: [
    "BAKINFY",
    "Bakinfy Bakery",
    "Bakinfy India",
    "100% eggless bakery India",
    "best bakery near me",
    "best eggless cake shop Varanasi",
    "order eggless cakes online India",
    "cheesecakes Varanasi",
    "custom celebration cakes India",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: CANONICAL_APP_ORIGINS.corporate,
    siteName: "BAKINFY",
    title: "BAKINFY — 100% Eggless Bakery in India | Cakes, Cheesecakes & Pastries",
    description:
      "Handcrafted 100% eggless celebration cakes, cheesecakes, cheesecake slices, and daily pastries baked fresh in Varanasi and expanding pan-India.",
  },
  twitter: {
    card: "summary_large_image",
    site: "@bakinfy",
    title: "BAKINFY — 100% Eggless Bakery in India",
    description:
      "100% eggless Whole Cakes from ₹249, Cheesecakes, Slices (₹79) & Pastries (₹39). Launching Varanasi, expanding across India.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${cormorantGaramond.variable} ${GeistSans.variable} ${GeistMono.variable} min-h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <JsonLd data={buildOrganizationAndWebsiteJsonLd()} />
        <StorefrontProvider>
          <CorporateShell>{children}</CorporateShell>
        </StorefrontProvider>
      </body>
    </html>
  );
}
