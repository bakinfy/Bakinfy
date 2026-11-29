import Link from "next/link";
import { CORPORATE_POLICY_LIST, type PolicyDocument } from "../lib/corporate-data";
import { Breadcrumbs } from "./breadcrumbs";
import { AlertCircleIcon } from "./icons";
import { PolicyTocDisclosure } from "./policy-toc-disclosure";

export function PolicyArticleView({ policy }: { policy: PolicyDocument }) {
  const relatedPolicies = CORPORATE_POLICY_LIST.filter(
    (item) => item.slug !== policy.slug,
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Policies" },
          { label: policy.title },
        ]}
      />

      <header className="mt-6 max-w-3xl border-b border-border pb-8">
        <h1 className="text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:text-5xl">
          {policy.title}
        </h1>
        <p className="mt-4 text-lg leading-7 text-cocoa">{policy.subtitle}</p>
        <p className="mt-4 font-mono text-xs text-cocoa">
          Last reviewed: <time dateTime={policy.lastUpdatedIso}>{policy.lastUpdatedLabel}</time>
        </p>

        {!policy.isFinalized ? (
          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-xl border border-gold bg-surface p-4 text-sm leading-6 text-navy"
          >
            <AlertCircleIcon className="mt-0.5 size-5 shrink-0 text-navy" />
            <div className="min-w-0">
              <p className="font-semibold">
                This policy is being finalised.
              </p>
              <p className="mt-1 text-cocoa">
                {policy.pendingNote} Reach out via our{" "}
                <Link href="/contact" className="font-semibold text-navy underline">
                  Contact page
                </Link>{" "}
                with questions.
              </p>
            </div>
          </div>
        ) : null}
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <PolicyTocDisclosure sections={policy.sections} />
          <nav
            aria-label="Policy table of contents"
            className="hidden rounded-xl border border-border bg-surface p-6 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-cocoa uppercase">
              On this page
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {policy.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-9 items-center text-navy hover:underline"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="min-w-0 max-w-2xl lg:col-span-8">
          <div className="flex flex-col gap-8">
            {policy.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`sec-${section.id}`}
                className="scroll-mt-24 border-b border-border pb-8 last:border-b-0"
              >
                <h2
                  id={`sec-${section.id}`}
                  className="font-display text-2xl font-medium tracking-[-0.02em] text-navy sm:text-3xl"
                >
                  {section.heading}
                </h2>
                <p className="mt-3 text-base leading-7 text-cocoa">{section.body}</p>
              </section>
            ))}
          </div>

          <section
            aria-labelledby="related-policies-heading"
            className="mt-10 rounded-xl border border-border bg-surface p-6"
          >
            <h2
              id="related-policies-heading"
              className="font-display text-xl font-medium text-navy"
            >
              Related policies &amp; support
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {relatedPolicies.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/policies/${item.slug}`}
                    className="inline-flex min-h-10 items-center text-sm font-medium text-navy underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-cocoa">
              Need clarification?{" "}
              <Link href="/contact" className="font-semibold text-navy underline">
                Send an enquiry
              </Link>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
