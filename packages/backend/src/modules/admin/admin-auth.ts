import crypto from "node:crypto";
import { CheckoutDomainError } from "../checkout/checkout.service.js";

export type AdminStaffRole =
  | "owner"
  | "kitchen_dispatch"
  | "accounts"
  | "catalog_content";

export const ALL_ADMIN_STAFF_ROLES: readonly AdminStaffRole[] = [
  "owner",
  "kitchen_dispatch",
  "accounts",
  "catalog_content",
];

export interface AdminSessionClaims {
  sub: string;
  email: string;
  name?: string;
  role: "admin";
  staffRole: AdminStaffRole;
  aal: "aal2";
  tv?: number;
  exp: number;
}

function getAdminSigningSecret(): string {
  const configured = process.env.AUTH_ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SECURITY MISCONFIGURATION: AUTH_ADMIN_SESSION_SECRET (32+ chars) is required in production.",
    );
  }
  return (
    configured || "bakinfy_admin_local_dev_secret_not_for_production"
  );
}

export function signAdminSessionToken(
  claims: Omit<AdminSessionClaims, "exp">,
  ttlSeconds = 60 * 60 * 8,
): string {
  const payload: AdminSessionClaims = {
    ...claims,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getAdminSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
): AdminSessionClaims | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getAdminSigningSecret())
    .update(encoded)
    .digest("base64url");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(sig, "utf8");
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as AdminSessionClaims;
    if (
      parsed.role !== "admin" ||
      parsed.aal !== "aal2" ||
      !ALL_ADMIN_STAFF_ROLES.includes(parsed.staffRole) ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function requireAdminClaims(
  token: string | undefined,
  allowedRoles?: readonly AdminStaffRole[],
): AdminSessionClaims {
  const claims = verifyAdminSessionToken(token);
  if (!claims) {
    throw new CheckoutDomainError(
      "UNAUTHENTICATED",
      401,
      "Valid AAL2 Admin session is required",
    );
  }
  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(claims.staffRole)
  ) {
    throw new CheckoutDomainError(
      "FORBIDDEN",
      403,
      `Role '${claims.staffRole}' is not permitted for this action. Owner authorization required.`,
    );
  }
  return claims;
}
