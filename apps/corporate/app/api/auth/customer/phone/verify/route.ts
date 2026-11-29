import { NextResponse } from "next/server";
import { CheckoutDomainError, verifySupabasePhoneOtp } from "@bakinfy/backend";
import { attachCustomerSessionCookie } from "../../../../../../lib/customer-session";
import { isSameOriginMutation } from "../../../../../../lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  try {
    const body = (await request.json()) as { phone?: string; token?: string };
    const customer = await verifySupabasePhoneOtp(
      body.phone ?? "",
      body.token ?? "",
    );

    const response = NextResponse.json({
      data: {
        customer: {
          id: customer.sub,
          email: customer.email ?? null,
          phone: customer.phone ?? null,
          name: customer.name,
          provider: customer.provider,
        },
      },
    });
    attachCustomerSessionCookie(response, customer);
    return response;
  } catch (err) {
    if (err instanceof CheckoutDomainError) {
      return NextResponse.json(
        { error: { code: err.code, message: err.message } },
        { status: err.statusCode },
      );
    }
    return NextResponse.json(
      { error: { message: "Unable to verify SMS OTP." } },
      { status: 500 },
    );
  }
}
