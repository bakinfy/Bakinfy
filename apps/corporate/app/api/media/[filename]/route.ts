import { NextResponse } from "next/server";
import { areSafePathSegments } from "../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../lib/server-bff";

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  if (!areSafePathSegments([filename])) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid filename" } },
      { status: 400 },
    );
  }

  return proxyBackendResponse(request, {
    method: "GET",
    path: `/media/${encodeURIComponent(filename)}`,
  });
}
