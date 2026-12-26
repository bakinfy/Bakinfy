import crypto from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/**
 * Hashes a passcode with per-user 16-byte random salt via Node scrypt.
 * Format: scrypt:<saltHex>:<derivedKeyHex>
 */
export function hashPasscode(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function isHashedPasscode(stored: string): boolean {
  return stored.startsWith("scrypt:");
}

/**
 * Timing-safe passcode verification. Supports migrating legacy dev strings locally.
 */
export function verifyPasscode(plain: string, stored: string): boolean {
  if (!stored) return false;
  if (stored.startsWith("scrypt:")) {
    const parts = stored.split(":");
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    if (!salt || !expectedHex) return false;
    const actualBuf = crypto.scryptSync(plain, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    return (
      actualBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(actualBuf, expectedBuf)
    );
  }

  // Legacy unhashed entry (migrated immediately on login/hydration)
  const actualBuf = Buffer.from(plain, "utf8");
  const expectedBuf = Buffer.from(stored, "utf8");
  return (
    actualBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(actualBuf, expectedBuf)
  );
}

function decodeBase32(base32: string): Buffer {
  const cleaned = base32.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const ch of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/**
 * Generates an RFC 6238 6-digit TOTP token for a given Base32 secret and time step.
 */
export function generateTotpCode(
  base32Secret: string,
  timestampMs = Date.now(),
  stepSeconds = 30,
): string {
  const counter = Math.floor(timestampMs / 1000 / stepSeconds);
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const key = decodeBase32(base32Secret);
  const hmac = crypto.createHmac("sha1", key).update(msg).digest();
  const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
  const binary =
    (((hmac[offset] ?? 0) & 0x7f) << 24) |
    (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
    (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
    ((hmac[offset + 3] ?? 0) & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

const usedTotpWindows = new Map<string, number>();

/**
 * Verifies Admin 6-digit MFA code.
 * - Production: MUST use RFC 6238 TOTP from ADMIN_TOTP_SECRET (blocks replay & rejects static dev codes).
 * - Non-production: Uses ADMIN_TOTP_SECRET if set, else falls back to ADMIN_MFA_DEV_CODE for local testing.
 */
export function verifyAdminMfaCode(actorKey: string, submittedCode: string): boolean {
  const code = submittedCode.trim();
  if (!/^\d{6}$/.test(code)) return false;

  const isProd = process.env.NODE_ENV === "production";
  const totpSecret = process.env.ADMIN_TOTP_SECRET?.trim();

  if (totpSecret && totpSecret.length >= 16) {
    const now = Date.now();
    for (const offsetSteps of [-1, 0, 1]) {
      const stepTime = now + offsetSteps * 30_000;
      const stepBucket = Math.floor(stepTime / 30_000);
      const expected = generateTotpCode(totpSecret, stepTime);
      const expectedBuf = Buffer.from(expected, "utf8");
      const actualBuf = Buffer.from(code, "utf8");
      if (
        expectedBuf.length === actualBuf.length &&
        crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        const replayKey = `${actorKey}:${stepBucket}:${code}`;
        if (usedTotpWindows.has(replayKey)) {
          return false;
        }
        usedTotpWindows.set(replayKey, Date.now());
        if (usedTotpWindows.size > 500) {
          const oldest = usedTotpWindows.keys().next().value;
          if (oldest) usedTotpWindows.delete(oldest);
        }
        return true;
      }
    }
    return false;
  }

  // Static dev MFA code is strictly forbidden in production
  if (isProd) {
    return false;
  }

  const devCode = process.env.ADMIN_MFA_DEV_CODE ?? "123456";
  const expectedBuf = Buffer.from(devCode, "utf8");
  const actualBuf = Buffer.from(code, "utf8");
  return (
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf)
  );
}

export function exportUsedTotpWindows(): Record<string, number> {
  const cutoff = Date.now() - 120_000;
  const out: Record<string, number> = {};
  for (const [k, v] of usedTotpWindows.entries()) {
    if (v >= cutoff) out[k] = v;
    else usedTotpWindows.delete(k);
  }
  return out;
}

export function importUsedTotpWindows(entries: Record<string, number> | undefined): void {
  if (!entries || typeof entries !== "object") return;
  const cutoff = Date.now() - 120_000;
  for (const [k, v] of Object.entries(entries)) {
    if (typeof v === "number" && v >= cutoff) {
      usedTotpWindows.set(k, v);
    }
  }
}

export interface LockoutRecord {
  failures: number;
  lockedUntilMs: number;
}

/**
 * In-memory per-account brute-force protector (5 failed attempts -> 15 min lockout).
 */
export class LoginAttemptGuard {
  private readonly records = new Map<string, LockoutRecord>();

  constructor(
    private readonly maxFailures = 5,
    private readonly lockoutMs = 15 * 60 * 1000,
  ) {}

  assertNotLocked(key: string): { locked: boolean; retryAfterMinutes: number } {
    const entry = this.records.get(key.toLowerCase());
    if (!entry) return { locked: false, retryAfterMinutes: 0 };
    const now = Date.now();
    if (entry.lockedUntilMs > now) {
      return {
        locked: true,
        retryAfterMinutes: Math.max(
          1,
          Math.ceil((entry.lockedUntilMs - now) / 60_000),
        ),
      };
    }
    if (entry.lockedUntilMs > 0 && entry.lockedUntilMs <= now) {
      this.records.delete(key.toLowerCase());
    }
    return { locked: false, retryAfterMinutes: 0 };
  }

  recordFailure(key: string): { lockedNow: boolean; failures: number } {
    const norm = key.toLowerCase();
    const current = this.records.get(norm) ?? { failures: 0, lockedUntilMs: 0 };
    const nextFailures = current.failures + 1;
    const lockedNow = nextFailures >= this.maxFailures;
    this.records.set(norm, {
      failures: nextFailures,
      lockedUntilMs: lockedNow ? Date.now() + this.lockoutMs : 0,
    });
    return { lockedNow, failures: nextFailures };
  }

  clear(key: string): void {
    this.records.delete(key.toLowerCase());
  }

  exportRecords(): Record<string, LockoutRecord> {
    const now = Date.now();
    const out: Record<string, LockoutRecord> = {};
    for (const [key, rec] of this.records.entries()) {
      if (rec.lockedUntilMs === 0 || rec.lockedUntilMs > now) {
        out[key] = { ...rec };
      } else {
        this.records.delete(key);
      }
    }
    return out;
  }

  importRecords(entries: Record<string, LockoutRecord> | undefined): void {
    if (!entries || typeof entries !== "object") return;
    const now = Date.now();
    for (const [key, rec] of Object.entries(entries)) {
      if (
        rec &&
        typeof rec.failures === "number" &&
        typeof rec.lockedUntilMs === "number" &&
        (rec.lockedUntilMs === 0 || rec.lockedUntilMs > now)
      ) {
        const existing = this.records.get(key);
        if (!existing || rec.failures >= existing.failures || rec.lockedUntilMs > existing.lockedUntilMs) {
          this.records.set(key, {
            failures: rec.failures,
            lockedUntilMs: rec.lockedUntilMs,
          });
        }
      }
    }
  }
}
