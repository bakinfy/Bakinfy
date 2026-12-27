import { NextResponse } from "next/server";
import { isSameOriginMutation, readJsonBodyWithLimit } from "../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  const parsed = await readJsonBodyWithLimit(request, 16_384);
  if (!parsed.ok) return parsed.response;

  return proxyBackendResponse(request, {
    method: "POST",
    path: "/checkout/coupon-preview",
    body: parsed.data,
  });
}
