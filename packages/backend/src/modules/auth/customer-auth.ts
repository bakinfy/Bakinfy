import crypto from "node:crypto";
import { z } from "zod";
import { CheckoutDomainError } from "../checkout/checkout.service.js";

export type CustomerAuthProvider = "phone" | "email" | "google";

export interface CustomerSessionClaims {
  sub: string;
  email?: string;
  phone?: string;
  name: string;
  provider: CustomerAuthProvider;
  role: "customer";
  aud: "commerce-customer";
  jti?: string;
  exp: number;
}

export interface SupabaseAuthPublicStatus {
  supabaseConfigured: boolean;
  providers: {
    phone: boolean;
    google: boolean;
    emailOtp: boolean;
  };
  missingEnvKeys: string[];
}

function getCustomerSigningSecret(): string {
  const configured = process.env.AUTH_CUSTOMER_SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SECURITY MISCONFIGURATION: AUTH_CUSTOMER_SESSION_SECRET (32+ chars) is required in production.",
    );
  }
  return configured || "bakinfy_customer_local_dev_secret_not_for_production";
}

export function normalizePhoneE164(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s().-]/g, "");
  if (!cleaned) return null;
  if (/^\+[1-9]\d{9,14}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }
  if (/^0[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned.slice(1)}`;
  }
  if (/^91[6-9]\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  return null;
}

export function signCustomerSessionToken(
  claims: Omit<CustomerSessionClaims, "role" | "aud" | "exp">,
  ttlSeconds = 60 * 60 * 24 * 14,
): string {
  const email = claims.email?.trim().toLowerCase() || undefined;
  const phone = claims.phone
    ? normalizePhoneE164(claims.phone) ?? claims.phone.trim()
    : undefined;
  const payload: CustomerSessionClaims = {
    ...claims,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    role: "customer",
    aud: "commerce-customer",
    jti: claims.jti ?? crypto.randomBytes(16).toString("hex"),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getCustomerSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyCustomerSessionToken(
  token: string | undefined,
): CustomerSessionClaims | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getCustomerSigningSecret())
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
    ) as CustomerSessionClaims;
    const hasIdentity = Boolean(
      (typeof parsed.email === "string" && parsed.email) ||
        (typeof parsed.phone === "string" && parsed.phone),
    );
    if (
      parsed.role !== "customer" ||
      parsed.aud !== "commerce-customer" ||
      !hasIdentity ||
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

export function requireCustomerClaims(
  token: string | undefined,
): CustomerSessionClaims {
  const claims = verifyCustomerSessionToken(token);
  if (!claims) {
    throw new CheckoutDomainError(
      "UNAUTHENTICATED",
      401,
      "Please sign in to access your BAKINFY account.",
    );
  }
  return claims;
}

export function getSupabaseAuthConfig(): {
  url: string;
  anonKey: string;
} | null {
  const url = (
    process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  )
    ?.trim()
    .replace(/\/+$/, "");
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !anonKey) {
    return null;
  }
  return { url, anonKey };
}

export function getSupabaseCustomerAuthStatus(): SupabaseAuthPublicStatus {
  const urlPresent = Boolean(
    (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim(),
  );
  const anonKeyPresent = Boolean(
    (
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY
    )?.trim(),
  );
  const missingEnvKeys: string[] = [];
  if (!urlPresent) missingEnvKeys.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!anonKeyPresent) missingEnvKeys.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const supabaseConfigured = urlPresent && anonKeyPresent;

  return {
    supabaseConfigured,
    providers: {
      phone: supabaseConfigured,
      google: supabaseConfigured,
      emailOtp: supabaseConfigured,
    },
    missingEnvKeys,
  };
}

function requireSupabaseConfig(): { url: string; anonKey: string } {
  const cfg = getSupabaseAuthConfig();
  if (!cfg) {
    throw new CheckoutDomainError(
      "CONFLICT",
      503,
      "Supabase Auth is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return cfg;
}

export function createGooglePkceAuthorizationUrl(callbackUrl: string): {
  authorizeUrl: string;
  codeVerifier: string;
  stateNonce: string;
} {
  const { url } = requireSupabaseConfig();
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  const stateNonce = crypto.randomBytes(16).toString("hex");

  // Carry app CSRF state on redirect_to so it round-trips without colliding with Supabase's internal OAuth state
  const callbackWithState = new URL(callbackUrl);
  callbackWithState.searchParams.set("state", stateNonce);

  const authorize = new URL(`${url}/auth/v1/authorize`);
  authorize.searchParams.set("provider", "google");
  authorize.searchParams.set("redirect_to", callbackWithState.toString());
  authorize.searchParams.set("code_challenge", codeChallenge);
  authorize.searchParams.set("code_challenge_method", "s256");

  return {
    authorizeUrl: authorize.toString(),
    codeVerifier,
    stateNonce,
  };
}

interface SupabaseAuthUserResponse {
  user?: {
    id?: string;
    email?: string;
    phone?: string;
    user_metadata?: {
      full_name?: string;
      name?: string;
    };
  };
  error_description?: string;
  msg?: string;
  error?: string;
}

async function postSupabaseAuthJson(
  endpointPath: string,
  payload: Record<string, unknown>,
  fallbackErrorMessage: string,
): Promise<SupabaseAuthUserResponse> {
  const { url, anonKey } = requireSupabaseConfig();
  const res = await fetch(`${url}${endpointPath}`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  const json = (await res.json().catch(() => ({}))) as SupabaseAuthUserResponse;
  if (!res.ok) {
    throw new CheckoutDomainError(
      res.status === 401
        ? "UNAUTHENTICATED"
        : res.status >= 400 && res.status < 500
          ? "VALIDATION_ERROR"
          : "CONFLICT",
      res.status >= 400 && res.status < 500 ? res.status : 502,
      json.error_description ?? json.msg ?? fallbackErrorMessage,
    );
  }
  return json;
}

function extractCustomerFromSupabaseResponse(
  json: SupabaseAuthUserResponse,
  provider: CustomerAuthProvider,
): {
  sub: string;
  email?: string;
  phone?: string;
  name: string;
  provider: CustomerAuthProvider;
} {
  const user = json.user;
  const email = user?.email?.trim().toLowerCase() || undefined;
  const phone = user?.phone ? normalizePhoneE164(user.phone) ?? user.phone : undefined;
  if (!user?.id || (!email && !phone)) {
    throw new CheckoutDomainError(
      "UNAUTHENTICATED",
      401,
      json.error_description ??
        json.msg ??
        json.error ??
        "Supabase did not return a verified phone number or email.",
    );
  }
  const fallbackName = email ? email.split("@")[0]! : phone!;
  const name = (
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    fallbackName
  ).trim();
  return {
    sub: user.id,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    name: name || fallbackName,
    provider,
  };
}

export async function exchangeSupabasePkceCode(
  code: string,
  codeVerifier: string,
) {
  const json = await postSupabaseAuthJson(
    "/auth/v1/token?grant_type=pkce",
    { auth_code: code, code_verifier: codeVerifier },
    "Google sign-in verification failed.",
  );
  return extractCustomerFromSupabaseResponse(json, "google");
}

export async function sendSupabasePhoneOtp(rawPhone: string): Promise<string> {
  const normalizedPhone = normalizePhoneE164(rawPhone);
  if (!normalizedPhone) {
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      400,
      "Enter a valid 10-digit Indian mobile number (e.g. 9876543210).",
    );
  }
  await postSupabaseAuthJson(
    "/auth/v1/otp",
    { phone: normalizedPhone, create_user: true },
    "Unable to send SMS OTP right now.",
  );
  return normalizedPhone;
}

export async function verifySupabasePhoneOtp(
  rawPhone: string,
  rawToken: string,
) {
  const normalizedPhone = normalizePhoneE164(rawPhone);
  if (!normalizedPhone) {
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      400,
      "Enter a valid 10-digit Indian mobile number.",
    );
  }
  const tokenParsed = z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "Enter the OTP code sent to your mobile number")
    .safeParse(rawToken);
  if (!tokenParsed.success) {
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      400,
      tokenParsed.error.issues[0]?.message ?? "Valid SMS OTP code is required.",
    );
  }
  const json = await postSupabaseAuthJson(
    "/auth/v1/verify",
    { type: "sms", phone: normalizedPhone, token: tokenParsed.data },
    "Invalid or expired SMS OTP code. Please try again.",
  );
  return extractCustomerFromSupabaseResponse(json, "phone");
}

export async function sendSupabaseEmailOtp(rawEmail: string): Promise<void> {
  const parsedEmail = z.string().trim().email().max(254).safeParse(rawEmail);
  if (!parsedEmail.success) {
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      400,
      "Please enter a valid email address.",
    );
  }
  await postSupabaseAuthJson(
    "/auth/v1/otp",
    { email: parsedEmail.data.toLowerCase(), create_user: true },
    "Unable to send verification OTP right now.",
  );
}

export async function verifySupabaseEmailOtp(
  rawEmail: string,
  rawToken: string,
) {
  const schema = z.object({
    email: z.string().trim().email().max(254),
    token: z
      .string()
      .trim()
      .regex(/^\d{6,8}$/, "Enter the 6-digit OTP code from your email"),
  });
  const parsed = schema.safeParse({ email: rawEmail, token: rawToken });
  if (!parsed.success) {
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      400,
      parsed.error.issues[0]?.message ?? "Valid email and OTP code are required.",
    );
  }
  const json = await postSupabaseAuthJson(
    "/auth/v1/verify",
    {
      type: "email",
      email: parsed.data.email.toLowerCase(),
      token: parsed.data.token,
    },
    "Invalid or expired OTP code. Please try again.",
  );
  return extractCustomerFromSupabaseResponse(json, "email");
}
