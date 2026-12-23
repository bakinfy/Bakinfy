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
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#182D71" },
    { media: "(prefers-color-scheme: dark)", color: "#182D71" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_APP_ORIGINS.corporate),
  title: {
    default: "BAKINFY — 100% Eggless Bakery in India | Cakes, Cheesecakes & Pastries",
    template: "%s | BAKINFY",
  },
  description:
    "BAKINFY is India's 100% eggless artisan bakery brand, handcrafted fresh daily in Varanasi and expanding across India. Order Whole Cakes from ₹199, Cheesecakes, Cheesecake Slices (₹79), Fresh Pastries (from ₹39), and Custom Celebration Cakes.",
  applicationName: "BAKINFY",
  appleWebApp: {
    capable: true,
    title: "BAKINFY",
    statusBarStyle: "black-translucent",
    startupImage: [
      {
        url: "/icons/splash-440x956.png",
        media: "(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-430x932.png",
        media: "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-420x912.png",
        media: "(device-width: 420px) and (device-height: 912px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-402x874.png",
        media: "(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-393x852.png",
        media: "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-390x844.png",
        media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-375x812.png",
        media: "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
      },
      {
        url: "/icons/splash-375x667.png",
        media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
      },
    ],
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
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
      "100% eggless Whole Cakes from ₹199, Cheesecakes, Slices (₹79) & Pastries (₹39). Launching Varanasi, expanding across India.",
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
