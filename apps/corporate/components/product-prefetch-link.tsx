"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";

type NextLinkProps = ComponentProps<typeof Link>;

/**
 * Full-route prefetch on pointer hover, touch-start, or eager priority so
 * `partialPrefetching` loads the entire product payload right before click
 * without firing 45 concurrent RSC prefetches on initial mount.
 */
export function ProductPrefetchLink({
  eager = false,
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: NextLinkProps & { eager?: boolean }) {
  const [primed, setPrimed] = useState(false);

  return (
    <Link
      {...props}
      prefetch={eager || primed ? true : "auto"}
      onMouseEnter={(e) => {
        if (!primed) setPrimed(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        if (!primed) setPrimed(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        if (!primed) setPrimed(true);
        onFocus?.(e);
      }}
    />
  );
}
