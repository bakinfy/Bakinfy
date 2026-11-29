import { proxyBackendResponse } from "../../../../lib/server-bff";

export async function GET(request: Request) {
  return proxyBackendResponse(request, {
    method: "GET",
    path: "/partners/program",
  });
}
