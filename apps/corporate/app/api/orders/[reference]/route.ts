import { NextResponse } from "next/server";
import { getCustomerSessionToken } from "../../../../lib/customer-session";
import { areSafePathSegments } from "../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../lib/server-bff";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> },
) {
  const { reference } = await context.params;
  if (!areSafePathSegments([reference])) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid order reference." } },
      { status: 400 },
    );
  }
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") ?? "";
  const customerToken = await getCustomerSessionToken();

  return proxyBackendResponse(request, {
    method: "GET",
    path: `/orders/${encodeURIComponent(reference)}`,
    query: token ? { token } : undefined,
    headers: customerToken ? { "x-customer-session": customerToken } : undefined,
  });
}
