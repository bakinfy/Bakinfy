import crypto from "node:crypto";
import { CheckoutDomainError } from "../checkout/checkout.service.js";

export interface PartnerSessionClaims {
  sub: string;
  partnerId: string;
  email: string;
  shopName: string;
  role: "partner";
  tv?: number;
  exp: number;
}

function getPartnerSigningSecret(): string {
  const configured = process.env.AUTH_PARTNER_SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SECURITY MISCONFIGURATION: AUTH_PARTNER_SESSION_SECRET (32+ chars) is required in production.",
    );
  }
  return (
    configured || "bakinfy_partner_local_dev_secret_not_for_production"
  );
}

export function signPartnerSessionToken(
  claims: Omit<PartnerSessionClaims, "exp">,
  ttlSeconds = 60 * 60 * 12,
): string {
  const payload: PartnerSessionClaims = {
    ...claims,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getPartnerSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyPartnerSessionToken(
  token: string | undefined,
): PartnerSessionClaims | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getPartnerSigningSecret())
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
    ) as PartnerSessionClaims;
    if (
      parsed.role !== "partner" ||
      typeof parsed.partnerId !== "string" ||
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

export function requirePartnerClaims(
  token: string | undefined,
): PartnerSessionClaims {
  const claims = verifyPartnerSessionToken(token);
  if (!claims) {
    throw new CheckoutDomainError(
      "UNAUTHENTICATED",
      401,
      "Valid approved Partner session is required",
    );
  }
  return claims;
}
