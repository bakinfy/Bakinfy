import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSessionToken } from "../../../../lib/admin-session";
import {
  areSafePathSegments,
  isSameOriginMutation,
} from "../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../lib/server-bff";

function invalidateStorefrontCaches(subPath: string) {
  if (
    subPath === "products" ||
    subPath.startsWith("products/") ||
    subPath === "categories" ||
    subPath.startsWith("categories/")
  ) {
    revalidateTag("catalogue", { expire: 0 });
    return;
  }

  if (subPath === "site-content" || subPath.startsWith("site-content/")) {
    revalidateTag("site-content", { expire: 0 });
    return;
  }

  if (
    subPath === "locations" ||
    subPath.startsWith("locations/") ||
    subPath === "delivery" ||
    subPath.startsWith("delivery/")
  ) {
    revalidateTag("outlets", { expire: 0 });
    return;
  }

  if (subPath === "partners/commercial-config") {
    revalidateTag("partner-program", { expire: 0 });
    return;
  }

  if (
    subPath.startsWith("control/requests/") ||
    subPath.startsWith("control/archive/") ||
    subPath.includes("invoice-profile")
  ) {
    revalidateTag("catalogue", { expire: 0 });
    revalidateTag("site-content", { expire: 0 });
    revalidateTag("outlets", { expire: 0 });
  }
}

async function handleAdminRequest(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked" } },
      { status: 403 },
    );
  }

  const token = await getAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHENTICATED", message: "Admin session required" } },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  if (!areSafePathSegments(path)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid proxy path" } },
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

  const subPath = path.join("/");
  const response = await proxyBackendResponse(request, {
    method: request.method,
    path: `/admin/${subPath}`,
    body: parsedBody,
    headers: { "x-admin-session": token },
  });

  if (hasBody && response.status >= 200 && response.status < 300) {
    invalidateStorefrontCaches(subPath);
  }

  return response;
}

export const GET = handleAdminRequest;
export const POST = handleAdminRequest;
export const PATCH = handleAdminRequest;
export const PUT = handleAdminRequest;
export const DELETE = handleAdminRequest;
