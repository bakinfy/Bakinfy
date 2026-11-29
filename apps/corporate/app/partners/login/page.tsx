"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/partners/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, passcode }),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setError(json.error?.message ?? "Unable to sign in.");
        return;
      }
      router.push("/partners/portal");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-14 sm:py-20">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-cocoa uppercase">
          Approved Outlets &amp; Cafés
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-navy">
          Partner Portal Sign-In
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Only Admin-verified partners can access factory stock ordering and wholesale billing.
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
            <label htmlFor="ptr-login-email" className="block text-sm font-semibold text-navy">
              Partner Email
            </label>
            <input
              id="ptr-login-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shop@example.com"
              className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 text-base text-navy"
            />
          </div>

          <div>
            <label htmlFor="ptr-login-pass" className="block text-sm font-semibold text-navy">
              Partner Passcode
            </label>
            <input
              id="ptr-login-pass"
              type="password"
              autoComplete="current-password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter issued partner passcode"
              className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 text-base text-navy"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bakinfy-pressable mt-2 inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            {loading ? "Signing in…" : "Enter Partner Portal"}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-cocoa">
          New shop or franchise?{" "}
          <Link href="/partners" className="font-semibold text-navy underline">
            Apply here
          </Link>
        </div>
      </div>
    </div>
  );
}
