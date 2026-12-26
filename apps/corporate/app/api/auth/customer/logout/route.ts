import { NextResponse } from "next/server";
import { CUSTOMER_COOKIE_NAME, getCustomerSessionToken } from "../../../../../lib/customer-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";
import { dispatchToBackendJson } from "../../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  const token = await getCustomerSessionToken();
  if (token) {
    await dispatchToBackendJson(request, {
      method: "POST",
      path: "/auth/customer/logout",
      headers: { "x-customer-session": token },
    }).catch(() => undefined);
  }

  const response = NextResponse.json({ data: { loggedOut: true } });
  response.cookies.set({
    name: CUSTOMER_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
