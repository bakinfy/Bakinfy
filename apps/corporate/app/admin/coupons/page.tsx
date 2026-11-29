"use client";

import { useEffect, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import { useAdminSession } from "../../../lib/use-admin-role";

interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: "percent" | "flat_paise";
  discountValue: number;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

interface NotificationLog {
  id: string;
  channel: "email" | "whatsapp";
  eventType: "order_paid" | "quote_updated";
  referenceCode: string;
  recipientMasked: string;
  status: "sent" | "skipped_unconfigured" | "failed";
  detail: string;
  createdAt: string;
}

interface NotificationChannelStatus {
  emailConfigured: boolean;
  emailProvider: string;
  whatsappConfigured: boolean;
  whatsappProvider: string;
  recentLogs: NotificationLog[];
}

export default function AdminCouponsPage() {
  const { isOwner, staffRole } = useAdminSession();
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [notifStatus, setNotifStatus] =
    useState<NotificationChannelStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  // Create form state
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat_paise">(
    "percent",
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [maxDiscountRupees, setMaxDiscountRupees] = useState("");
  const [minOrderRupees, setMinOrderRupees] = useState("0");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);

  const canManageCoupons =
    isOwner || staffRole === "accounts" || staffRole === "catalog_content";

  const loadAll = async () => {
    const [cpnRes, ntfRes] = await Promise.all([
      fetch("/api/admin/coupons", { cache: "no-store" }),
      fetch("/api/admin/notifications", { cache: "no-store" }),
    ]);
    if (cpnRes.ok) {
      const json = (await cpnRes.json()) as {
        data?: { coupons?: AdminCoupon[] };
      };
      setCoupons(json.data?.coupons ?? []);
    }
    if (ntfRes.ok) {
      const json = (await ntfRes.json()) as {
        data?: NotificationChannelStatus;
      };
      setNotifStatus(json.data ?? null);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/coupons", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch("/api/admin/notifications", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
    ])
      .then(([cpnJson, ntfJson]) => {
        if (!active) return;
        const c = (cpnJson as { data?: { coupons?: AdminCoupon[] } } | null)
          ?.data?.coupons;
        const n = (ntfJson as { data?: NotificationChannelStatus } | null)
          ?.data;
        if (c) setCoupons(c);
        if (n) setNotifStatus(n);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    setCreating(true);
    try {
      const numericVal = Number(discountValue) || 0;
      const payload = {
        code: code.trim().toUpperCase(),
        description: description.trim(),
        discountType,
        discountValue:
          discountType === "percent" ? numericVal : Math.round(numericVal * 100),
        maxDiscountPaise:
          discountType === "percent" && maxDiscountRupees.trim()
            ? Math.round((Number(maxDiscountRupees) || 0) * 100)
            : null,
        minOrderPaise: Math.max(0, Math.round((Number(minOrderRupees) || 0) * 100)),
        usageLimit: usageLimit.trim() ? Number(usageLimit) || 1 : null,
        expiresAt: expiresAt.trim()
          ? new Date(`${expiresAt.trim()}T23:59:59+05:30`).toISOString()
          : null,
      };
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setStatusMsg(json.error?.message ?? "Could not create promo code.");
        return;
      }
      setCode("");
      setDescription("");
      setMaxDiscountRupees("");
      setUsageLimit("");
      setExpiresAt("");
      setStatusMsg(`Created promo code ${payload.code}.`);
      await loadAll();
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (coupon: AdminCoupon) => {
    const res = await fetch(
      `/api/admin/coupons/${encodeURIComponent(coupon.id)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      },
    );
    if (res.ok) {
      setStatusMsg(
        `${coupon.code} ${!coupon.isActive ? "activated" : "paused"}.`,
      );
      await loadAll();
    }
  };

  const deleteCoupon = async (coupon: AdminCoupon) => {
    const res = await fetch(
      `/api/admin/coupons/${encodeURIComponent(coupon.id)}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      setStatusMsg(`Deleted promo code ${coupon.code}.`);
      await loadAll();
    } else {
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      setStatusMsg(json?.error?.message ?? "Only Founder (Owner) can delete coupons.");
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Promo Coupons &amp; Automated Alerts
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Create promo codes for Meta/Instagram campaigns and inspect Resend Email &amp; WhatsApp Cloud API receipt delivery logs.
        </p>
      </header>

      {statusMsg ? (
        <p
          role="status"
          className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy"
        >
          {statusMsg}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-6 text-sm text-cocoa">Loading coupons &amp; alert logs…</p>
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {/* Create Promo Code */}
          {canManageCoupons ? (
            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-display text-2xl font-medium text-navy">
                Create Promo Coupon
              </h2>
              <form
                onSubmit={handleCreate}
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Coupon Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. FIRST10"
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs uppercase text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Discount Type
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(
                        e.target.value as "percent" | "flat_paise",
                      )
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  >
                    <option value="percent">Percentage (% off)</option>
                    <option value="flat_paise">Flat Amount (₹ off)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    {discountType === "percent"
                      ? "Discount (%) *"
                      : "Discount (₹) *"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={discountType === "percent" ? 80 : 10000}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Min Order Subtotal (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minOrderRupees}
                    onChange={(e) => setMinOrderRupees(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Max Discount Cap (₹, optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    disabled={discountType !== "percent"}
                    value={maxDiscountRupees}
                    onChange={(e) => setMaxDiscountRupees(e.target.value)}
                    placeholder="Optional cap"
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Usage Limit (optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="Unlimited if blank"
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Expiry Date (optional)
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Note / Campaign Name
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Instagram Reel launch offer"
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <button
                    type="submit"
                    disabled={creating}
                    className="bakinfy-pressable inline-flex min-h-10 items-center rounded-lg bg-primary px-6 text-xs font-semibold text-primary-foreground"
                  >
                    {creating ? "Saving…" : "Create Promo Coupon"}
                  </button>
                </div>
              </form>
            </section>
          ) : null}

          {/* Existing Promo Codes */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Active &amp; Past Coupons ({coupons.length})
            </h2>
            {coupons.length === 0 ? (
              <p className="mt-3 text-xs text-cocoa">
                No coupons created yet. Add one above (e.g. FIRST10) whenever you run an offer.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {coupons.map((c) => (
                  <article
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-navy">
                          {c.code}
                        </span>
                        <span className="rounded bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-navy">
                          {c.discountType === "percent"
                            ? `${c.discountValue}% off${c.maxDiscountPaise ? ` (up to ${formatInrFromPaise(c.maxDiscountPaise)})` : ""}`
                            : `${formatInrFromPaise(c.discountValue)} off`}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                            c.isActive
                              ? "bg-navy text-ivory"
                              : "border border-border bg-surface text-cocoa"
                          }`}
                        >
                          {c.isActive ? "Active" : "Paused"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-cocoa">
                        {c.description || "Storefront promo"} · Min:{" "}
                        {formatInrFromPaise(c.minOrderPaise)} · Redeemed:{" "}
                        {c.usedCount}
                        {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                        {c.expiresAt
                          ? ` · Expires ${new Date(c.expiresAt).toLocaleDateString("en-IN")}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {canManageCoupons ? (
                        <button
                          type="button"
                          onClick={() => toggleActive(c)}
                          className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
                        >
                          {c.isActive ? "Pause" : "Activate"}
                        </button>
                      ) : null}
                      {isOwner ? (
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c)}
                          className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-cocoa hover:text-navy"
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Automated Email & WhatsApp Receipt Channels */}
          {notifStatus ? (
            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-display text-2xl font-medium text-navy">
                Automated Email &amp; WhatsApp Receipts
              </h2>
              <p className="mt-1 text-xs text-cocoa">
                Fires automatically on paid Razorpay orders (with Order &amp; PDF Invoice links) and Custom Cake quote updates.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs font-semibold text-cocoa uppercase">
                    Email Provider ({notifStatus.emailProvider})
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {notifStatus.emailConfigured
                      ? "Connected (RESEND_API_KEY active)"
                      : "Waiting for RESEND_API_KEY in Vercel"}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs font-semibold text-cocoa uppercase">
                    WhatsApp ({notifStatus.whatsappProvider})
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {notifStatus.whatsappConfigured
                      ? "Connected (WhatsApp Cloud API active)"
                      : "Waiting for WHATSAPP_ACCESS_TOKEN & PHONE_NUMBER_ID in Vercel"}
                  </p>
                </div>
              </div>

              <h3 className="mt-5 text-xs font-semibold tracking-[0.1em] text-cocoa uppercase">
                Recent Dispatch History ({notifStatus.recentLogs.length})
              </h3>
              {notifStatus.recentLogs.length === 0 ? (
                <p className="mt-2 text-xs text-cocoa">
                  No automated notifications triggered yet.
                </p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {notifStatus.recentLogs.map((log) => (
                    <li
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-mono font-semibold text-navy">
                        {log.channel.toUpperCase()} · {log.referenceCode} →{" "}
                        {log.recipientMasked}
                      </span>
                      <span className="text-cocoa">{log.detail}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          log.status === "sent"
                            ? "bg-navy text-ivory"
                            : "border border-border bg-surface text-cocoa"
                        }`}
                      >
                        {log.status.replace(/_/g, " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}
        </div>
      )}
    </AdminShell>
  );
}
