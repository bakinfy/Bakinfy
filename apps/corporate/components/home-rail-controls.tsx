"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "./icons";

export function ViewAllPillLink({
  href,
  label,
  variant = "light",
  compact = false,
}: {
  href: string;
  label: string;
  variant?: "light" | "dark";
  compact?: boolean;
}) {
  const [primed, setPrimed] = useState(false);
  const [opening, setOpening] = useState(false);
  const isDark = variant === "dark";

  return (
    <Link
      href={href}
      prefetch={primed ? true : false}
      aria-busy={opening}
      onMouseEnter={() => {
        if (!primed) setPrimed(true);
      }}
      onTouchStart={() => {
        if (!primed) setPrimed(true);
      }}
      onFocus={() => {
        if (!primed) setPrimed(true);
      }}
      onClick={() => setOpening(true)}
      className={`bakinfy-pressable group inline-flex shrink-0 items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap transition-colors ${
        compact ? "min-h-8 px-3 py-1 text-xs" : "min-h-9 px-3.5 py-1.5 text-xs sm:text-sm"
      } ${
        isDark
          ? "border-gold/55 bg-navy text-gold hover:bg-gold hover:text-navy"
          : "border-navy/25 bg-surface text-navy hover:border-navy hover:bg-navy hover:text-ivory"
      }`}
    >
      <span>{opening ? "Opening…" : label}</span>
      <ArrowRightIcon className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}

export function HomeRailTrack({
  label,
  variant = "light",
  children,
}: {
  label: string;
  variant?: "light" | "dark";
  children: ReactNode;
}) {
  const listRef = useRef<HTMLUListElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const isDark = variant === "dark";

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const updateState = () => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const scrollLeft = el.scrollLeft;
      const ratio =
        maxScroll > 0
          ? Math.min(1, (scrollLeft + el.clientWidth) / el.scrollWidth)
          : 1;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }

      const nextPrev = scrollLeft > 6;
      const nextNext = maxScroll - scrollLeft > 6;
      setCanPrev((prev) => (prev === nextPrev ? prev : nextPrev));
      setCanNext((prev) => (prev === nextNext ? prev : nextNext));
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updateState();
      });
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    // ResizeObserver invokes the callback asynchronously after layout (avoids mount forced reflow).
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(onScroll)
        : null;
    if (ro) {
      ro.observe(el);
    } else {
      onScroll();
    }

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro?.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const scrollByCards = (direction: -1 | 1) => {
    const el = listRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.72));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * step,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <div className="relative mt-5 sm:mt-7">
      <ul
        ref={listRef}
        aria-label={`${label} items`}
        className="bakinfy-no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 pr-4 sm:gap-5 sm:pr-0"
      >
        {children}
      </ul>

      {/* Desktop prev/next scroll arrows */}
      <button
        type="button"
        onClick={() => scrollByCards(-1)}
        disabled={!canPrev}
        aria-label={`Scroll ${label} left`}
        className={`hidden md:inline-flex absolute -left-3 top-[40%] z-10 size-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-soft transition-opacity duration-150 motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-0 ${
          isDark
            ? "border-gold/45 bg-navy text-gold hover:bg-gold hover:text-navy"
            : "border-border bg-surface text-navy hover:border-navy hover:bg-navy hover:text-ivory"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => scrollByCards(1)}
        disabled={!canNext}
        aria-label={`Scroll ${label} right`}
        className={`hidden md:inline-flex absolute -right-3 top-[40%] z-10 size-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-soft transition-opacity duration-150 motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-0 ${
          isDark
            ? "border-gold/45 bg-navy text-gold hover:bg-gold hover:text-navy"
            : "border-border bg-surface text-navy hover:border-navy hover:bg-navy hover:text-ivory"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden="true">
          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Hairline scroll progress track */}
      <div
        aria-hidden="true"
        className={`mt-3.5 h-[2px] w-full overflow-hidden rounded-full ${
          isDark ? "bg-ivory/15" : "bg-navy/10"
        }`}
      >
        <div
          ref={barRef}
          style={{ transform: "scaleX(0.3)" }}
          className={`h-full w-full origin-left rounded-full ${
            isDark ? "bg-gold" : "bg-navy/70"
          }`}
        />
      </div>
    </div>
  );
}
