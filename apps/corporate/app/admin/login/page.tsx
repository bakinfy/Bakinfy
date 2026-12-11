"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  useAdminSession,
  type ClientAdminSession,
} from "../../../lib/use-admin-role";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setSessionData } = useAdminSession();
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setStatusMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/otp/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const payload = (await res.json()) as {
        data?: { message?: string; email?: string };
        error?: { message?: string };
      };

      if (!res.ok) {
        setError(
          payload.error?.message ??
            "This email is not registered as an active BAKINFY staff account.",
        );
        return;
      }

      if (payload.data?.email) {
        setEmail(payload.data.email);
      }
      setOtpSent(true);
      setStatusMessage(
        payload.data?.message ??
          `6-digit Admin verification code sent to ${email.trim()}.`,
      );
    } catch {
      setError("Network error while sending Admin OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: otpCode.trim(),
        }),
      });

      const payload = (await res.json()) as {
        data?: ClientAdminSession;
        error?: { message?: string };
      };

      if (!res.ok) {
        setError(
          payload.error?.message ?? "Invalid or expired 6-digit Email OTP code.",
        );
        return;
      }

      if (payload.data) {
        setSessionData(payload.data);
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while verifying Admin OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-cocoa uppercase">
          BAKINFY Operations · Staff Email OTP
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-navy">
          Admin Sign-In
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Protected Owner &amp; Staff console. Only authorized BAKINFY staff
          emails can receive a 6-digit login OTP.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"
          >
            {error}
          </div>
        ) : null}

        {statusMessage ? (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            {statusMessage}
          </div>
        ) : null}

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="mt-6 flex flex-col gap-4">
            <div>
              <label
                htmlFor="adm-email"
                className="block text-sm font-semibold text-navy"
              >
                Authorized Staff Email
              </label>
              <input
                id="adm-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@bakinfy.com"
                className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy outline-none focus:border-navy"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bakinfy-pressable mt-1 inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {loading ? "Sending 6-Digit OTP…" : "Send Email OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 flex flex-col gap-4">
            <p className="text-xs text-cocoa">
              Signing in as <strong className="text-navy">{email}</strong>.{" "}
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setStatusMessage("");
                  setError("");
                }}
                className="font-semibold text-navy underline"
              >
                Change email
              </button>
            </p>

            <div>
              <label
                htmlFor="adm-otp"
                className="block text-sm font-semibold text-navy"
              >
                6-Digit Email OTP Code
              </label>
              <input
                id="adm-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={8}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.25em] text-navy outline-none focus:border-navy"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.trim().length < 6}
              className="bakinfy-pressable mt-1 inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {loading ? "Verifying OTP…" : "Verify & Open Admin"}
            </button>
          </form>
        )}

        <p className="mt-5 text-xs leading-5 text-cocoa">
          All logins, failed attempts, and role actions are recorded in the
          Admin audit trail.
        </p>
      </div>
    </div>
  );
}
