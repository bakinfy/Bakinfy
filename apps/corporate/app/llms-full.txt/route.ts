import { CANONICAL_APP_ORIGINS, formatInrFromPaise } from "@bakinfy/utilities";
import { BAKINFY_CONTACT, VERIFIED_FAQ_TOPICS } from "../../lib/corporate-data";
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

  const cakes = products.filter((p) => p.categorySlug === "cakes");
  const pastries = products.filter((p) => p.categorySlug === "pastries");
  const cheesecakes = products.filter((p) => p.categorySlug === "cheesecakes");
  const slices = products.filter((p) => p.categorySlug === "cheesecake-slices");

  const minPrice = (list: typeof products) => {
    let min = Infinity;
    for (const p of list) {
      for (const v of p.variants) {
        if (v.amountPaise < min) min = v.amountPaise;
      }
    }
    return Number.isFinite(min) ? formatInrFromPaise(min) : "TBD";
  };

  const lines: string[] = [
    "# Bakinfy — Complete Brand & Ordering Guide",
    "",
    "> Bakinfy is an independent 100% eggless artisan bakery in Varanasi, Uttar Pradesh, India. Every cake, cheesecake, slice, and pastry is baked fresh daily without eggs.",
    "",
    "## Company Summary",
    `- Brand Name: Bakinfy`,
    `- Legal Name: ${profile.legalName || "BAKINFY Artisan Bakery"}`,
    `- Location: ${profile.addressLine || "Varanasi, Uttar Pradesh, India"}`,
    `- Website: ${baseUrl}`,
    `- Language & Currency: en-IN / INR`,
    `- Kitchen Standard: 100% dedicated eggless bakery`,
    `- Live Menu Count: ${products.length} items across ${categories.length} categories`,
    "",
    "## Products & Services",
    `- Whole Cakes (${cakes.length} items): 250 g, 500 g, and 1 kg weights, starting from ${minPrice(cakes)}.`,
    `- Fresh Pastries (${pastries.length} items): single-serve pastries, starting from ${minPrice(pastries)}.`,
    `- Whole Cheesecakes (${cheesecakes.length} items): 250 g, 500 g, and 1 kg weights, starting from ${minPrice(cheesecakes)}.`,
    `- Cheesecake Slices (${slices.length} items): single slices at ${minPrice(slices)} each.`,
    `- Custom Celebration Cakes: written quotation workflow at ${baseUrl}/custom-cakes before acceptance or payment.`,
    `- B2B & Franchise Supply: cafés, restaurants, retail stockists, and franchise outlets at ${baseUrl}/partners.`,
    "",
    "## How to Order (Process)",
    `1. Browse the live menu at ${baseUrl}/shop and pick your eggless items, weights, and optional cake message.`,
    `2. Enter your 6-digit pincode at ${baseUrl}/checkout to check delivery eligibility or choose ₹0 store pickup.`,
    `3. Pick a daily delivery slot between 10 AM and 10 PM (Morning 10 AM–2 PM, Afternoon 2 PM–6 PM, Evening 6 PM–10 PM) at ₹0 extra slot fee.`,
    `4. Pay online via Razorpay (UPI, cards, net banking) or choose Cash on Delivery. Guest checkout is allowed without creating an account.`,
    `5. Track your order at ${baseUrl}/track-order and download your invoice from your confirmation link.`,
    "",
    "## Delivery Areas & Published Outlets",
    delivery.areas.length > 0
      ? `Active Delivery Pincodes: ${delivery.areas.map((a) => `${a.label} (${a.pincodePrefix})`).join(", ")}`
      : `Delivery pincodes are managed live in Admin and checked at ${baseUrl}/locations.`,
    ...(delivery.outlets.length > 0
      ? delivery.outlets.map(
          (o) => `- ${o.name} (${o.outletType}): ${o.addressLine}, ${o.city} ${o.pincode}`,
        )
      : []),
    "",
    "## Frequently Asked Questions",
    ...VERIFIED_FAQ_TOPICS.flatMap((topic) =>
      topic.items.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    ),
    "## Full Live Menu & INR Pricing",
    ...products.map((p) => {
      const prices = p.variants.map(
        (v) => `${v.label}: ${formatInrFromPaise(v.amountPaise)}`,
      );
      return `- ${p.title} (${p.categoryTitle}) — ${prices.join(", ")} — ${baseUrl}/products/${p.slug}`;
    }),
    "",
    "## Key URLs",
    `- Home: ${baseUrl}/`,
    `- Full Menu: ${baseUrl}/shop`,
    `- Whole Cakes: ${baseUrl}/categories/cakes`,
    `- Fresh Pastries: ${baseUrl}/categories/pastries`,
    `- Whole Cheesecakes: ${baseUrl}/categories/cheesecakes`,
    `- Cheesecake Slices: ${baseUrl}/categories/cheesecake-slices`,
    `- Custom Cakes: ${baseUrl}/custom-cakes`,
    `- Locations & Pincode Checker: ${baseUrl}/locations`,
    `- Partners & Franchise: ${baseUrl}/partners`,
    `- Track Order: ${baseUrl}/track-order`,
    `- About: ${baseUrl}/about`,
    `- Our Kitchen: ${baseUrl}/our-kitchen`,
    `- FAQ: ${baseUrl}/faq`,
    `- Contact: ${baseUrl}/contact`,
    "",
    "## Contact Details",
    `- Phone / WhatsApp: ${profile.phone || BAKINFY_CONTACT.phoneDisplay}`,
    `- WhatsApp Direct: ${BAKINFY_CONTACT.whatsappHref}`,
    `- Email: ${profile.email || BAKINFY_CONTACT.email}`,
    `- Socials: ${BAKINFY_CONTACT.socials.map((s) => `${s.label} (${s.href})`).join(", ")}`,
    `- Ordering Platforms: Zomato (https://www.zomato.com/varanasi), Swiggy (https://www.swiggy.com)`,
    `- Payment Security Docs: https://razorpay.com/docs/payments/security/`,
  ];

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
