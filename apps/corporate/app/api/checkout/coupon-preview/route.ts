import { NextResponse } from "next/server";
import { proxyBackendResponse } from "../../../../lib/server-bff";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid JSON body" } },
      { status: 400 },
    );
  }

  return proxyBackendResponse(request, {
    method: "POST",
    path: "/checkout/coupon-preview",
    body,
  });
}
