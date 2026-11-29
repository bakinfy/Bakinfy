import { NextResponse } from "next/server";
import { isSameOriginMutation } from "../../../../../../lib/request-security";
import { dispatchToBackendJson } from "../../../../../../lib/server-bff";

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
      path: "/admin/auth/otp/send",
      body,
    });
    return NextResponse.json(payload, { status });
  } catch {
    return NextResponse.json(
      { error: { message: "Unable to send Admin Email OTP." } },
      { status: 500 },
    );
  }
}
