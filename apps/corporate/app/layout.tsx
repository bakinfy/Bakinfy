import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";
import { CorporateShell } from "../components/corporate-shell";
import { StorefrontProvider } from "../components/storefront-provider";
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
  themeColor: "#182D71",
};

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_APP_ORIGINS.corporate),
  title: {
    default: "BAKINFY — Artisan Cakes, Pastries & Desserts",
    template: "%s | BAKINFY",
  },
  description:
    "Handcrafted celebration cakes, artisan pastries, mascarpone tiramisu, and fudge brownies baked fresh daily in Varanasi, India.",
  applicationName: "BAKINFY",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${cormorantGaramond.variable} ${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="h-full bg-background text-foreground">
        <StorefrontProvider>
          <CorporateShell>{children}</CorporateShell>
        </StorefrontProvider>
      </body>
    </html>
  );
}
