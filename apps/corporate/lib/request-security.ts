import "server-only";
import { NextResponse } from "next/server";

interface RouteRateBucket {
  count: number;
  resetAt: number;
}

const routeRateBuckets = new Map<string, RouteRateBucket>();

/**
 * Enforces Same-Origin CSRF protection on Next.js API mutations.
 * Checks Origin against Host when present, and falls back to Sec-Fetch-Site.
 */
export function isSameOriginMutation(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
    if (fetchSite === "cross-site") {
      return false;
    }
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
 * Lightweight per-instance rate limiter for Next.js API routes that bypass BakinfyEngine.
 * ponytail: in-memory per serverless instance; pair with Vercel Firewall / Upstash Redis for global limits.
 */
export function enforceRouteRateLimit(
  request: Request,
  bucket: string,
  limit: number,
  windowMs = 60_000,
): NextResponse | null {
  const forwarded =
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";
  const key = `${bucket}:${clientIp}`;
  const now = Date.now();

  if (routeRateBuckets.size > 2000) {
    for (const [k, v] of routeRateBuckets.entries()) {
      if (v.resetAt <= now) routeRateBuckets.delete(k);
    }
  }

  const existing = routeRateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    routeRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (existing.count >= limit) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests. Please wait a minute before retrying.",
        },
      },
      { status: 429 },
    );
  }

  existing.count += 1;
  return null;
}

/**
 * Reads and parses a JSON request body with a strict byte-size cap before parsing.
 */
export async function readJsonBodyWithLimit(
  request: Request,
  maxBytes = 65_536,
): Promise<
  { ok: true; data: unknown } | { ok: false; response: NextResponse }
> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Request payload is too large.",
          },
        },
        { status: 413 },
      ),
    };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Unable to read request body.",
          },
        },
        { status: 400 },
      ),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Request payload is too large.",
          },
        },
        { status: 413 },
      ),
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid JSON body.",
          },
        },
        { status: 400 },
      ),
    };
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
