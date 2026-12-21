"use client";

import { useSyncExternalStore } from "react";
import { HeartIcon } from "./icons";
import { useStorefront } from "./storefront-provider";

const noopSubscribe = () => () => {};

export function WishlistButton({
  slug,
  title,
  className = "",
}: {
  slug: string;
  title: string;
  className?: string;
}) {
  const { wishlistSlugs, toggleWishlist } = useStorefront();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const isSaved = hydrated && wishlistSlugs.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleWishlist(slug);
      }}
      className={`bakinfy-pressable bakinfy-glass-badge inline-flex size-11 items-center justify-center rounded-full border border-border text-navy transition-colors hover:border-navy/50 ${className}`}
    >
      <HeartIcon
        filled={isSaved}
        className={`size-4 ${isSaved ? "text-caramel" : "text-navy"}`}
      />
    </button>
  );
}
