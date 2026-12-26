import "server-only";
import { connection, NextResponse } from "next/server";
import {
  getBakinfyEngine,
  type BackendDispatchInput,
} from "@bakinfy/backend";

export function extractClientKey(request: Request | null): string {
  if (!request) return "ssr";
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "local";
}

export async function dispatchToBackendJson(
  request: Request | null,
  input: Omit<BackendDispatchInput, "clientKey">,
): Promise<{ status: number; payload: unknown }> {
  if (!request) {
    await connection();
  }
  const result = await getBakinfyEngine().dispatch({
    ...input,
    clientKey: extractClientKey(request),
  });

  if (result.kind !== "json") {
    return {
      status: 500,
      payload: {
        error: {
          code: "INTERNAL_ERROR",
          message: "Unexpected non-JSON backend response",
        },
      },
    };
  }

  return { status: result.status, payload: result.payload };
}

/**
 * Cache-safe backend JSON dispatch for `"use cache"` storefront loaders.
 * Avoids `connection()` so Next.js 16 Cache Components can prerender and cache public data.
 */
export async function dispatchCachedBackendJson(
  input: Omit<BackendDispatchInput, "clientKey">,
): Promise<{ status: number; payload: unknown }> {
  const result = await getBakinfyEngine().dispatch({
    ...input,
    clientKey: "cache",
  });

  if (result.kind !== "json") {
    return {
      status: 500,
      payload: {
        error: {
          code: "INTERNAL_ERROR",
          message: "Unexpected non-JSON backend response",
        },
      },
    };
  }

  return { status: result.status, payload: result.payload };
}

export async function proxyBackendResponse(
  request: Request | null,
  input: Omit<BackendDispatchInput, "clientKey">,
): Promise<NextResponse> {
  const result = await getBakinfyEngine().dispatch({
    ...input,
    clientKey: extractClientKey(request),
  });

  if (result.kind === "binary") {
    return new NextResponse(new Uint8Array(result.buffer), {
      status: result.status,
      headers: {
        "content-type": result.contentType,
        "cache-control": result.cacheControl,
      },
    });
  }

  return NextResponse.json(result.payload, { status: result.status });
}
