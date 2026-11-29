import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "../../components/breadcrumbs";
import { ContactForm } from "../../components/contact-form";
import { DeliveryPlatformBadges } from "../../components/delivery-platform-badges";
import { ArrowUpRightIcon } from "../../components/icons";
import { BAKINFY_CONTACT, CORPORATE_POLICY_LIST, getEcosystemLinks } from "../../lib/corporate-data";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach the BAKINFY team in Varanasi for general bakery enquiries, order questions, custom cakes, or wholesale partnerships.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  const links = getEcosystemLinks();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <header className="mt-6 max-w-3xl">
        <h1 className="text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl lg:text-6xl">
          Contact BAKINFY
        </h1>
        <p className="mt-4 text-lg leading-7 text-cocoa">
          Questions about launch dates, bespoke cakes, wholesale onboarding, or an existing
          order reference? Send your enquiry directly below.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Form leads first on mobile (Assessment A cognitive load / mobile UX fix) */}
        <div className="order-1 lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="order-2 flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-xl border border-border bg-surface p-6 shadow-soft">
            <h2 className="font-display text-2xl font-medium text-navy">
              Direct Channels
            </h2>
            <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-medium text-cocoa">Email</dt>
                <dd>
                  <a
                    href={BAKINFY_CONTACT.emailHref}
                    className="font-semibold text-navy underline hover:text-caramel"
                  >
                    {BAKINFY_CONTACT.email}
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-medium text-cocoa">Phone</dt>
                <dd>
                  <a
                    href={BAKINFY_CONTACT.phoneHref}
                    className="font-semibold text-navy underline hover:text-caramel"
                  >
                    {BAKINFY_CONTACT.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-medium text-cocoa">WhatsApp</dt>
                <dd>
                  <a
                    href={BAKINFY_CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-navy underline hover:text-caramel"
                  >
                    Chat on WhatsApp ({BAKINFY_CONTACT.phoneDisplay})
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-2 py-3">
                <dt className="font-medium text-cocoa">Order Online</dt>
                <dd>
                  <DeliveryPlatformBadges variant="light" prefix="" />
                </dd>
              </div>
              <div className="flex flex-col gap-2 py-3">
                <dt className="font-medium text-cocoa">Social ({BAKINFY_CONTACT.handle})</dt>
                <dd className="flex flex-wrap gap-2">
                  {BAKINFY_CONTACT.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center rounded-full border border-border bg-background px-3 text-xs font-semibold text-navy hover:border-gold"
                    >
                      {s.label} · {s.handle}
                    </a>
                  ))}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
                Helpful Shortcuts
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                <li>
                  <Link
                    href={links.customCakes}
                    className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-navy underline"
                  >
                    <span>Custom-cake enquiry portal</span>
                    <ArrowUpRightIcon className="size-3.5 text-cocoa" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/track-order"
                    className="inline-flex min-h-10 items-center font-semibold text-navy underline"
                  >
                    Track an existing order
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="inline-flex min-h-10 items-center font-semibold text-navy underline"
                  >
                    Read frequently asked questions
                  </Link>
                </li>
              </ul>
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-xs font-semibold tracking-[0.16em] text-cocoa uppercase">
                Policies
              </h3>
              <ul className="mt-3 flex flex-col gap-1.5 text-sm">
                {CORPORATE_POLICY_LIST.map((policy) => (
                  <li key={policy.slug}>
                    <Link
                      href={`/policies/${policy.slug}`}
                      className="inline-flex min-h-9 items-center text-navy hover:underline"
                    >
                      {policy.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
