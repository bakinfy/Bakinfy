import "server-only";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import {
  signCustomerSessionToken,
  verifyCustomerSessionToken,
  type CustomerSessionClaims,
} from "@bakinfy/backend";

export const CUSTOMER_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_customer"
    : "bakinfy_customer_session";

export const CUSTOMER_PKCE_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_customer_pkce"
    : "bakinfy_customer_pkce";

export async function getCustomerSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CUSTOMER_COOKIE_NAME)?.value ?? null;
}

export async function getVerifiedCustomerSession(): Promise<CustomerSessionClaims | null> {
  const token = await getCustomerSessionToken();
  return verifyCustomerSessionToken(token ?? undefined);
}

export function attachCustomerSessionCookie(
  response: NextResponse,
  customer: {
    sub: string;
    email?: string;
    phone?: string;
    name: string;
    provider: "phone" | "email" | "google";
  },
): void {
  const token = signCustomerSessionToken(customer);
  response.cookies.set({
    name: CUSTOMER_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function sanitizeCustomerNextPath(raw: string | null | undefined): string {
  if (!raw) return "/account";
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n\t\0]/.test(trimmed) ||
    trimmed.startsWith("/admin") ||
    trimmed.startsWith("/api")
  ) {
    return "/account";
  }
  return trimmed;
}

export function resolvePublicOrigin(request: Request): string {
  const configured = (
    process.env.BAKINFY_SITE_URL ?? process.env.PUBLIC_SITE_URL
  )
    ?.trim()
    .replace(/\/+$/, "");
  if (configured && process.env.NODE_ENV === "production") {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    const reqUrl = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim().toLowerCase();
    const isAllowedProdHost =
      forwardedHost === "www.bakinfy.com" ||
      forwardedHost === "bakinfy.com" ||
      (process.env.VERCEL_URL && forwardedHost === process.env.VERCEL_URL.toLowerCase()) ||
      Boolean(forwardedHost && forwardedHost.endsWith(".vercel.app"));
    if (isAllowedProdHost && forwardedHost) {
      return `https://${forwardedHost}`;
    }
    if (reqUrl.hostname === "www.bakinfy.com" || reqUrl.hostname === "bakinfy.com") {
      return `https://${reqUrl.hostname}`;
    }
    return "https://www.bakinfy.com";
  }
  const reqUrl = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedHost) {
    return `${forwardedProto || reqUrl.protocol.replace(":", "")}://${forwardedHost}`;
  }
  return `${reqUrl.protocol}//${reqUrl.host}`;
}
