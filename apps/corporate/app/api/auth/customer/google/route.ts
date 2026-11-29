import { NextResponse } from "next/server";
import {
  CheckoutDomainError,
  createGooglePkceAuthorizationUrl,
} from "@bakinfy/backend";
import {
  CUSTOMER_PKCE_COOKIE_NAME,
  resolvePublicOrigin,
  sanitizeCustomerNextPath,
} from "../../../../../lib/customer-session";

export async function GET(request: Request) {
  const reqUrl = new URL(request.url);
  const nextPath = sanitizeCustomerNextPath(reqUrl.searchParams.get("next"));
  const origin = resolvePublicOrigin(request);
  const callbackUrl = `${origin}/api/auth/customer/callback`;

  try {
    const { authorizeUrl, codeVerifier, stateNonce } =
      createGooglePkceAuthorizationUrl(callbackUrl);

    const response = NextResponse.redirect(authorizeUrl);
    response.cookies.set({
      name: CUSTOMER_PKCE_COOKIE_NAME,
      value: JSON.stringify({ codeVerifier, stateNonce, nextPath }),
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
    return response;
  } catch (err) {
    const message =
      err instanceof CheckoutDomainError
        ? err.message
        : "Google sign-in is not configured yet.";
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", message);
    return NextResponse.redirect(loginUrl);
  }
}
