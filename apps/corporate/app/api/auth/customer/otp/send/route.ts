import { NextResponse } from "next/server";
import { CheckoutDomainError, sendSupabaseEmailOtp } from "@bakinfy/backend";
import { isSameOriginMutation } from "../../../../../../lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  try {
    const body = (await request.json()) as { email?: string };
    await sendSupabaseEmailOtp(body.email ?? "");
    return NextResponse.json({
      data: {
        sent: true,
        message: "Verification OTP sent to your email.",
      },
    });
  } catch (err) {
    if (err instanceof CheckoutDomainError) {
      return NextResponse.json(
        { error: { code: err.code, message: err.message } },
        { status: err.statusCode },
      );
    }
    return NextResponse.json(
      { error: { message: "Unable to send Email OTP." } },
      { status: 500 },
    );
  }
}
