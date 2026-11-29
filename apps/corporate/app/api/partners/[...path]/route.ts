import { NextResponse } from "next/server";
import { getPartnerSessionToken } from "../../../../lib/partner-session";
import {
  areSafePathSegments,
  isSameOriginMutation,
} from "../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../lib/server-bff";

async function handlePartnerRequest(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked" } },
      { status: 403 },
    );
  }

  const token = await getPartnerSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHENTICATED", message: "Partner session required" } },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  if (!areSafePathSegments(path)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid partner path" } },
      { status: 400 },
    );
  }

  let parsedBody: unknown = undefined;
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  if (hasBody) {
    const bodyText = await request.text();
    if (bodyText.length > 0) {
      try {
        parsedBody = JSON.parse(bodyText);
      } catch {
        return NextResponse.json(
          { error: { code: "VALIDATION_ERROR", message: "Invalid JSON body" } },
          { status: 400 },
        );
      }
    }
  }

  return proxyBackendResponse(request, {
    method: request.method,
    path: `/partners/${path.join("/")}`,
    body: parsedBody,
    headers: { "x-partner-session": token },
  });
}

export const GET = handlePartnerRequest;
export const POST = handlePartnerRequest;
export const PATCH = handlePartnerRequest;
