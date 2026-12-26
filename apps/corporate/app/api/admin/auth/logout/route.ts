import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAdminSessionToken } from "../../../../../lib/admin-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";
import { dispatchToBackendJson } from "../../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  const token = await getAdminSessionToken();
  if (token) {
    await dispatchToBackendJson(request, {
      method: "POST",
      path: "/admin/auth/logout",
      headers: { "x-admin-session": token },
    }).catch(() => undefined);
  }
  const response = NextResponse.json({ data: { signedOut: true } });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
