import { NextResponse } from "next/server";
import { PARTNER_COOKIE_NAME } from "../../../../../lib/partner-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";
import { dispatchToBackendJson } from "../../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  try {
    const body = await request.json();
    const { status, payload } = await dispatchToBackendJson(request, {
      method: "POST",
      path: "/partners/login",
      body,
    });

    const typed = payload as {
      data?: { token?: string; partner?: unknown };
      error?: { message?: string };
    };

    if (status < 200 || status >= 300 || !typed.data?.token) {
      return NextResponse.json(
        { error: typed.error ?? { message: "Partner sign-in failed" } },
        { status: status || 401 },
      );
    }

    const response = NextResponse.json({
      data: { partner: typed.data.partner },
    });
    response.cookies.set({
      name: PARTNER_COOKIE_NAME,
      value: typed.data.token,
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: { message: "Unable to complete partner sign-in." } },
      { status: 500 },
    );
  }
}
