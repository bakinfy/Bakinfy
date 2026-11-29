"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, passcode, totpCode }),
      });

      const payload = (await res.json()) as {
        error?: { message?: string };
      };

      if (!res.ok) {
        setError(payload.error?.message ?? "Invalid staff credentials or MFA code.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-cocoa uppercase">
          BAKINFY Operations · AAL2 MFA
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-navy">
          Staff Sign-In
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Protected Owner &amp; Staff console. All logins, role actions, and failed attempts are logged.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-caramel/40 bg-background p-3 text-sm text-cocoa"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="adm-email" className="block text-sm font-semibold text-navy">
              Staff Email
            </label>
            <input
              id="adm-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@bakinfy.com"
              className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
            />
          </div>

          <div>
            <label htmlFor="adm-pass" className="block text-sm font-semibold text-navy">
              Passcode
            </label>
            <input
              id="adm-pass"
              type="password"
              autoComplete="current-password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter staff passcode"
              className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
            />
          </div>

          <div>
            <label htmlFor="adm-totp" className="block text-sm font-semibold text-navy">
              6-Digit Authenticator Code (MFA)
            </label>
            <input
              id="adm-totp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="\d{6}"
              required
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="6-digit TOTP code"
              className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 font-mono text-base text-navy"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bakinfy-pressable mt-2 inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground disabled:opacity-60"
          >
            {loading ? "Verifying AAL2…" : "Sign In to Admin"}
          </button>
        </form>

        <p className="mt-5 rounded-lg bg-background p-3 text-xs leading-5 text-cocoa">
          5 failed attempts trigger an automatic 15-minute security lockout. Set{" "}
          <span className="font-mono text-navy">ADMIN_TOTP_SECRET</span> for Google Authenticator / Authy in production.
        </p>
      </div>
    </div>
  );
}
