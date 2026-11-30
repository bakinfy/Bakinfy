export const BAKINFY_BRAND = {
  name: "Bakinfy",
  tagline: "Premium Cakes • Cheesecakes • Pastries",
  egglessNote: "100% Eggless",
  storyLine:
    "Baked Fresh. Made With Love. Every Bakinfy creation is handcrafted 100% eggless using fine couverture chocolate, fresh seasonal fruit and velvety cream.",
  platforms: ["Zomato", "Swiggy"] as const,
} as const;

export interface DeliveryPlatformLink {
  id: "zomato" | "swiggy";
  label: "Zomato" | "Swiggy";
  href: string;
}

/**
 * Zomato & Swiggy store URLs.
 * Note: Zomato and Swiggy do not support `@username` URLs like Instagram.
 * Replace the fallback URLs below directly on GitHub once your restaurant listing URLs go live,
 * or set `NEXT_PUBLIC_ZOMATO_URL` / `NEXT_PUBLIC_SWIGGY_URL` in Vercel Environment Variables.
 */
export const DELIVERY_PARTNER_LINKS: readonly DeliveryPlatformLink[] = [
  {
    id: "zomato",
    label: "Zomato",
    href:
      process.env.NEXT_PUBLIC_ZOMATO_URL?.trim() ||
      "https://www.zomato.com/varanasi",
  },
  {
    id: "swiggy",
    label: "Swiggy",
    href:
      process.env.NEXT_PUBLIC_SWIGGY_URL?.trim() ||
      "https://www.swiggy.com",
  },
] as const;

export const BAKINFY_CONTACT = {
  email: "hello@bakinfy.com",
  emailHref: "mailto:hello@bakinfy.com",
  phoneDisplay: "+91 83180 00757",
  phoneHref: "tel:+918318000757",
  whatsappHref: "https://wa.me/918318000757",
  handle: "@bakinfy",
  socials: [
    { label: "Instagram", handle: "@bakinfy", href: "https://instagram.com/bakinfy" },
    { label: "Facebook", handle: "@bakinfy", href: "https://facebook.com/bakinfy" },
    { label: "YouTube", handle: "@bakinfy", href: "https://youtube.com/@bakinfy" },
    { label: "X", handle: "@bakinfy", href: "https://x.com/bakinfy" },
  ],
} as const;

export function getEcosystemLinks() {
  return {
    corporateHome: "/",
    shop: "/shop",
    search: "/search",
    customCakes: "/custom-cakes",
    wholesale: "/partners",
    locations: "/locations",
    admin: "/admin",
    categoryUrl: (slug: string) => `/categories/${slug}`,
    productUrl: (slug: string) => `/products/${slug}`,
  };
}

export interface ProductRangeOverviewItem {
  slug: string;
  title: string;
  badge: string;
  summary: string;
  imageSrc: string;
  imageAlt: string;
  hrefPath: string;
}

export const LAUNCH_PRODUCT_RANGES: readonly ProductRangeOverviewItem[] = [
  {
    slug: "cakes",
    title: "Whole Cakes",
    badge: "250 g · 500 g · 1 kg",
    summary: "Classic, Signature & Exotic 100% eggless celebration cakes from ₹249.",
    imageSrc: "/images/cat-cakes.jpg",
    imageAlt: "100% eggless celebration cakes freshly handcrafted by Bakinfy",
    hrefPath: "/categories/cakes",
  },
  {
    slug: "pastries",
    title: "Fresh Pastries",
    badge: "From ₹39 / pc",
    summary: "18 Classic, Signature & Exotic single-serve pastry flavours starting at ₹39.",
    imageSrc: "/images/cat-pastries.jpg",
    imageAlt: "Fresh 100% eggless pastries crafted daily by Bakinfy",
    hrefPath: "/categories/pastries",
  },
  {
    slug: "cheesecakes",
    title: "Whole Cheesecakes",
    badge: "250 g · 500 g · 1 kg",
    summary: "New York, Lotus Biscoff, Blueberry, Belgian Chocolate, Pistachio & Mango cheesecakes.",
    imageSrc: "/images/cat-tiramisu.jpg",
    imageAlt: "Velvety 100% eggless whole cheesecake by Bakinfy",
    hrefPath: "/categories/cheesecakes",
  },
  {
    slug: "cheesecake-slices",
    title: "Cheesecake Slices",
    badge: "₹79 Per Piece",
    summary: "All 8 gourmet cheesecake flavours available as individual slices at ₹79.",
    imageSrc: "/images/cat-brownies.jpg",
    imageAlt: "Handcrafted Bakinfy cheesecake slices at ₹79 per piece",
    hrefPath: "/categories/cheesecake-slices",
  },
  {
    slug: "custom-celebration",
    title: "Custom Cakes",
    badge: "By Quote",
    summary: "Multi-tier wedding, milestone, and bespoke occasion cakes tailored to your brief.",
    imageSrc: "/images/cat-custom-cakes.jpg",
    imageAlt: "Two-tier minimalist ivory celebration cake accented with champagne gold and white florals",
    hrefPath: "/custom-cakes",
  },
];

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  relatedHref?: string;
  relatedLabel?: string;
}

export interface FaqTopicGroup {
  id: string;
  title: string;
  summary: string;
  items: readonly FaqEntry[];
}

export const VERIFIED_FAQ_TOPICS: readonly FaqTopicGroup[] = [
  {
    id: "eggless-and-craft",
    title: "Eggless Craft & Kitchen",
    summary: "How BAKINFY formulates and bakes in Varanasi.",
    items: [
      {
        id: "who-is-bakinfy",
        question: "What is BAKINFY and where does BAKINFY operate in India?",
        answer:
          "BAKINFY (www.bakinfy.com) is an independent 100% eggless Indian artisan bakery brand headquartered in Varanasi, Uttar Pradesh and expanding across India for retail cakes, cheesecakes, pastries, and B2B café/franchise supply.",
      },
      {
        id: "are-all-products-eggless",
        question: "Are all BAKINFY cakes, cheesecakes, and pastries 100% eggless?",
        answer:
          "Yes. Every recipe at BAKINFY — across Whole Cakes, Fresh Pastries, Whole Cheesecakes, Cheesecake Slices, and Custom Celebration Cakes — is crafted 100% eggless in a dedicated eggless kitchen.",
      },
      {
        id: "central-kitchen-production",
        question: "Where are BAKINFY products baked?",
        answer:
          "All BAKINFY orders currently originate from our Varanasi Central Kitchen so every retail celebration cake, single-serve pastry box, and wholesale dispatch maintains one fresh daily standard as we expand to more Indian cities.",
        relatedHref: "/our-kitchen",
        relatedLabel: "Explore Our Kitchen",
      },
      {
        id: "ingredients-and-allergens",
        question: "Where can I check weight options, ingredient details, and allergen notes?",
        answer:
          "Each cake page on www.bakinfy.com/shop lists available pack weights (such as 250 g, 500 g, and 1 kg), servings, flavour notes, and storage guidance before checkout.",
      },
    ],
  },
  {
    id: "ordering-and-custom-cakes",
    title: "Ordering & Custom Cakes",
    summary: "How online storefront orders, sizes, and custom cake quotes work.",
    items: [
      {
        id: "guest-checkout",
        question: "Can I order without creating an account?",
        answer:
          "Yes. You can check out as a guest on www.bakinfy.com/checkout with private order tracking on www.bakinfy.com/track-order, or sign in via Google or email OTP to view all your orders and quotes.",
      },
      {
        id: "custom-cake-quotations",
        question: "How do I order a custom celebration or wedding cake, and what is the lead time?",
        answer:
          "Submit your event date, weight or tier requirement, and flavour brief at www.bakinfy.com/custom-cakes. Lead time and custom INR pricing are confirmed in your written quotation before acceptance, based on cake complexity and kitchen schedule.",
      },
      {
        id: "cancellation-and-refunds",
        question: "What is BAKINFY's cancellation and refund policy?",
        answer:
          "Exact notice windows reflect fresh kitchen preparation schedules, and approved Razorpay refunds settle back to the original payment method after verification.",
        relatedHref: "/policies/cancellation-refund",
        relatedLabel: "Read Cancellation & Refund Policy",
      },
      {
        id: "delivery-dates-and-fees",
        question: "How do I check delivery pincodes, time slots, and outlet locations?",
        answer:
          "Use Check Delivery Pincode in the header or visit www.bakinfy.com/locations to search active delivery pincodes, scheduled delivery windows, and published outlets.",
        relatedHref: "/locations",
        relatedLabel: "Check Delivery Pincodes & Locations",
      },
    ],
  },
  {
    id: "wholesale-and-b2b",
    title: "Wholesale & Franchise Across India",
    summary: "Supplying cafés, hotels, retailers, and franchise outlets.",
    items: [
      {
        id: "who-can-apply-b2b",
        question: "Which businesses can partner with BAKINFY for franchise or wholesale supply?",
        answer:
          "Franchise partners, cafés, restaurants, hotels, retail chiller stockists, and corporate buyers in Varanasi and upcoming Indian cities can apply online at www.bakinfy.com/partners.",
      },
      {
        id: "how-wholesale-pricing-works",
        question: "How does wholesale pricing work for approved partners?",
        answer:
          "Once your business account is verified, you gain access to wholesale pricing, volume quantity tiers, and dedicated custom quotations tailored to your recurring order volume.",
      },
    ],
  },
];

export interface PolicySection {
  id: string;
  heading: string;
  body: string;
}

export interface PolicyDocument {
  slug:
    | "shipping-delivery"
    | "cancellation-refund"
    | "privacy"
    | "terms";
  title: string;
  subtitle: string;
  pendingNote: string;
  isFinalized: boolean;
  lastUpdatedLabel: string;
  lastUpdatedIso: string;
  sections: readonly PolicySection[];
}

export const CORPORATE_POLICIES: Record<PolicyDocument["slug"], PolicyDocument> = {
  "shipping-delivery": {
    slug: "shipping-delivery",
    title: "Shipping & Delivery Policy",
    subtitle: "Launch delivery coverage, scheduled time slots, and charges for Varanasi.",
    pendingNote: "Varanasi delivery zones, cutoff times, and charges are being finalised prior to launch.",
    isFinalized: false,
    lastUpdatedLabel: "25 November 2026 (Draft)",
    lastUpdatedIso: "2026-11-25",
    sections: [
      {
        id: "service-area",
        heading: "1. Serviceable areas and outlets",
        body: "BAKINFY launches in Varanasi, India from one central kitchen. Approved delivery PIN codes, service zones, and pickup availability are currently being finalised and will be published here before orders open.",
      },
      {
        id: "date-and-time-slots",
        heading: "2. Scheduled delivery dates and time slots",
        body: "At checkout on www.bakinfy.com/shop, you will only be shown verified delivery dates and time windows configured for your area.",
      },
      {
        id: "delivery-fees",
        heading: "3. Delivery charges",
        body: "Delivery charges in INR will be confirmed prior to launch and displayed transparently in your checkout summary before payment.",
      },
    ],
  },
  "cancellation-refund": {
    slug: "cancellation-refund",
    title: "Cancellation & Refund Policy",
    subtitle: "Order cancellation windows, fresh-bake guidelines, and refund timelines.",
    pendingNote: "Exact cancellation windows and bespoke cake deposit terms are being finalised prior to launch.",
    isFinalized: false,
    lastUpdatedLabel: "25 November 2026 (Draft)",
    lastUpdatedIso: "2026-11-25",
    sections: [
      {
        id: "cancellation-windows",
        heading: "1. Cancellation eligibility",
        body: "Exact notice windows for cancelling standard bakery orders, wholesale trays, and confirmed custom cakes are under final founder review and will reflect fresh kitchen preparation schedules.",
      },
      {
        id: "custom-cake-deposits",
        heading: "2. Custom-cake quotations and deposits",
        body: "Custom celebration cakes are prepared strictly against an accepted written quotation. Specific deposit and rescheduling terms will be published upon policy sign-off.",
      },
      {
        id: "refund-processing",
        heading: "3. Refund settlement",
        body: "Approved refunds are returned to the original Razorpay payment method after verification.",
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Notice",
    subtitle: "How BAKINFY collects, protects, and retains your contact and order details.",
    pendingNote: "Formal retention schedules and data-protection contact details are undergoing final legal review.",
    isFinalized: false,
    lastUpdatedLabel: "25 November 2026 (Draft)",
    lastUpdatedIso: "2026-11-25",
    sections: [
      {
        id: "scope-and-anonymity",
        heading: "1. Anonymous browsing vs order accounts",
        body: "Browsing www.bakinfy.com and www.bakinfy.com/locations requires no login. Order accounts, guest tracking verification, and wholesale applications are handled through www.bakinfy.com/shop and www.bakinfy.com/partners.",
      },
      {
        id: "data-minimisation",
        heading: "2. Minimised collection and payment security",
        body: "Enquiry forms collect only the details needed to respond to your message. Card, netbanking, and UPI credentials are processed directly by Razorpay and never stored by BAKINFY.",
      },
      {
        id: "retention-periods",
        heading: "3. Retention and deletion windows",
        body: "Statutory retention schedules and deletion request procedures will be published here once legal sign-off is complete.",
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms of Use & Sale",
    subtitle: "Governing terms across www.bakinfy.com, including Shop, Partners, and Locations.",
    pendingNote: "Entity registration, FSSAI / GST disclosures, and final sale terms are awaiting sign-off.",
    isFinalized: false,
    lastUpdatedLabel: "25 November 2026 (Draft)",
    lastUpdatedIso: "2026-11-25",
    sections: [
      {
        id: "authoritative-pricing",
        heading: "1. INR pricing and product availability",
        body: "Live INR pricing, variants, and availability are confirmed on www.bakinfy.com/shop. Editorial brand previews are informational.",
      },
      {
        id: "order-and-payment-states",
        heading: "2. Order confirmation",
        body: "Orders are confirmed only once payment verification succeeds. Custom-cake quote acceptance locks in agreed terms prior to payment.",
      },
      {
        id: "governing-entity",
        heading: "3. Business registration and tax disclosures",
        body: "Registered business details, FSSAI / GST numbers, and applicable jurisdiction terms will be published here prior to commercial launch.",
      },
    ],
  },
};

export const CORPORATE_POLICY_LIST = Object.values(CORPORATE_POLICIES);
