import crypto from "node:crypto";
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
  const returnedState = reqUrl.searchParams.get("state");

  const cookieStore = await cookies();
  const rawPkce = cookieStore.get(CUSTOMER_PKCE_COOKIE_NAME)?.value;

  const clearPkceCookie = (res: NextResponse) => {
    res.cookies.set({
      name: CUSTOMER_PKCE_COOKIE_NAME,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
  };

  const failRedirect = (message: string) => {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", message);
    const res = NextResponse.redirect(loginUrl);
    clearPkceCookie(res);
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

  let parsedPkce: {
    codeVerifier?: string;
    stateNonce?: string;
    nextPath?: string;
  } = {};
  try {
    parsedPkce = JSON.parse(rawPkce) as {
      codeVerifier?: string;
      stateNonce?: string;
      nextPath?: string;
    };
  } catch {
    return failRedirect("Invalid sign-in state. Please try again.");
  }

  if (!parsedPkce.codeVerifier || !parsedPkce.stateNonce || !returnedState) {
    return failRedirect("Missing OAuth state verification token. Please retry.");
  }

  const expectedStateBuf = Buffer.from(parsedPkce.stateNonce, "utf8");
  const actualStateBuf = Buffer.from(returnedState, "utf8");
  if (
    expectedStateBuf.length !== actualStateBuf.length ||
    !crypto.timingSafeEqual(expectedStateBuf, actualStateBuf)
  ) {
    return failRedirect("Google sign-in state mismatch. Please try again.");
  }

  try {
    const customer = await exchangeSupabasePkceCode(
      code,
      parsedPkce.codeVerifier,
    );
    const nextPath = sanitizeCustomerNextPath(parsedPkce.nextPath);
    const response = NextResponse.redirect(new URL(nextPath, origin));
    attachCustomerSessionCookie(response, customer);
    clearPkceCookie(response);
    return response;
  } catch (err) {
    const msg =
      err instanceof CheckoutDomainError
        ? err.message
        : "Unable to complete Google sign-in.";
    return failRedirect(msg);
  }
}
