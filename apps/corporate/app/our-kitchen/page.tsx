import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { ArrowUpRightIcon } from "../../components/icons";
import { getEcosystemLinks } from "../../lib/corporate-data";

export const metadata: Metadata = {
  title: "Our Kitchen",
  description:
    "Inside BAKINFY's central-kitchen production model in Varanasi: 100% eggless discipline and honest verified standards.",
  alternates: {
    canonical: "/our-kitchen",
  },
};

const KITCHEN_STEPS = [
  {
    title: "Eggless recipe standardisation",
    detail:
      "Each product formula is developed strictly without eggs around controlled dry, dairy, fat, and cocoa ratios.",
  },
  {
    title: "Centralised Varanasi batch baking",
    detail:
      "Retail pastry boxes, online orders, and hospitality trays originate from one central kitchen rather than fragmented subcontractors.",
  },
  {
    title: "Explicit ingredient & allergen review",
    detail:
      "Every published listing on Shop carries verified ingredient and dietary notes reviewed prior to release.",
  },
  {
    title: "Channel-matched handover",
    detail:
      "Daily orders follow verified Varanasi delivery slots on shop.bakinfy.com; custom cakes follow confirmed quote lead times.",
  },
] as const;

export default function OurKitchenPage() {
  const links = getEcosystemLinks();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Our Kitchen" }]}
      />

      <header className="mt-6 max-w-3xl">
        <h1 className="text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl lg:text-6xl">
          One central kitchen, one production standard.
        </h1>
        <p className="mt-4 text-lg leading-8 text-cocoa">
          Centralising production in Varanasi protects eggless formulation discipline
          across every B2C pastry box and every B2B hospitality delivery.
        </p>
      </header>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="relative aspect-[16/9] w-full">
          <Image
            src="/images/kitchen-craft.jpg"
            alt="Pastry chef hands smoothly glazing a chocolate cake on warm marble inside the BAKINFY kitchen"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="border-t border-border px-5 py-3 text-xs text-cocoa">
          Launch kitchen craft visual — exact equipment lists, operating hours, and
          statutory licence numbers will publish here upon founder sign-off.
        </div>
      </div>

      <section
        aria-labelledby="kitchen-process-heading"
        className="mt-12 border-t border-border pt-12"
      >
        <h2
          id="kitchen-process-heading"
          className="font-display text-3xl font-medium tracking-[-0.02em] text-navy"
        >
          How production works
        </h2>

        <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {KITCHEN_STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-xl border border-border bg-surface p-6 shadow-soft"
            >
              <span className="font-mono text-xs font-semibold text-cocoa">
                Step 0{index + 1}
              </span>
              <h3 className="mt-2 font-display text-2xl font-medium text-navy">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-cocoa">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 flex flex-col gap-6 rounded-2xl bg-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div className="min-w-0 max-w-xl">
          <h2 className="font-display text-3xl font-medium text-white">
            Evaluating BAKINFY for your café or hospitality menu?
          </h2>
          <p className="mt-2 text-base leading-7 text-ivory">
            Review wholesale onboarding on our Partners portal or write directly to discuss recurring
            pastry requirements.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={links.wholesale}
            className="bakinfy-pressable inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground"
          >
            <span>Wholesale Portal</span>
            <ArrowUpRightIcon className="size-4" />
          </Link>
          <Link
            href="/contact"
            className="bakinfy-pressable inline-flex min-h-12 items-center rounded-md border border-ivory/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Contact Kitchen Team
          </Link>
        </div>
      </section>
    </div>
  );
}
