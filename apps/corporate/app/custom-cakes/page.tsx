import type { Metadata } from "next";
import Image from "next/image";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { CustomCakeForm } from "../../components/custom-cake-form";

export const metadata: Metadata = {
  title: "Custom & Celebration Cakes",
  description:
    "Request a bespoke wedding, milestone, or celebration cake quotation from BAKINFY Varanasi.",
  alternates: {
    canonical: "/custom-cakes",
  },
};

export default function CustomCakesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: "Custom Cakes" },
        ]}
      />

      <header className="mt-6 max-w-3xl border-b border-border pb-8">
        <span className="inline-block rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
          Quotation-Based Bespoke Craft
        </span>
        <h1 className="mt-4 text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-6xl">
          Bespoke Celebration Cakes
        </h1>
        <p className="mt-4 text-base leading-7 text-cocoa sm:text-lg">
          Multi-tier wedding cakes, milestone centerpieces, and custom flavour briefs
          are crafted to order by quotation rather than instant cart checkout.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <CustomCakeForm />
        </div>

        <aside className="flex flex-col gap-6 lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-surface">
            <Image
              src="/images/cat-custom-cakes.jpg"
              alt="Two-tier minimalist ivory celebration cake accented with champagne gold and white florals"
              fill
              priority
              sizes="(min-width: 1024px) 460px, 94vw"
              className="object-cover"
            />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-medium text-navy">
              How Custom Quotations Work
            </h2>
            <ol className="mt-4 flex flex-col gap-3 text-sm leading-6 text-cocoa">
              <li>
                <span className="font-semibold text-navy">1. Share your brief:</span>{" "}
                Occasion, preferred date, approximate weight/tiers, and flavour profile.
              </li>
              <li>
                <span className="font-semibold text-navy">2. Private quote review:</span>{" "}
                Our Varanasi kitchen confirms feasibility, lead time, and itemised INR
                pricing.
              </li>
              <li>
                <span className="font-semibold text-navy">3. Approval &amp; schedule:</span>{" "}
                Quote acceptance and payment remain separate steps until you confirm.
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
