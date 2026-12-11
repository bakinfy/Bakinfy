"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { STAFF_ROLE_LABELS, useAdminSession } from "../lib/use-admin-role";

const ADMIN_NAV_LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/control", label: "Control & Audit" },
  { href: "/admin/products", label: "Menu & Media" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/content", label: "Homepage & Hero" },
  { href: "/admin/orders", label: "Orders & Kitchen" },
  { href: "/admin/coupons", label: "Coupons & Alerts" },
  { href: "/admin/partners", label: "Partners & Factory" },
  { href: "/admin/quotes", label: "Custom Quotes" },
  { href: "/admin/delivery", label: "Delivery & Slots" },
  { href: "/admin/locations", label: "Locations" },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const { session, authState, clearSession } = useAdminSession();

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    clearSession();
    router.push("/admin/login");
    router.refresh();
  };

  if (authState !== "authenticated" || !session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-6 text-center">
        <p className="text-sm font-medium text-cocoa">
          {authState === "unauthenticated"
            ? "Redirecting to secure Admin sign-in…"
            : "Verifying Admin AAL2 session…"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground lg:flex-row">
      {/* Mobile / 320px Top Bar */}
      <header className="flex items-center justify-between border-b border-border bg-navy px-4 py-3 text-ivory lg:hidden">
        <Link href="/admin/dashboard" className="font-display text-2xl font-semibold text-ivory">
          BAKINFY <span className="text-sm font-normal text-gold">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setNavOpen((prev) => !prev)}
          aria-expanded={navOpen}
          className="inline-flex min-h-11 items-center rounded-md border border-white/25 px-3 text-xs font-semibold text-ivory"
        >
          {navOpen ? "Close" : "Menu"}
        </button>
      </header>

      {/* Collapsible Navigation (320px mobile drawer + desktop sidebar) */}
      <aside
        className={`${
          navOpen ? "block" : "hidden"
        } w-full shrink-0 border-b border-border bg-navy p-5 text-ivory lg:block lg:w-64 lg:border-b-0 lg:border-r`}
      >
        <div className="hidden lg:block">
          <Link href="/admin/dashboard" className="font-display text-3xl font-semibold text-ivory">
            BAKINFY
          </Link>
          <p className="mt-1 text-xs font-medium tracking-[0.12em] text-gold uppercase">
            Operations Console
          </p>
        </div>

        {session ? (
          <div className="mt-4 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-ivory">{session.name}</p>
            <p className="truncate text-[11px] text-ivory/75">{session.email}</p>
            <span
              className={`mt-1.5 inline-block rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase ${
                session.staffRole === "owner"
                  ? "bg-gold text-navy"
                  : "border border-white/25 text-ivory"
              }`}
            >
              {STAFF_ROLE_LABELS[session.staffRole]}
            </span>
          </div>
        ) : null}

        <nav aria-label="Admin navigation" className="mt-4 flex flex-col gap-1 lg:mt-8">
          {ADMIN_NAV_LINKS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.href !== "/admin/dashboard" ? true : undefined}
                onClick={() => setNavOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-gold font-semibold text-navy"
                    : "text-ivory/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-4">
          <Link
            href="/"
            className="flex min-h-11 w-full items-center justify-center rounded-lg border border-gold/45 bg-white/5 px-3 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-navy"
          >
            View Live Website →
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center justify-center rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold text-ivory hover:border-gold hover:text-gold"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
