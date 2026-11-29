import type { ReactNode } from "react";

export interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Responsive page width container usable from 320px viewports upward.
 */
export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={
        className
          ? `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`
          : "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8"
      }
    >
      {children}
    </div>
  );
}

export interface SkipLinkProps {
  href?: string;
  label?: string;
}

/**
 * Keyboard-accessible skip link aligned with WCAG 2.2 AA target-size/focus rules.
 */
export function SkipLink({
  href = "#main-content",
  label = "Skip to main content",
}: SkipLinkProps) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lifted"
    >
      {label}
    </a>
  );
}

export interface AppShellFrameProps {
  appLabel: string;
  canonicalHost: string;
  headerSlot?: ReactNode;
  footerNote?: string;
  children: ReactNode;
}

/**
 * Shared accessible semantic frame (banner, main landmark, contentinfo) across the 4 apps.
 * Contains zero pricing, catalogue, order, or auth logic.
 */
export function AppShellFrame({
  appLabel,
  canonicalHost,
  headerSlot,
  footerNote,
  children,
}: AppShellFrameProps) {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SkipLink />
      <header className="border-b border-border bg-surface/80">
        <Container className="flex min-h-14 flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-display text-xl font-semibold tracking-[-0.02em] text-navy">
              BAKINFY
            </span>
            <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
              {appLabel}
            </span>
          </div>
          {headerSlot ?? (
            <span className="truncate text-xs font-medium tracking-wide text-cocoa">
              {canonicalHost}
            </span>
          )}
        </Container>
      </header>

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </main>

      <footer className="border-t border-border bg-surface/60">
        <Container className="flex flex-col gap-1 py-4 text-xs text-cocoa sm:flex-row sm:items-center sm:justify-between">
          <span>BAKINFY · Varanasi, India · 100% Eggless</span>
          <span>{footerNote ?? canonicalHost}</span>
        </Container>
      </footer>
    </div>
  );
}

export interface NotFoundViewProps {
  eyebrow: string;
  title?: string;
  description: string;
  homeHref?: string;
  homeLabel?: string;
}

/**
 * Accessible shared 404 state view usable across all four application shells.
 */
export function NotFoundView({
  eyebrow,
  title = "Page not found",
  description,
  homeHref = "/",
  homeLabel = "Return to home",
}: NotFoundViewProps) {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8"
    >
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 text-center shadow-soft sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cocoa">
          {eyebrow}
        </p>
        <h1
          id="not-found-heading"
          className="mt-4 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
        >
          {title}
        </h1>
        <p className="mt-4 text-sm leading-6 text-cocoa sm:text-base">{description}</p>
        <div className="mt-8 flex justify-center">
          <a
            href={homeHref}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90"
          >
            {homeLabel}
          </a>
        </div>
      </div>
    </section>
  );
}

export interface ErrorBoundaryViewProps {
  eyebrow: string;
  title?: string;
  description?: string;
  onRetry: () => void;
}

/**
 * Shared accessible client error boundary card usable across all four application shells.
 */
export function ErrorBoundaryView({
  eyebrow,
  title = "Something went wrong",
  description = "We could not load this page right now. Please try again.",
  onRetry,
}: ErrorBoundaryViewProps) {
  return (
    <section
      role="alert"
      aria-labelledby="error-boundary-heading"
      className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8"
    >
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 text-center shadow-soft sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cocoa">
          {eyebrow}
        </p>
        <h1
          id="error-boundary-heading"
          className="mt-4 font-display text-3xl font-medium tracking-[-0.02em] text-navy sm:text-4xl"
        >
          {title}
        </h1>
        <p className="mt-4 text-sm leading-6 text-cocoa sm:text-base">{description}</p>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </div>
    </section>
  );
}
