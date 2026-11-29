import { NextResponse } from "next/server";
import { PARTNER_COOKIE_NAME } from "../../../../../lib/partner-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }

  const response = NextResponse.json({ data: { signedOut: true } });
  response.cookies.set({
    name: PARTNER_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
