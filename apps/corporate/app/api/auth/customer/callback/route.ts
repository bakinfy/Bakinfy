import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CheckoutDomainError,
  exchangeSupabasePkceCode,
} from "@bakinfy/backend";
import {
  attachCustomerSessionCookie,
  CUSTOMER_PKCE_COOKIE_NAME,
  resolvePublicOrigin,
  sanitizeCustomerNextPath,
} from "../../../../../lib/customer-session";

export async function GET(request: Request) {
  const origin = resolvePublicOrigin(request);
  const reqUrl = new URL(request.url);
  const errorDesc =
    reqUrl.searchParams.get("error_description") ??
    reqUrl.searchParams.get("error");
  const code = reqUrl.searchParams.get("code");

  const cookieStore = await cookies();
  const rawPkce = cookieStore.get(CUSTOMER_PKCE_COOKIE_NAME)?.value;

  const failRedirect = (message: string) => {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", message);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete(CUSTOMER_PKCE_COOKIE_NAME);
    return res;
  };

  if (errorDesc) {
    return failRedirect(errorDesc);
  }

  if (!code || !rawPkce) {
    return failRedirect(
      "Google sign-in session expired. Please try signing in again.",
    );
  }

  let parsedPkce: { codeVerifier?: string; nextPath?: string } = {};
  try {
    parsedPkce = JSON.parse(rawPkce) as {
      codeVerifier?: string;
      nextPath?: string;
    };
  } catch {
    return failRedirect("Invalid sign-in state. Please try again.");
  }

  if (!parsedPkce.codeVerifier) {
    return failRedirect("Missing PKCE verification token. Please retry.");
  }

  try {
    const customer = await exchangeSupabasePkceCode(
      code,
      parsedPkce.codeVerifier,
    );
    const nextPath = sanitizeCustomerNextPath(parsedPkce.nextPath);
    const response = NextResponse.redirect(new URL(nextPath, origin));
    attachCustomerSessionCookie(response, customer);
    response.cookies.delete(CUSTOMER_PKCE_COOKIE_NAME);
    return response;
  } catch (err) {
    const msg =
      err instanceof CheckoutDomainError
        ? err.message
        : "Unable to complete Google sign-in.";
    return failRedirect(msg);
  }
}
