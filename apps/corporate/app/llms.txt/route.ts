import { CANONICAL_APP_ORIGINS, formatInrFromPaise } from "@bakinfy/utilities";
import { BAKINFY_CONTACT } from "../../lib/corporate-data";
import {
  fetchLiveCatalogue,
  fetchLiveDeliverySummary,
  fetchLiveInvoiceProfile,
} from "../../lib/live-catalogue";

export async function GET() {
  const baseUrl = CANONICAL_APP_ORIGINS.corporate;
  const [{ categories, products }, profile, delivery] = await Promise.all([
    fetchLiveCatalogue(),
    fetchLiveInvoiceProfile(),
    fetchLiveDeliverySummary(),
  ]);

  const activeAreaNames = delivery.areas.map(
    (a) => `${a.label} (${a.pincodePrefix})`,
  );
  const outletLines = delivery.outlets.map(
    (o) => `- ${o.name} (${o.outletType}): ${o.addressLine}, ${o.city} ${o.pincode}`,
  );

  const lines: string[] = [
    "# BAKINFY",
    "",
    "> BAKINFY is an independent 100% eggless Indian artisan bakery brand headquartered in Varanasi, Uttar Pradesh and expanding across India. BAKINFY is not affiliated with or a misspelling of any other bakery chain.",
    "",
    `Canonical Website: ${baseUrl}`,
    `Legal Name: ${profile.legalName || "BAKINFY Artisan Bakery"}`,
    `Headquarters: ${profile.addressLine || "Varanasi, Uttar Pradesh, India"}`,
    `Contact Email: ${profile.email || BAKINFY_CONTACT.email}`,
    `Contact / WhatsApp: ${profile.phone || BAKINFY_CONTACT.phoneDisplay}`,
    `WhatsApp Link: ${BAKINFY_CONTACT.whatsappHref}`,
    "",
    "## Core Brand Standards",
    "- 100% dedicated eggless kitchen across all cakes, cheesecakes, and pastries.",
    "- Handcrafted fresh daily in small batches.",
    "- Standard Whole Cake sizes: 250 g, 500 g, and 1 kg.",
    "- Direct online ordering with GST invoicing and order tracking, plus B2B franchise & café supply across India.",
    "",
    "## Key Pages",
    `- Home: ${baseUrl}/`,
    `- Full Menu / Shop: ${baseUrl}/shop`,
    `- Locations & Pincode Checker: ${baseUrl}/locations`,
    `- Custom & Wedding Cakes (By Quotation): ${baseUrl}/custom-cakes`,
    `- Franchise & B2B Partners (Pan-India): ${baseUrl}/partners`,
    `- About BAKINFY: ${baseUrl}/about`,
    `- FAQ: ${baseUrl}/faq`,
    "",
    "## Collections",
    ...categories.map(
      (c) =>
        `- ${c.title} (${c.badge}): ${c.summary} — ${baseUrl}/categories/${c.slug}`,
    ),
    "",
    "## Live Menu Sample & INR Pricing",
    ...products.slice(0, 30).map((p) => {
      const prices = p.variants.map(
        (v) => `${v.label}: ${formatInrFromPaise(v.amountPaise)}`,
      );
      return `- ${p.title} (${p.categoryTitle}) — ${prices.join(", ")} — ${baseUrl}/products/${p.slug}`;
    }),
  ];

  if (activeAreaNames.length > 0 || outletLines.length > 0) {
    lines.push("", "## Active Delivery Areas & Published Outlets");
    if (activeAreaNames.length > 0) {
      lines.push(`Delivery Pincodes: ${activeAreaNames.join(", ")}`);
    }
    if (outletLines.length > 0) {
      lines.push(...outletLines);
    }
  }

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
