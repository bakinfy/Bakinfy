import { NextResponse } from "next/server";
import { getAdminSessionToken } from "../../../../../lib/admin-session";
import { isSameOriginMutation } from "../../../../../lib/request-security";
import { proxyBackendResponse } from "../../../../../lib/server-bff";

const MAX_MULTIPART_BYTES = 26 * 1024 * 1024;
const MAX_JSON_UPLOAD_BYTES = 35 * 1024 * 1024;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export async function POST(request: Request) {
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

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (contentType.includes("multipart/form-data")) {
    if (Number.isFinite(declaredLength) && declaredLength > MAX_MULTIPART_BYTES) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Media file exceeds 25 MB limit." } },
        { status: 413 },
      );
    }
    const formData = await request.formData();
    const uploaded = formData.get("file");
    if (!(uploaded instanceof File)) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Missing media file" } },
        { status: 400 },
      );
    }
    if (uploaded.size === 0 || uploaded.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Media file must be between 1 byte and 25 MB." } },
        { status: uploaded.size > MAX_FILE_BYTES ? 413 : 400 },
      );
    }

    const filenameField = formData.get("filename");
    const mimeField = formData.get("mimeType");
    const filename =
      typeof filenameField === "string" && filenameField.trim()
        ? filenameField.trim()
        : uploaded.name || "media";
    const mimeType =
      typeof mimeField === "string" && mimeField.trim()
        ? mimeField.trim()
        : uploaded.type;

    const rawBody = Buffer.from(await uploaded.arrayBuffer());
    return proxyBackendResponse(request, {
      method: "POST",
      path: "/admin/media/upload",
      rawBody,
      body: { filename, mimeType },
      headers: { "x-admin-session": token },
    });
  }

  if (Number.isFinite(declaredLength) && declaredLength > MAX_JSON_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Upload payload exceeds limit." } },
      { status: 413 },
    );
  }
  const bodyText = await request.text();
  if (Buffer.byteLength(bodyText, "utf8") > MAX_JSON_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Upload payload exceeds limit." } },
      { status: 413 },
    );
  }
  let parsedBody: unknown = undefined;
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

  return proxyBackendResponse(request, {
    method: "POST",
    path: "/admin/media/upload",
    body: parsedBody,
    headers: { "x-admin-session": token },
  });
}
