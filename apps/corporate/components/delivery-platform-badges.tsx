import { DELIVERY_PARTNER_LINKS } from "../lib/corporate-data";

function ZomatoMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4.5 shrink-0"
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="6" fill="#E23744" />
      <path
        d="M7 8.2h10l-7.2 7.6H17v2.4H6.5l7.2-7.6H7V8.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function SwiggyMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4.5 shrink-0"
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="6" fill="#FC8019" />
      <path
        d="M12 4.5c-3.1 0-5.4 2.2-5.4 5.2 0 3.3 3.9 7.8 5.4 9.8 1.5-2 5.4-6.5 5.4-9.8 0-3-2.3-5.2-5.4-5.2zm0 7.3a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function DeliveryPlatformBadges({
  variant = "light",
  prefix = "Also on:",
}: {
  variant?: "light" | "dark";
  prefix?: string;
}) {
  const pillClass =
    variant === "dark"
      ? "inline-flex min-h-10 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] text-ivory transition-colors hover:border-gold hover:bg-white/15"
      : "inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] text-navy shadow-soft transition-colors hover:border-gold";

  const labelClass =
    variant === "dark"
      ? "text-xs font-medium text-ivory/75"
      : "text-xs font-semibold tracking-[0.08em] text-cocoa uppercase";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {prefix ? <span className={labelClass}>{prefix}</span> : null}
      {DELIVERY_PARTNER_LINKS.map((platform) => (
        <a
          key={platform.id}
          href={platform.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Order BAKINFY on ${platform.label}`}
          className={pillClass}
        >
          {platform.id === "zomato" ? <ZomatoMark /> : <SwiggyMark />}
          <span>{platform.label}</span>
        </a>
      ))}
    </div>
  );
}
