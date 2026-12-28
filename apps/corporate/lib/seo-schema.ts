import { CANONICAL_APP_ORIGINS } from "@bakinfy/utilities";
import {
  getDefaultVariant,
  type CatalogueProduct,
} from "./catalogue-data";
import {
  BAKINFY_CONTACT,
  DELIVERY_PARTNER_LINKS,
  type FaqTopicGroup,
} from "./corporate-data";
import type {
  LiveDeliveryAreaSummary,
  LiveInvoiceProfile,
  LiveOutletRecord,
} from "./live-catalogue";

const SITE_URL = CANONICAL_APP_ORIGINS.corporate;

function absoluteMediaUrl(url: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

function collectBrandSameAsUrls(): string[] {
  const socials = BAKINFY_CONTACT.socials.map((s) => s.href);
  const partners = DELIVERY_PARTNER_LINKS.map((p) => p.href).filter(
    (href) =>
      href !== "https://www.zomato.com/varanasi" &&
      href !== "https://www.swiggy.com",
  );
  return [...new Set([...socials, ...partners])];
}

export function buildOrganizationAndWebsiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "BAKINFY",
        alternateName: ["Bakinfy Bakery", "Bakinfy India", "Bakinfy Varanasi"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon`,
        },
        description:
          "BAKINFY is an independent 100% eggless artisan bakery brand in India, handcrafted fresh daily in our Varanasi central kitchen and expanding across India.",
        email: BAKINFY_CONTACT.email,
        telephone: "+91-83180-00757",
        foundingLocation: {
          "@type": "Place",
          name: "Varanasi, Uttar Pradesh, India",
        },
        areaServed: {
          "@type": "Country",
          name: "India",
        },
        sameAs: collectBrandSameAsUrls(),
      },
      {
        "@type": "Brand",
        "@id": `${SITE_URL}/#brand`,
        name: "BAKINFY",
        url: SITE_URL,
        logo: `${SITE_URL}/icon`,
        slogan: "100% Eggless Artisan Cakes, Cheesecakes & Fresh Pastries",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "BAKINFY",
        alternateName: "Bakinfy Bakery India",
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-IN",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "SiteNavigationElement",
        "@id": `${SITE_URL}/#navigation`,
        name: [
          "Shop All Eggless Cakes & Pastries",
          "Whole Cakes (250g · 500g · 1kg)",
          "Fresh Pastries",
          "Whole Cheesecakes",
          "Custom Celebration Cakes",
          "Locations & Delivery Pincodes",
          "Partner & Franchise With BAKINFY",
          "About BAKINFY",
        ],
        url: [
          `${SITE_URL}/shop`,
          `${SITE_URL}/categories/cakes`,
          `${SITE_URL}/categories/pastries`,
          `${SITE_URL}/categories/cheesecakes`,
          `${SITE_URL}/custom-cakes`,
          `${SITE_URL}/locations`,
          `${SITE_URL}/partners`,
          `${SITE_URL}/about`,
        ],
      },
    ],
  };
}

export function buildBakeryLocalBusinessJsonLd(params: {
  profile: LiveInvoiceProfile;
  areas: readonly LiveDeliveryAreaSummary[];
  outlets: readonly LiveOutletRecord[];
}): Record<string, unknown> {
  const areaNames = [
    ...new Set([
      "India",
      "Uttar Pradesh",
      "Varanasi",
      ...params.areas.map((a) =>
        a.city ? `${a.label}, ${a.city}` : a.label,
      ),
      ...params.outlets.map((o) => `${o.locality}, ${o.city}`),
    ]),
  ];

  const primaryOutlet = params.outlets[0] ?? null;

  return {
    "@context": "https://schema.org",
    "@type": "Bakery",
    "@id": `${SITE_URL}/#bakery`,
    name: params.profile.tradeName || "BAKINFY",
    legalName: params.profile.legalName || "BAKINFY Artisan Bakery",
    url: SITE_URL,
    image: `${SITE_URL}/opengraph-image`,
    logo: `${SITE_URL}/icon`,
    description:
      "100% eggless artisan bakery in India — handcrafted whole cakes, cheesecakes, cheesecake slices, fresh pastries, and bespoke celebration cakes launching in Varanasi and expanding pan-India.",
    servesCuisine: "100% Eggless Bakery, Cakes, Cheesecakes, Pastries",
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    telephone: params.profile.phone || BAKINFY_CONTACT.phoneDisplay,
    email: params.profile.email || BAKINFY_CONTACT.email,
    address: {
      "@type": "PostalAddress",
      streetAddress:
        primaryOutlet?.addressLine || params.profile.addressLine || "Varanasi",
      addressLocality: primaryOutlet?.locality || "Varanasi",
      addressRegion: "Uttar Pradesh",
      ...(primaryOutlet?.pincode ? { postalCode: primaryOutlet.pincode } : {}),
      addressCountry: "IN",
    },
    ...(primaryOutlet?.mapsUrl ? { hasMap: primaryOutlet.mapsUrl } : {}),
    areaServed: areaNames.map((name) => ({ "@type": "Place", name })),
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
    sameAs: collectBrandSameAsUrls(),
  };
}

export function buildBreadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteMediaUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(
  product: CatalogueProduct,
): Record<string, unknown> {
  const prices = product.variants
    .map((v) => Math.round(v.amountPaise / 100))
    .filter((n) => n > 0);
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const highPrice = prices.length > 0 ? Math.max(...prices) : lowPrice;
  const imageUrls = (
    product.media && product.media.length > 0
      ? product.media
          .filter((m) => m.type === "image")
          .map((m) => absoluteMediaUrl(m.url))
      : [absoluteMediaUrl(product.imageSrc)]
  ).slice(0, 6);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/products/${product.slug}#product`,
    name: `${product.title} (100% Eggless)`,
    description: product.shortDescription,
    sku: getDefaultVariant(product.variants)?.sampleSku ?? product.slug.toUpperCase(),
    category: product.categoryTitle,
    image: imageUrls,
    brand: {
      "@type": "Brand",
      name: "BAKINFY",
    },
    offers:
      prices.length > 1
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice,
            highPrice,
            offerCount: product.variants.length,
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/products/${product.slug}`,
          }
        : {
            "@type": "Offer",
            priceCurrency: "INR",
            price: lowPrice,
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/products/${product.slug}`,
            seller: { "@id": `${SITE_URL}/#organization` },
          },
  };
}

export function buildFaqJsonLd(
  topics: readonly FaqTopicGroup[],
): Record<string, unknown> {
  return buildFaqListJsonLd(topics.flatMap((topic) => topic.items));
}

export function buildFaqListJsonLd(
  items: readonly { question: string; answer: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildHowToJsonLd(params: {
  name: string;
  description: string;
  steps: readonly { name: string; text: string; url?: string }[];
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: params.name,
    description: params.description,
    inLanguage: "en-IN",
    step: params.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      ...(step.url ? { url: step.url } : {}),
    })),
  };
}
