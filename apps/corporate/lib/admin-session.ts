import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dispatchToBackendJson } from "./server-bff";

export const ADMIN_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_admin"
    : "bakinfy_admin_session";

export async function getAdminSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE_NAME)?.value ?? null;
}

export async function requireAdminToken(): Promise<string> {
  const token = await getAdminSessionToken();
  if (!token) {
    redirect("/admin/login");
  }
  return token;
}

export async function fetchAdminApi<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = await requireAdminToken();
  const { status, payload } = await dispatchToBackendJson(null, {
    method: options.method ?? "GET",
    path,
    body: options.body,
    headers: { "x-admin-session": token },
  });

  if (status === 401) {
    redirect("/admin/login");
  }

  const json = payload as { data?: T; error?: { message?: string } };
  if (status < 200 || status >= 300 || json.data === undefined) {
    throw new Error(json.error?.message ?? "Admin API request failed");
  }
  return json.data;
}
