/**
 * Registered OIDC audiences per application (ADR-006, docs/27, docs/34).
 * Never issue a single shared token or blanket .bakinfy.com session cookie.
 */
export const AUTH_AUDIENCES = {
  commerceCustomer: "commerce-customer",
  commerceBusiness: "commerce-business",
  adminStaff: "admin-staff",
} as const;

export type AuthAudience = (typeof AUTH_AUDIENCES)[keyof typeof AUTH_AUDIENCES];

/**
 * Host-only session cookie invariants (no Domain=.bakinfy.com).
 */
export const HOST_SESSION_COOKIE_POLICY = {
  httpOnly: true,
  sameSite: "lax" as const,
  secureInProduction: true,
  allowParentDomainCookie: false,
} as const;
