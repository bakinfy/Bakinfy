import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { ArrowRightIcon, ArrowUpRightIcon } from "../../components/icons";
import { getEcosystemLinks } from "../../lib/corporate-data";

export const metadata: Metadata = {
  title: "About BAKINFY — India's 100% Eggless Bakery Brand",
  description:
    "Discover BAKINFY, a 100% eggless artisan bakery brand crafted fresh in our Varanasi central kitchen and expanding across India with celebration cakes, cheesecakes, and daily pastries.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  const links = getEcosystemLinks();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

      <header className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-6">
          <h1 className="text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl lg:text-6xl">
            Built as India&apos;s dedicated 100% eggless bakery brand.
          </h1>
          <p className="mt-5 text-lg leading-8 text-cocoa">
            BAKINFY is a 100% eggless artisan bakery launching in Varanasi, Uttar Pradesh
            with a clear vision to expand across India. Every retail pastry, cheesecake,
            celebration cake, and café supply batch originates from one kitchen craft
            discipline so quality never splinters as we grow.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
            <Image
              src="/images/cat-cakes.jpg"
              alt="100% eggless vanilla bean and berry pistachio layer cake on a ceramic stand"
              fill
              priority
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-12 border-t border-border pt-12 lg:grid-cols-12">
        <div className="min-w-0 max-w-2xl lg:col-span-7">
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-navy">
            Why eggless first
          </h2>
          <p className="mt-4 text-base leading-7 text-cocoa">
            Too often, eggless pastries are treated as a secondary shelf or an apologetic
            adaptation. BAKINFY engineers every sponge, brownie, and chilled dessert as
            100% eggless from the initial recipe test.
          </p>

          <blockquote className="my-8 border-l-2 border-gold pl-6 font-display text-2xl italic leading-9 text-navy">
            “Eggless is our baseline craft commitment — never a fallback and never paired
            with unverified health claims.”
          </blockquote>

          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-navy">
            Clarity across ordering &amp; discovery
          </h2>
          <p className="mt-4 text-base leading-7 text-cocoa">
            You can browse live assortments and place orders on{" "}
            <Link href={links.shop} className="font-semibold text-navy underline">
              www.bakinfy.com/shop
            </Link>{" "}
            and discover verified outlets and delivery pincodes on{" "}
            <Link href={links.locations} className="font-semibold text-navy underline">
              www.bakinfy.com/locations
            </Link>
            . Where delivery zones, hours, or legal terms are still under launch review, we
            mark them transparently rather than inventing placeholder promises.
          </p>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
            <h2 className="font-display text-2xl font-medium text-navy">
              What we commit to
            </h2>
            <ul className="mt-6 divide-y divide-border text-sm leading-6 text-cocoa">
              <li className="pb-4">
                <strong className="block font-semibold text-navy">
                  Verified ingredient &amp; allergen notes
                </strong>
                Tested ingredient and allergen details appear individually on each product
                listing in Shop.
              </li>
              <li className="py-4">
                <strong className="block font-semibold text-navy">
                  Dedicated retail and wholesale service
                </strong>
                Celebration buyers enjoy seamless guest checkout; cafés and hospitality
                partners receive verified wholesale terms.
              </li>
              <li className="pt-4">
                <strong className="block font-semibold text-navy">
                  Quote-confirmed custom cakes
                </strong>
                Bespoke cake enquiries pass through sizing, flavour, and INR quote review
                before confirmation.
              </li>
            </ul>

            <div className="mt-8 flex flex-col gap-3">
              <Link
                href="/our-kitchen"
                className="bakinfy-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                <span>Explore Our Kitchen</span>
                <ArrowRightIcon className="size-4" />
              </Link>
              <a
                href={links.shop}
                className="bakinfy-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-navy bg-surface px-5 py-2.5 text-sm font-semibold text-navy"
              >
                <span>Browse Shop</span>
                <ArrowUpRightIcon className="size-4 text-cocoa" />
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
