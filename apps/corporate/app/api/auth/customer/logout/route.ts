import { NextResponse } from "next/server";
import { CUSTOMER_COOKIE_NAME } from "../../../../../lib/customer-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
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
