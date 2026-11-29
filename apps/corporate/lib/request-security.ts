import "server-only";

/**
 * Enforces basic Same-Origin CSRF protection on Next.js API mutations when Origin is present.
 */
export function isSameOriginMutation(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

/**
 * Validates proxy path segments to prevent path traversal or URL smuggling.
 */
export function areSafePathSegments(segments: readonly string[]): boolean {
  if (segments.length === 0) return false;
  return segments.every(
    (segment) =>
      segment.length > 0 &&
      segment !== "." &&
      segment !== ".." &&
      !segment.includes("..") &&
      !segment.includes("\\") &&
      !segment.includes("?") &&
      !segment.includes("#") &&
      /^[a-zA-Z0-9._:@-]+$/.test(segment),
  );
}
