import "server-only";
import { cookies } from "next/headers";

export const PARTNER_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_partner"
    : "bakinfy_partner_session";

export async function getPartnerSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(PARTNER_COOKIE_NAME)?.value ?? null;
}
