/**
 * Founder-approved canonical hostname (ADR-001 amended 2026-11-27: Single-App /x System).
 * Everything runs under www.bakinfy.com with path-based routing (/shop, /admin/*, /locations).
 */
export const CANONICAL_HOSTS = {
  corporate: "www.bakinfy.com",
  storefront: "www.bakinfy.com",
  admin: "www.bakinfy.com",
  locations: "www.bakinfy.com",
  api: "www.bakinfy.com",
} as const;

export const CDN_HOST = "cdn.bakinfy.com" as const;
export const APEX_HOST = "bakinfy.com" as const;

export type CanonicalAppKey = keyof typeof CANONICAL_HOSTS;

export const CANONICAL_APP_ORIGINS = {
  corporate: `https://${CANONICAL_HOSTS.corporate}`,
  storefront: `https://${CANONICAL_HOSTS.storefront}`,
  admin: `https://${CANONICAL_HOSTS.admin}`,
  locations: `https://${CANONICAL_HOSTS.locations}`,
  api: `https://${CANONICAL_HOSTS.api}`,
} as const;

const ALLOWED_FRONTEND_HOST_SET = new Set<string>([
  CANONICAL_HOSTS.corporate,
  CANONICAL_HOSTS.admin,
  CANONICAL_HOSTS.locations,
]);

/**
 * Normalizes an HTTP Host / X-Forwarded-Host header (lowercased, port stripped).
 */
export function normalizeHostHeader(rawHost: string | null | undefined): string {
  if (!rawHost) {
    return "";
  }
  const firstHop = rawHost.split(",")[0]?.trim().toLowerCase() ?? "";
  return firstHop.replace(/:\d+$/, "");
}

/**
 * Returns true only for the four approved frontend production hosts (ADR-001).
 */
export function isAllowedCanonicalHost(rawHost: string | null | undefined): boolean {
  return ALLOWED_FRONTEND_HOST_SET.has(normalizeHostHeader(rawHost));
}

/**
 * Returns true for bare apex bakinfy.com requests that must 301 redirect to www.bakinfy.com.
 */
export function isApexHost(rawHost: string | null | undefined): boolean {
  return normalizeHostHeader(rawHost) === APEX_HOST;
}

/**
 * Joins non-empty CSS class names cleanly without runtime overhead.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Formats an integer paise amount in INR using en-IN conventions.
 * Expects integer paise from server-authoritative responses.
 */
export function formatInrFromPaise(amountPaise: number): string {
  const rupees = amountPaise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amountPaise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}
