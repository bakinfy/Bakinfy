import Link from "next/link";
import type { CatalogueProduct } from "../lib/catalogue-data";
import { HomeRailTrack, ViewAllPillLink } from "./home-rail-controls";
import { ArrowRightIcon } from "./icons";
import { ProductCard } from "./product-card";

export function HomeProductRail({
  id,
  heading,
  headingAs = "h2",
  subtitle,
  ctaLabel,
  ctaHref,
  products,
  secondaryCtaLabel,
  secondaryCtaHref,
  variant = "light",
}: {
  id: string;
  eyebrow?: string;
  heading: string;
  headingAs?: "h2" | "h3";
  subtitle?: string;
  ctaLabel: string;
  ctaHref: string;
  products: readonly CatalogueProduct[];
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  variant?: "light" | "dark";
}) {
  if (products.length === 0) return null;

  const isDark = variant === "dark";
  const HeadingTag = headingAs;

  return (
    <section
      aria-labelledby={id}
      className={
        isDark
          ? "border-y border-gold/20 bg-navy py-10 text-ivory sm:py-14"
          : "py-8 sm:py-12"
      }
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <HeadingTag
              id={id}
              className={`font-display text-2xl font-medium tracking-[-0.02em] sm:text-4xl ${
                isDark ? "text-white" : "text-navy"
              }`}
            >
              {heading}
            </HeadingTag>
            {subtitle ? (
              <p
                className={`mt-1 text-sm sm:text-base ${
                  isDark ? "text-ivory/80" : "text-cocoa"
                }`}
              >
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {secondaryCtaLabel && secondaryCtaHref ? (
              <Link
                href={secondaryCtaHref}
                className={`inline-flex min-h-9 items-center text-sm font-medium hover:underline ${
                  isDark
                    ? "text-ivory/85 hover:text-gold"
                    : "text-cocoa hover:text-navy"
                }`}
              >
                {secondaryCtaLabel}
              </Link>
            ) : null}
            <ViewAllPillLink
              href={ctaHref}
              label={ctaLabel}
              variant={variant}
            />
          </div>
        </div>

        <HomeRailTrack label={heading} variant={variant}>
          {products.map((product) => (
            <li
              key={product.slug}
              className="w-[41.5vw] max-w-[260px] shrink-0 snap-start sm:w-[230px] lg:w-[270px]"
            >
              <ProductCard product={product} />
            </li>
          ))}

          {/* End-of-rail View All card */}
          <li className="flex w-[41.5vw] max-w-[260px] shrink-0 snap-start sm:w-[230px] lg:w-[270px]">
            <Link
              href={ctaHref}
              className={`bakinfy-pressable group flex h-full w-full flex-col items-center justify-center rounded-xl border px-4 py-8 text-center transition-colors sm:rounded-2xl sm:px-6 ${
                isDark
                  ? "border-gold/35 bg-white/5 text-ivory hover:border-gold hover:bg-white/10"
                  : "border-navy/15 bg-surface text-navy hover:border-navy hover:bg-navy hover:text-ivory"
              }`}
            >
              <span
                className={`inline-flex size-11 items-center justify-center rounded-full border transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none sm:size-12 ${
                  isDark
                    ? "border-gold/60 bg-gold text-navy"
                    : "border-navy/20 bg-background text-navy group-hover:border-gold group-hover:bg-gold group-hover:text-navy"
                }`}
              >
                <ArrowRightIcon className="size-4.5 sm:size-5" />
              </span>
              <span className="mt-3.5 font-display text-lg font-medium leading-tight sm:text-2xl">
                {ctaLabel}
              </span>
              <span
                className={`mt-1 text-xs font-medium ${
                  isDark
                    ? "text-ivory/75"
                    : "text-cocoa group-hover:text-ivory/80"
                }`}
              >
                Browse full {heading.toLowerCase()}
              </span>
            </Link>
          </li>
        </HomeRailTrack>
      </div>
    </section>
  );
}
