import Link from "next/link";
import type { CatalogueProduct } from "../lib/catalogue-data";
import { ArrowRightIcon } from "./icons";
import { ProductCard } from "./product-card";

export function HomeProductRail({
  id,
  eyebrow,
  heading,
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
            {eyebrow ? (
              <p
                className={`text-[11px] font-semibold tracking-[0.18em] uppercase ${
                  isDark ? "text-gold" : "text-cocoa"
                }`}
              >
                {eyebrow}
              </p>
            ) : null}
            <h2
              id={id}
              className={`mt-1 font-display text-2xl font-medium tracking-[-0.02em] sm:text-4xl ${
                isDark ? "text-white" : "text-navy"
              }`}
            >
              {heading}
            </h2>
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

          <div className="flex flex-wrap items-center gap-4">
            {secondaryCtaLabel && secondaryCtaHref ? (
              <Link
                href={secondaryCtaHref}
                className={`inline-flex min-h-9 items-center text-xs font-semibold tracking-[0.12em] uppercase hover:underline ${
                  isDark
                    ? "text-ivory/85 hover:text-gold"
                    : "text-cocoa hover:text-navy"
                }`}
              >
                {secondaryCtaLabel}
              </Link>
            ) : null}
            <Link
              href={ctaHref}
              className={`inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold tracking-[0.12em] uppercase hover:underline ${
                isDark ? "text-gold hover:text-ivory" : "text-navy hover:text-caramel"
              }`}
            >
              <span>{ctaLabel}</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>

        <div className="relative mt-5 sm:mt-7">
          <ul className="bakinfy-no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 pr-6 sm:gap-5 sm:pr-0">
            {products.map((product) => (
              <li
                key={product.slug}
                className="w-[46vw] max-w-[260px] shrink-0 snap-start sm:w-[230px] lg:w-[270px]"
              >
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l to-transparent sm:hidden ${
              isDark ? "from-navy" : "from-background"
            }`}
          />
        </div>
      </div>
    </section>
  );
}
