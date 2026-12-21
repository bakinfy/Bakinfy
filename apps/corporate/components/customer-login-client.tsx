"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon } from "./icons";

function GoogleLogoMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export function CustomerLoginClient({
  supabaseConfigured,
  missingEnvKeys,
  initialError,
  nextPath,
  phoneOtpEnabled = false,
}: {
  supabaseConfigured: boolean;
  missingEnvKeys: readonly string[];
  initialError?: string;
  nextPath: string;
  phoneOtpEnabled?: boolean;
}) {
  const router = useRouter();
  const [authMethod, setAuthMethod] = useState<"phone" | "email">("email");

  const [phone, setPhone] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtpCode, setPhoneOtpCode] = useState("");

  const [email, setEmail] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(initialError ?? "");
  const [statusMessage, setStatusMessage] = useState("");

  const switchMethod = (nextMethod: "phone" | "email") => {
    setAuthMethod(nextMethod);
    setErrorMessage("");
    setStatusMessage("");
  };

  const handleSendPhoneOtp = async (event: FormEvent) => {
    event.preventDefault();
    if (!phone.trim()) return;
    setErrorMessage("");
    setStatusMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer/phone/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      const json = (await res.json()) as {
        data?: { message?: string; phone?: string };
        error?: { message?: string };
      };
      if (!res.ok) {
        setErrorMessage(
          json.error?.message ?? "Unable to send SMS OTP right now.",
        );
        return;
      }
      if (json.data?.phone) setPhone(json.data.phone);
      setPhoneOtpSent(true);
      setStatusMessage(
        json.data?.message ?? `6-digit SMS code sent to ${phone.trim()}.`,
      );
    } catch {
      setErrorMessage("Network error while requesting SMS OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPhoneOtp = async (event: FormEvent) => {
    event.preventDefault();
    if (!phone.trim() || !phoneOtpCode.trim()) return;
    setErrorMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer/phone/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(),
          token: phoneOtpCode.trim(),
        }),
      });
      const json = (await res.json()) as {
        data?: { customer?: { id: string } };
        error?: { message?: string };
      };
      if (!res.ok || !json.data?.customer) {
        setErrorMessage(json.error?.message ?? "Invalid or expired SMS OTP.");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setErrorMessage("Unable to verify SMS OTP right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendEmailOtp = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setErrorMessage("");
    setStatusMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer/otp/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = (await res.json()) as {
        data?: { message?: string };
        error?: { message?: string };
      };
      if (!res.ok) {
        setErrorMessage(
          json.error?.message ?? "Unable to send Email OTP right now.",
        );
        return;
      }
      setEmailOtpSent(true);
      setStatusMessage(
        json.data?.message ?? `6-digit verification code sent to ${email.trim()}.`,
      );
    } catch {
      setErrorMessage("Network error while requesting verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmailOtp = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !emailOtpCode.trim()) return;
    setErrorMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          token: emailOtpCode.trim(),
        }),
      });
      const json = (await res.json()) as {
        data?: { customer?: { id: string } };
        error?: { message?: string };
      };
      if (!res.ok || !json.data?.customer) {
        setErrorMessage(json.error?.message ?? "Invalid or expired OTP code.");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setErrorMessage("Unable to verify OTP code right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-6 flex flex-col gap-5">
      {!supabaseConfigured ? (
        <div className="rounded-xl border border-gold/50 bg-accent/35 p-4 text-xs leading-5 text-navy">
          <p className="font-semibold">
            Supabase Auth awaiting environment keys
          </p>
          <p className="mt-1 text-cocoa">
            Add{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-navy">
              {missingEnvKeys.join(" & ")}
            </code>{" "}
            in Vercel /{" "}
            <code className="rounded bg-surface px-1.5 py-0.5">.env</code> to
            activate live Phone OTP, Email OTP &amp; Google sign-in. Guest
            checkout below works without any sign-in.
          </p>
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
        >
          {errorMessage}
        </div>
      ) : null}

      {statusMessage ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          {statusMessage}
        </div>
      ) : null}

      {/* 1. Continue with Google (Fastest 1-Tap Login — Active Now) */}
      <a
        href={
          supabaseConfigured
            ? `/api/auth/customer/google?next=${encodeURIComponent(nextPath)}`
            : "#google-setup-required"
        }
        aria-disabled={!supabaseConfigured}
        onClick={(e) => {
          if (!supabaseConfigured) {
            e.preventDefault();
            setErrorMessage(
              `Configure ${missingEnvKeys.join(" and ")} in your environment to enable Google Sign-In.`,
            );
          }
        }}
        className={`bakinfy-pressable inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-navy shadow-soft transition-colors ${
          supabaseConfigured
            ? "hover:border-gold hover:bg-surface"
            : "cursor-not-allowed opacity-70"
        }`}
      >
        <GoogleLogoMark />
        <span>Continue with Google</span>
      </a>

      <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.12em] text-cocoa uppercase">
        <span className="h-px flex-1 bg-border" />
        <span>
          {phoneOtpEnabled ? "Or Sign In With OTP" : "Or Sign In With Email OTP"}
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {/* Show method tabs only once SMS Phone OTP is enabled */}
      {phoneOtpEnabled ? (
        <div
          role="tablist"
          aria-label="Sign-in method"
          className="grid grid-cols-2 rounded-xl border border-border bg-background p-1 text-xs font-semibold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={authMethod === "email"}
            onClick={() => switchMethod("email")}
            className={`min-h-10 rounded-lg px-3 transition-colors ${
              authMethod === "email"
                ? "bg-primary text-primary-foreground shadow-soft"
                : "text-cocoa hover:text-navy"
            }`}
          >
            Email (OTP)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authMethod === "phone"}
            onClick={() => switchMethod("phone")}
            className={`min-h-10 rounded-lg px-3 transition-colors ${
              authMethod === "phone"
                ? "bg-primary text-primary-foreground shadow-soft"
                : "text-cocoa hover:text-navy"
            }`}
          >
            Phone Number (OTP)
          </button>
        </div>
      ) : null}

      {/* Phone OTP Form (hidden until NEXT_PUBLIC_ENABLE_PHONE_OTP=true) */}
      {phoneOtpEnabled && authMethod === "phone" ? (
        !phoneOtpSent ? (
          <form onSubmit={handleSendPhoneOtp} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-navy">
              Mobile Number (India +91)
              <div className="flex items-center rounded-lg border border-border bg-background focus-within:border-navy">
                <span className="border-r border-border px-3 py-2.5 text-sm font-semibold text-navy">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  autoComplete="tel-national"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="min-h-11 w-full bg-transparent px-3.5 text-sm text-navy outline-none"
                />
              </div>
            </label>
            <button
              type="submit"
              disabled={submitting || !supabaseConfigured}
              className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? "Sending SMS OTP…" : "Send Mobile OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyPhoneOtp} className="flex flex-col gap-3">
            <p className="text-xs text-cocoa">
              Entering SMS code sent to <strong className="text-navy">{phone}</strong>.{" "}
              <button
                type="button"
                onClick={() => {
                  setPhoneOtpSent(false);
                  setPhoneOtpCode("");
                  setStatusMessage("");
                }}
                className="font-semibold text-navy underline"
              >
                Change number
              </button>
            </p>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-navy">
              6-Digit SMS Verification Code
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={8}
                value={phoneOtpCode}
                onChange={(e) => setPhoneOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="min-h-11 rounded-lg border border-border bg-background px-3.5 text-center font-mono text-lg tracking-[0.25em] text-navy outline-none focus:border-navy"
              />
            </label>
            <button
              type="submit"
              disabled={submitting || phoneOtpCode.trim().length < 4}
              className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-55"
            >
              {submitting ? "Verifying…" : "Verify & Sign In"}
            </button>
          </form>
        )
      ) : /* 2. Email OTP Form */ !emailOtpSent ? (
        <form onSubmit={handleSendEmailOtp} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-navy">
            Email Address
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-h-11 rounded-lg border border-border bg-background px-3.5 text-sm text-navy outline-none focus:border-navy"
            />
          </label>
          <button
            type="submit"
            disabled={submitting || !supabaseConfigured}
            className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-55"
          >
            {submitting ? "Sending Code…" : "Send 6-Digit Email OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyEmailOtp} className="flex flex-col gap-3">
          <p className="text-xs text-cocoa">
            Entering code for <strong className="text-navy">{email}</strong>.{" "}
            <button
              type="button"
              onClick={() => {
                setEmailOtpSent(false);
                setEmailOtpCode("");
                setStatusMessage("");
              }}
              className="font-semibold text-navy underline"
            >
              Change email
            </button>
          </p>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-navy">
            6-Digit Email Verification Code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={8}
              value={emailOtpCode}
              onChange={(e) => setEmailOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="min-h-11 rounded-lg border border-border bg-background px-3.5 text-center font-mono text-lg tracking-[0.25em] text-navy outline-none focus:border-navy"
            />
          </label>
          <button
            type="submit"
            disabled={submitting || emailOtpCode.trim().length < 6}
            className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-55"
          >
            {submitting ? "Verifying…" : "Verify & Sign In"}
          </button>
        </form>
      )}

      {/* Optional Guest Checkout */}
      <div className="border-t border-border pt-5 flex flex-col gap-3">
        <p className="text-xs text-cocoa">
          Want to order immediately without an account?
        </p>
        <Link
          href="/checkout"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-navy bg-surface px-5 py-2.5 text-sm font-semibold text-navy hover:bg-navy hover:text-ivory"
        >
          <span>Continue with Guest Checkout</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </div>
  );
}
