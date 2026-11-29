import { proxyBackendResponse } from "../../../lib/server-bff";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  return proxyBackendResponse(request, {
    method: "GET",
    path: "/serviceability",
    query: { q },
  });
}
