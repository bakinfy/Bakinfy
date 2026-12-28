import { CANONICAL_APP_ORIGINS, formatInrFromPaise } from "@bakinfy/utilities";
import Link from "next/link";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import { buildFaqListJsonLd, buildHowToJsonLd } from "../lib/seo-schema";
import { ArrowRightIcon } from "./icons";
import { JsonLd } from "./json-ld";

export interface HomeAeoStats {
  totalProducts: number;
  categoryCount: number;
  wholeCakesCount: number;
  pastriesCount: number;
  wholeCheesecakesCount: number;
  cheesecakeSlicesCount: number;
  minCakeLabel: string;
  minPastryLabel: string;
  minCheesecakeLabel: string;
  minSliceLabel: string;
}

export function buildHomeFaqs(stats: HomeAeoStats): readonly {
  id: string;
  question: string;
  answer: string;
}[] {
  return [
    {
      id: "eggless-kitchen",
      question: "Are all Bakinfy cakes, cheesecakes, and pastries 100% eggless?",
      answer: `Yes, every recipe at Bakinfy is 100% eggless across our entire kitchen in Varanasi. Our live menu covers ${stats.wholeCakesCount} whole cakes, ${stats.pastriesCount} fresh pastries, ${stats.wholeCheesecakesCount} whole cheesecakes, and ${stats.cheesecakeSlicesCount} cheesecake slices. We prepare every sponge, cream layer, and cheesecake base without eggs.`,
    },
    {
      id: "prices-and-sizes",
      question: "What sizes and starting prices does Bakinfy offer?",
      answer: `Bakinfy sells whole cakes and whole cheesecakes in 250 g, 500 g, and 1 kg weights. Whole cakes start from ${stats.minCakeLabel}, and whole cheesecakes start from ${stats.minCheesecakeLabel}. Fresh single-serve pastries start from ${stats.minPastryLabel}, while all ${stats.cheesecakeSlicesCount} cheesecake slice flavours cost ${stats.minSliceLabel} each.`,
    },
    {
      id: "delivery-slots",
      question: "What are Bakinfy delivery hours and pickup charges?",
      answer:
        "Bakinfy delivers daily between 10 AM and 10 PM in scheduled slots. You can choose Morning from 10 AM to 2 PM, Afternoon from 2 PM to 6 PM, or Evening from 6 PM to 10 PM at ₹0 extra slot fee. Store pickup from published outlets costs ₹0.",
    },
    {
      id: "guest-checkout",
      question: "Can I place a Bakinfy order without creating an account?",
      answer:
        "Yes, guest checkout is available on www.bakinfy.com/checkout with no required sign-up. Enter your mobile number, name, and pincode to see valid delivery areas and slots. You can track your order anytime on www.bakinfy.com/track-order using your order reference and matching phone number or email address.",
    },
    {
      id: "payment-methods",
      question: "Which payment options does Bakinfy accept online?",
      answer:
        "Bakinfy accepts UPI, debit cards, credit cards, and net banking through Razorpay, alongside Cash on Delivery. All online payments are verified server-side before order confirmation. After ordering, you can download a clean invoice link from your confirmation page or through your optional customer account.",
    },
    {
      id: "custom-cake-quotes",
      question: "How do I order a custom celebration or wedding cake?",
      answer:
        "Submit your event date, weight or tier preference, flavour notes, and design brief at www.bakinfy.com/custom-cakes. Custom cakes are priced by written quotation rather than direct cart checkout. Our Varanasi kitchen reviews each brief and shares your final quote before you confirm or pay.",
    },
    {
      id: "partner-program",
      question: "Can cafés, restaurants, or shops partner with Bakinfy?",
      answer:
        "Yes, franchise outlets, cafés, restaurants, and retail stockists can apply online at www.bakinfy.com/partners. Once approved by our team, partners receive private login access to wholesale ordering and daily dispatch tracking. Wholesale rates follow clear non-stacking rules across negotiated overrides, quantity tiers, and base pricing.",
    },
  ];
}

export const HOME_HOW_TO_STEPS = [
  {
    name: "Pick your eggless treats",
    text: "Browse cakes, cheesecakes, slices, and fresh pastries on Bakinfy. Choose your preferred weight, flavour, and optional cake message, then add items to your bag.",
    url: `${CANONICAL_APP_ORIGINS.corporate}/shop`,
  },
  {
    name: "Check your pincode and delivery slot",
    text: "Open checkout and enter your 6-digit pincode or select store pickup. Pick today or a future date with a 10 AM to 10 PM slot.",
    url: `${CANONICAL_APP_ORIGINS.corporate}/checkout`,
  },
  {
    name: "Pay securely or choose Cash on Delivery",
    text: "Complete payment via UPI, card, or net banking through Razorpay, or select Cash on Delivery. Guest checkout works quickly without forcing account registration.",
    url: `${CANONICAL_APP_ORIGINS.corporate}/checkout`,
  },
  {
    name: "Track your order and enjoy fresh",
    text: "Save your order reference to check live status on the tracking page or download your invoice. Message our Varanasi kitchen on WhatsApp for quick help.",
    url: `${CANONICAL_APP_ORIGINS.corporate}/track-order`,
  },
] as const;

export function HomeEditorialGuide({ stats }: { stats: HomeAeoStats }) {
  return (
    <section
      aria-labelledby="home-guide-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="max-w-3xl">
        <h2
          id="home-guide-heading"
          className="text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
        >
          Why choose Bakinfy in Varanasi?
        </h2>
        <p className="mt-3 text-sm leading-7 text-cocoa sm:text-base">
          Bakinfy is an independent 100% eggless bakery serving Varanasi, Uttar Pradesh. We bake fresh cakes, cheesecakes, and pastries every day in small batches. Our live menu catalogue shows {stats.totalProducts} eggless items across {stats.categoryCount} main categories. Every product page displays clear INR pricing, pack weights, and simple storage notes before you add anything to your bag.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 border-t border-border pt-8 lg:grid-cols-3 lg:gap-10">
        <div>
          <h3 className="font-display text-2xl font-medium text-navy">
            What makes our kitchen 100% eggless?
          </h3>
          <p className="mt-3 text-sm leading-7 text-cocoa">
            Every recipe at Bakinfy leaves out eggs completely. Our bakers work inside a dedicated eggless kitchen in Varanasi. Our published menu records show {stats.wholeCakesCount} whole cakes and {stats.wholeCheesecakesCount} whole cheesecakes in three practical weights. Shoppers can pick 250 g, 500 g, or 1 kg depending on the table size.
          </p>
          <p className="mt-3 text-sm leading-7 text-cocoa">
            Smaller cravings get the same attention as full celebrations. Our live catalogue includes {stats.pastriesCount} single-serve fresh pastries starting from {stats.minPastryLabel}. It also offers {stats.cheesecakeSlicesCount} chilled cheesecake slice flavours priced at {stats.minSliceLabel} each. Clear weights help families plan servings without guesswork.
          </p>
        </div>

        <div>
          <h3 className="font-display text-2xl font-medium text-navy">
            Who is Bakinfy built for?
          </h3>
          <p className="mt-3 text-sm leading-7 text-cocoa">
            Bakinfy serves households, students, gifters, and event planners across Varanasi. Families order whole cakes starting from {stats.minCakeLabel} for birthdays, anniversaries, and weekend dinners. Gift senders can add a recipient name, mobile number, and short message directly at checkout. Custom tier cakes use written quotes through our{" "}
            <Link href="/custom-cakes" className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel">
              custom cakes page
            </Link>.
          </p>
          <p className="mt-3 text-sm leading-7 text-cocoa">
            We also support local businesses looking for dependable eggless supply. Our wholesale programme rules show three non-stacking price sources for approved partner accounts. Cafés, restaurants, and franchise applicants apply online through the{" "}
            <Link href="/partners" className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel">
              Bakinfy partners page
            </Link>. Approved accounts unlock private ordering and dispatch tracking.
          </p>
        </div>

        <div>
          <h3 className="font-display text-2xl font-medium text-navy">
            How does fresh delivery and payment work?
          </h3>
          <p className="mt-3 text-sm leading-7 text-cocoa">
            Our verified delivery schedule confirms three daily windows between 10 AM and 10 PM. Customers select Morning, Afternoon, or Evening slots at ₹0 extra slot charge. Store pickup from published Bakinfy outlets is also priced at ₹0. You can check active pincodes anytime on our{" "}
            <Link href="/locations" className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel">
              locations page
            </Link>.
          </p>
          <p className="mt-3 text-sm leading-7 text-cocoa">
            According to{" "}
            <a
              href="https://razorpay.com/docs/payments/security/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel"
            >
              Razorpay payment security documentation
            </a>
            , sensitive card and UPI details remain encrypted with the payment gateway. Bakinfy verifies every online payment server-side before confirming an order. Cash on Delivery is also available for eligible local orders.
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-6 md:grid-cols-2 lg:gap-10">
        <p className="text-sm leading-7 text-cocoa">
          According to our ordering policy, every confirmed order creates a private reference and downloadable invoice. Guest buyers never need to create a password to shop. Returning customers can sign in to view past orders and quotes together. Customers who prefer apps can also browse Bakinfy through{" "}
          <a
            href="https://www.zomato.com/varanasi"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel"
          >
            Zomato
          </a>{" "}
          and{" "}
          <a
            href="https://www.swiggy.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel"
          >
            Swiggy
          </a>.
        </p>
        <p className="text-sm leading-7 text-cocoa">
          Our direct kitchen desk answers flavour, message, and bulk tray questions every day. You can reach Bakinfy on WhatsApp or phone at{" "}
          <a
            href={BAKINFY_CONTACT.phoneHref}
            className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel"
          >
            {BAKINFY_CONTACT.phoneDisplay}
          </a>
          . You can also email{" "}
          <a
            href={BAKINFY_CONTACT.emailHref}
            className="font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-caramel"
          >
            {BAKINFY_CONTACT.email}
          </a>{" "}
          for event planning or wholesale enquiries. Clear direct support keeps every order smooth from browsing to slice time.
        </p>
      </div>
    </section>
  );
}

export function HomeHowToSection() {
  return (
    <section
      aria-labelledby="home-howto-heading"
      className="border-t border-border bg-background py-10 sm:py-14"
    >
      <JsonLd
        data={buildHowToJsonLd({
          name: "How do I get started with Bakinfy?",
          description:
            "Order 100% eggless cakes, cheesecakes, and fresh pastries from Bakinfy in four simple steps.",
          steps: HOME_HOW_TO_STEPS,
        })}
      />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <h2
              id="home-howto-heading"
              className="text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
            >
              How do I get started with Bakinfy?
            </h2>
            <p className="mt-2 text-sm leading-6 text-cocoa sm:text-base">
              Place your first 100% eggless bakery order in four quick steps. No account is required.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-navy hover:text-caramel hover:underline"
          >
            <span>Start browsing menu</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <ol className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_HOW_TO_STEPS.map((step, idx) => (
            <li
              key={step.name}
              className="flex flex-col border-t-2 border-gold/60 pt-4"
            >
              <span className="font-mono text-xs font-semibold text-caramel tabular-nums">
                Step 0{idx + 1}
              </span>
              <p className="mt-1.5 font-display text-2xl font-medium text-navy">
                {step.name}
              </p>
              <p className="mt-2 text-sm leading-6 text-cocoa">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function HomeFaqSection({ stats }: { stats: HomeAeoStats }) {
  const faqs = buildHomeFaqs(stats);

  return (
    <section
      aria-labelledby="home-faq-heading"
      className="border-t border-border bg-surface/60 py-10 sm:py-14"
    >
      <JsonLd data={buildFaqListJsonLd(faqs)} />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-4">
          <h2
            id="home-faq-heading"
            className="text-balance font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
          >
            What do customers ask most often?
          </h2>
          <p className="mt-2 text-sm leading-6 text-cocoa">
            Quick answers about our 100% eggless kitchen, delivery slots, payments, custom quotes, and wholesale partners.
          </p>
          <Link
            href="/faq"
            className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-navy hover:text-caramel hover:underline"
          >
            <span>View all FAQs</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-border border-y border-border lg:col-span-8">
          {faqs.map((faq) => (
            <details key={faq.id} className="group py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-navy sm:text-base">
                <span>{faq.question}</span>
                <span className="shrink-0 text-lg leading-none text-cocoa transition-transform motion-reduce:transition-none group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 pr-6 text-sm leading-6 text-cocoa">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function formatHomeAeoStats(input: {
  totalProducts: number;
  categoryCount: number;
  wholeCakesCount: number;
  pastriesCount: number;
  wholeCheesecakesCount: number;
  cheesecakeSlicesCount: number;
  minCakePaise: number | null;
  minPastryPaise: number | null;
  minCheesecakePaise: number | null;
  minSlicePaise: number | null;
}): HomeAeoStats {
  return {
    totalProducts: input.totalProducts,
    categoryCount: input.categoryCount,
    wholeCakesCount: input.wholeCakesCount,
    pastriesCount: input.pastriesCount,
    wholeCheesecakesCount: input.wholeCheesecakesCount,
    cheesecakeSlicesCount: input.cheesecakeSlicesCount,
    minCakeLabel: input.minCakePaise ? formatInrFromPaise(input.minCakePaise) : "₹199",
    minPastryLabel: input.minPastryPaise ? formatInrFromPaise(input.minPastryPaise) : "₹39",
    minCheesecakeLabel: input.minCheesecakePaise
      ? formatInrFromPaise(input.minCheesecakePaise)
      : "₹249",
    minSliceLabel: input.minSlicePaise ? formatInrFromPaise(input.minSlicePaise) : "₹79",
  };
}
