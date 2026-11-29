import { NextResponse } from "next/server";
import { isSameOriginMutation } from "../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }
  try {
    const body = await request.json();
    return proxyBackendResponse(request, {
      method: "POST",
      path: "/partners/apply",
      body,
    });
  } catch {
    return NextResponse.json(
      { error: { message: "Unable to submit partner application." } },
      { status: 400 },
    );
  }
}
