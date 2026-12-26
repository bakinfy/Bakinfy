import { NextResponse } from "next/server";
import { getPartnerSessionToken, PARTNER_COOKIE_NAME } from "../../../../../lib/partner-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";
import { dispatchToBackendJson } from "../../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  const token = await getPartnerSessionToken();
  if (token) {
    await dispatchToBackendJson(request, {
      method: "POST",
      path: "/partners/auth/logout",
      headers: { "x-partner-session": token },
    }).catch(() => undefined);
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
