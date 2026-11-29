import type { ReactNode } from "react";

export interface FoundationShellProps {
  /** Subtle uppercase eyebrow label (e.g. host or location). */
  eyebrow: string;
  /** Primary display heading. */
  title: string;
  /** Secondary editorial subtitle. */
  subtitle: string;
  /** Concise description of the application boundary. */
  description: string;
  /** Optional footer or boundary metadata slot. */
  children?: ReactNode;
}

/**
 * Minimal foundation shell shared across the four BAKINFY apps.
 * Contains no business logic, catalogue data, pricing, or auth assumptions.
 */
export function FoundationShell({
  eyebrow,
  title,
  subtitle,
  description,
  children,
}: FoundationShellProps) {
  return (
    <section
      aria-labelledby="foundation-shell-title"
      className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="w-full max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cocoa">
          {eyebrow}
        </p>

        <h1
          id="foundation-shell-title"
          className="mt-6 text-balance font-display text-4xl font-medium tracking-[-0.03em] text-navy sm:mt-8 sm:text-7xl"
        >
          {title}
        </h1>

        <p className="mt-3 text-balance font-display text-xl italic text-cocoa sm:text-3xl">
          {subtitle}
        </p>

        <div className="mx-auto mt-8 h-px w-16 bg-gold sm:mt-10" aria-hidden="true" />

        <p className="mx-auto mt-6 max-w-md text-base leading-7 text-cocoa sm:mt-8 sm:text-lg">
          {description}
        </p>

        {children ? <div className="mt-8 sm:mt-10">{children}</div> : null}
      </div>
    </section>
  );
}
