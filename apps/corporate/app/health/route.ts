import { CANONICAL_HOSTS } from "@bakinfy/utilities";

export async function GET() {
  return Response.json({
    status: "ok",
    app: "corporate",
    canonicalHost: CANONICAL_HOSTS.corporate,
  });
}
