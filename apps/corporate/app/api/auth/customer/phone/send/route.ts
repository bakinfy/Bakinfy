import { NextResponse } from "next/server";
import { CheckoutDomainError, sendSupabasePhoneOtp } from "@bakinfy/backend";
import { enforceRouteRateLimit, isSameOriginMutation } from "../../../../../../lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  const limited = enforceRouteRateLimit(request, "customer/phone/send", 5, 60_000);
  if (limited) return limited;
  try {
    const body = (await request.json()) as { phone?: string };
    const normalizedPhone = await sendSupabasePhoneOtp(body.phone ?? "");
    return NextResponse.json({
      data: {
        sent: true,
        phone: normalizedPhone,
        message: `SMS OTP sent to ${normalizedPhone}.`,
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
      { error: { message: "Unable to send SMS OTP." } },
      { status: 500 },
    );
  }
}
