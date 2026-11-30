import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { FaqAccordion } from "../../components/faq-accordion";
import { JsonLd } from "../../components/json-ld";
import { VERIFIED_FAQ_TOPICS } from "../../lib/corporate-data";
import { buildFaqJsonLd } from "../../lib/seo-schema";

export const metadata: Metadata = {
  title: "Frequently Asked Questions — BAKINFY India",
  description:
    "Verified answers on BAKINFY's 100% eggless kitchen in Varanasi, pan-India expansion, cake weights, custom celebration cake quotes, and franchise / wholesale supply.",
  alternates: {
    canonical: "/faq",
  },
};

export default function FaqPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <JsonLd data={buildFaqJsonLd(VERIFIED_FAQ_TOPICS)} />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />

      <header className="mt-6 max-w-3xl border-b border-border pb-8">
        <h1 className="text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-6xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-4 text-lg leading-7 text-cocoa">
          Answers published here cover confirmed BAKINFY bakery standards and ordering
          workflows. Delivery fees, cutoff hours, and SKU details will appear once finalised.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="FAQ topics"
            className="flex flex-wrap gap-2 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:flex-col lg:gap-1 lg:overflow-y-auto"
          >
            {VERIFIED_FAQ_TOPICS.map((topic) => (
              <a
                key={topic.id}
                href={`#${topic.id}`}
                className="inline-flex min-h-11 items-center rounded-md border border-border bg-surface px-3.5 py-2 text-sm font-medium text-navy hover:bg-background lg:border-transparent lg:bg-transparent lg:hover:bg-surface"
              >
                {topic.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-9">
          <FaqAccordion topics={VERIFIED_FAQ_TOPICS} />

          <section
            aria-labelledby="faq-help-heading"
            className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <h2
              id="faq-help-heading"
              className="font-display text-2xl font-medium text-navy"
            >
              Still need clarity?
            </h2>
            <p className="mt-2 max-w-xl text-base leading-6 text-cocoa">
              Send a message via our contact form and our team will respond once review is
              underway.
            </p>
            <div className="mt-6">
              <Link
                href="/contact"
                className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Go to Contact page
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
