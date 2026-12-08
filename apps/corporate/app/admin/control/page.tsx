"use client";

import { useEffect, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import {
  STAFF_ROLE_LABELS,
  type ClientAdminStaffRole,
} from "../../../lib/use-admin-role";

interface ControlTowerPayload {
  currentUser: {
    email: string;
    name: string;
    staffRole: ClientAdminStaffRole;
  };
  fraudSignals: {
    totalRedFlags: number;
    unconfirmedDispatches: {
      referenceCode: string;
      shopName: string;
      dispatchStatus: string;
      expectedBillPaise: number;
    }[];
    unpaidDeliveredOrders: {
      referenceCode: string;
      shopName: string;
      amountPaise: number;
    }[];
    highWastageLogs: {
      id: string;
      shopName: string;
      dateLabel: string;
      wastageUnits: number;
      soldUnits: number;
    }[];
    cancelledCustomerOrders: {
      publicReference: string;
      customerName: string;
      totalPaise: number;
    }[];
  };
  pendingRequestsCount: number;
  approvalRequests: {
    id: string;
    requestedByEmail: string;
    requestedByRole: ClientAdminStaffRole;
    entityType: string;
    targetKey: string;
    targetLabel: string;
    reason: string;
    status: "pending" | "approved" | "rejected";
    createdAt: string;
    resolvedByEmail: string | null;
  }[];
  auditLogs: {
    id: string;
    timestamp: string;
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    severity: "info" | "warning" | "critical";
    summary: string;
    beforeSummary?: string | null;
    afterSummary?: string | null;
  }[];
  archiveVault: {
    id: string;
    entityType: string;
    entityKey: string;
    title: string;
    deletedByEmail: string;
    deletedByRole: string;
    reason: string;
    deletedAt: string;
    restoredAt: string | null;
  }[];
  staffAccounts: {
    id: string;
    name: string;
    email: string;
    staffRole: ClientAdminStaffRole;
    isActive: boolean;
    createdAt: string;
    lastLoginAt: string | null;
  }[];
}

export default function AdminControlTowerPage() {
  const [data, setData] = useState<ControlTowerPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [severityFilter, setSeverityFilter] = useState<
    "all" | "critical" | "warning" | "info"
  >("all");

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<ClientAdminStaffRole>("kitchen_dispatch");
  const [newPasscode, setNewPasscode] = useState("");

  const [invTradeName, setInvTradeName] = useState("BAKINFY");
  const [invLegalName, setInvLegalName] = useState("BAKINFY Artisan Bakery (Varanasi)");
  const [invAddress, setInvAddress] = useState("Varanasi, Uttar Pradesh, India");
  const [invGstin, setInvGstin] = useState("TBD");
  const [invFssai, setInvFssai] = useState("TBD");
  const [invPrefix, setInvPrefix] = useState("INV-BKF");
  const [invGstPct, setInvGstPct] = useState("0");

  const loadControl = async () => {
    const [res, invRes] = await Promise.all([
      fetch("/api/admin/control", { cache: "no-store" }),
      fetch("/api/admin/invoice-profile", { cache: "no-store" }),
    ]);
    if (res.ok) {
      const json = (await res.json()) as { data: ControlTowerPayload };
      setData(json.data);
    }
    if (invRes.ok) {
      const invJson = (await invRes.json()) as {
        data?: {
          invoiceProfile?: {
            tradeName: string;
            legalName: string;
            addressLine: string;
            gstin: string;
            fssai: string;
            invoicePrefix: string;
            gstPercent: number;
          };
        };
      };
      const p = invJson.data?.invoiceProfile;
      if (p) {
        setInvTradeName(p.tradeName);
        setInvLegalName(p.legalName);
        setInvAddress(p.addressLine);
        setInvGstin(p.gstin);
        setInvFssai(p.fssai);
        setInvPrefix(p.invoicePrefix);
        setInvGstPct(String(p.gstPercent));
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/control", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch("/api/admin/invoice-profile", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null,
      ),
    ]).then(([json, invJson]: [
      { data?: ControlTowerPayload } | null,
      {
        data?: {
          invoiceProfile?: {
            tradeName: string;
            legalName: string;
            addressLine: string;
            gstin: string;
            fssai: string;
            invoicePrefix: string;
            gstPercent: number;
          };
        };
      } | null,
    ]) => {
      if (!active) return;
      if (json?.data) setData(json.data);
      const p = invJson?.data?.invoiceProfile;
      if (p) {
        setInvTradeName(p.tradeName);
        setInvLegalName(p.legalName);
        setInvAddress(p.addressLine);
        setInvGstin(p.gstin);
        setInvFssai(p.fssai);
        setInvPrefix(p.invoicePrefix);
        setInvGstPct(String(p.gstPercent));
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const isOwner = data?.currentUser.staffRole === "owner";

  const resolveRequest = async (id: string, decision: "approved" | "rejected") => {
    setStatusMsg("");
    const res = await fetch(`/api/admin/control/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setStatusMsg(`Request ${decision}.`);
      await loadControl();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to resolve request.");
    }
  };

  const restoreArchived = async (archiveId: string, title: string) => {
    setStatusMsg("");
    const res = await fetch(
      `/api/admin/control/archive/${encodeURIComponent(archiveId)}/restore`,
      { method: "POST" },
    );
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setStatusMsg(`Restored "${title}" back to live BAKINFY store.`);
      await loadControl();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to restore item.");
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/admin/control/staff", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        staffRole: newRole,
        passcode: newPasscode,
      }),
    });
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setNewName("");
      setNewEmail("");
      setNewPasscode("");
      setStatusMsg("New staff account created with scoped permissions.");
      await loadControl();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to create staff login.");
    }
  };

  const toggleStaffActive = async (staffId: string, currentActive: boolean) => {
    setStatusMsg("");
    const res = await fetch(
      `/api/admin/control/staff/${encodeURIComponent(staffId)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isActive: !currentActive }),
      },
    );
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setStatusMsg(
        currentActive
          ? "Staff login suspended immediately."
          : "Staff login re-activated.",
      );
      await loadControl();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to update staff status.");
    }
  };

  const changeStaffRole = async (staffId: string, staffRole: ClientAdminStaffRole) => {
    setStatusMsg("");
    const res = await fetch(
      `/api/admin/control/staff/${encodeURIComponent(staffId)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ staffRole }),
      },
    );
    if (res.ok) {
      setStatusMsg("Staff role permissions updated.");
      await loadControl();
    }
  };

  const handleSaveInvoiceProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/admin/invoice-profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        tradeName: invTradeName,
        legalName: invLegalName,
        addressLine: invAddress,
        gstin: invGstin,
        fssai: invFssai,
        invoicePrefix: invPrefix,
        gstPercent: Math.min(28, Math.max(0, Number(invGstPct) || 0)),
      }),
    });
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setStatusMsg("Saved Bakery GSTIN, FSSAI & Invoice Billing Header.");
      await loadControl();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to save invoice profile.");
    }
  };

  const filteredLogs = (data?.auditLogs ?? []).filter(
    (entry) => severityFilter === "all" || entry.severity === severityFilter,
  );

  return (
    <AdminShell>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-cocoa uppercase">
            Founder Security · Anti-Fraud · Maker–Checker
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-navy sm:text-4xl">
            Owner Control &amp; Audit Tower
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Owner-only delete locks, immutable black-box audit log, Recovery Vault, and live stock/money leakage alerts.
          </p>
        </div>
        {data ? (
          <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs">
            <p className="font-semibold text-navy">{data.currentUser.name}</p>
            <p className="text-cocoa">
              Role:{" "}
              <strong className="text-navy">
                {STAFF_ROLE_LABELS[data.currentUser.staffRole]}
              </strong>
            </p>
          </div>
        ) : null}
      </header>

      {statusMsg ? (
        <p
          role="status"
          className="mt-4 rounded-lg border border-gold/50 bg-surface p-3 text-sm font-medium text-navy"
        >
          {statusMsg}
        </p>
      ) : null}

      {loading || !data ? (
        <p className="mt-6 text-sm text-cocoa">Loading Control Tower…</p>
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {/* Security Notice for Non-Owner Staff */}
          {!isOwner ? (
            <div className="rounded-2xl border border-caramel/50 bg-surface p-5 text-sm text-cocoa">
              <p className="font-semibold text-navy">
                Staff Mode Active ({STAFF_ROLE_LABELS[data.currentUser.staffRole]})
              </p>
              <p className="mt-1">
                Permanent deletions, product price edits, partner discount overrides, staff management, and Vault restores are locked to the Founder (Owner). Use &ldquo;Request Removal&rdquo; on any Admin item to queue an Owner approval request.
              </p>
            </div>
          ) : null}

          {/* Red Flags & Anti-Fraud Alerts */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-medium text-navy">
                Anti-Fraud &amp; Leakage Alerts ({data.fraudSignals.totalRedFlags})
              </h2>
              <span className="rounded-sm bg-gold/30 px-2.5 py-1 text-xs font-semibold text-navy">
                Live Reconciliation
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-semibold text-cocoa uppercase">
                  Unconfirmed Dispatches
                </p>
                <p className="mt-1 font-display text-3xl font-medium text-navy">
                  {data.fraudSignals.unconfirmedDispatches.length}
                </p>
                <p className="mt-1 text-xs text-cocoa">
                  Left factory, waiting for shop receipt confirmation.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-semibold text-cocoa uppercase">
                  Unpaid Delivered Bills
                </p>
                <p className="mt-1 font-display text-3xl font-medium text-navy">
                  {data.fraudSignals.unpaidDeliveredOrders.length}
                </p>
                <p className="mt-1 text-xs text-cocoa">
                  Delivered to shop with pending payment verification.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-semibold text-cocoa uppercase">
                  High Wastage Flags
                </p>
                <p className="mt-1 font-display text-3xl font-medium text-navy">
                  {data.fraudSignals.highWastageLogs.length}
                </p>
                <p className="mt-1 text-xs text-cocoa">
                  Shop logs above 10% or 3+ wasted units.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-xs font-semibold text-cocoa uppercase">
                  Cancelled Orders
                </p>
                <p className="mt-1 font-display text-3xl font-medium text-navy">
                  {data.fraudSignals.cancelledCustomerOrders.length}
                </p>
                <p className="mt-1 text-xs text-cocoa">
                  Preserved in ledger (never deleted).
                </p>
              </div>
            </div>

            {data.fraudSignals.totalRedFlags > 0 ? (
              <div className="mt-4 flex flex-col gap-2 text-xs">
                {data.fraudSignals.unconfirmedDispatches.map((u) => (
                  <p
                    key={u.referenceCode}
                    className="rounded-lg border border-caramel/40 bg-background px-3 py-2 text-navy"
                  >
                    <strong>Transit Alert:</strong> {u.referenceCode} ({u.shopName}) is{" "}
                    {u.dispatchStatus.replace(/_/g, " ")} — catalog value{" "}
                    {formatInrFromPaise(u.expectedBillPaise)}. Shop must click Confirm Received.
                  </p>
                ))}
                {data.fraudSignals.unpaidDeliveredOrders.map((p) => (
                  <p
                    key={p.referenceCode}
                    className="rounded-lg border border-caramel/40 bg-background px-3 py-2 text-navy"
                  >
                    <strong>Collection Due:</strong> {p.referenceCode} ({p.shopName}) delivered without verified UTR/cash receipt ({formatInrFromPaise(p.amountPaise)}).
                  </p>
                ))}
                {data.fraudSignals.highWastageLogs.map((w) => (
                  <p
                    key={w.id}
                    className="rounded-lg border border-caramel/40 bg-background px-3 py-2 text-navy"
                  >
                    <strong>Wastage Anomaly:</strong> {w.shopName} ({w.dateLabel}) reported{" "}
                    {w.wastageUnits} wasted vs {w.soldUnits} sold.
                  </p>
                ))}
              </div>
            ) : null}
          </section>

          {/* Maker-Checker Approval Requests */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Maker–Checker Deletion Queue ({data.pendingRequestsCount} Pending)
            </h2>
            <p className="mt-1 text-xs text-cocoa">
              Non-owner staff cannot delete records directly; their removal requests wait here for Founder approval.
            </p>
            {data.approvalRequests.length === 0 ? (
              <p className="mt-3 text-xs text-cocoa">No staff removal requests queued.</p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {data.approvalRequests.map((req) => (
                  <article
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-navy">
                        {req.targetLabel}{" "}
                        <span className="font-mono text-[11px] text-cocoa">
                          [{req.entityType} · {req.targetKey}]
                        </span>
                      </p>
                      <p className="mt-0.5 text-cocoa">
                        Requested by <strong>{req.requestedByEmail}</strong> ({req.requestedByRole}) · Reason: {req.reason}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm bg-gold/25 px-2 py-0.5 font-semibold text-navy uppercase">
                        {req.status}
                      </span>
                      {isOwner && req.status === "pending" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => resolveRequest(req.id, "approved")}
                            className="bakinfy-pressable inline-flex min-h-9 items-center rounded-md bg-primary px-3 font-semibold text-primary-foreground"
                          >
                            Approve &amp; Archive
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveRequest(req.id, "rejected")}
                            className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 font-semibold text-cocoa hover:text-navy"
                          >
                            Reject
                          </button>
                        </>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Founder-only Staff Access Control & Recovery Vault */}
          {isOwner ? (
            <>
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-display text-2xl font-medium text-navy">
                  Staff Team Access &amp; Role Separation (Owner Only)
                </h2>
                <p className="mt-1 text-xs text-cocoa">
                  Give employees scoped logins instead of sharing your Founder passcode. Suspend any login in 1 click if needed.
                </p>

                <form
                  onSubmit={handleCreateStaff}
                  className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-border bg-background p-4 sm:grid-cols-5"
                >
                  <input
                    type="text"
                    required
                    placeholder="Staff full name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                  />
                  <input
                    type="email"
                    required
                    placeholder="staff@bakinfy.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                  />
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as ClientAdminStaffRole)}
                    aria-label="New staff role"
                    className="min-h-10 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                  >
                    <option value="kitchen_dispatch">Kitchen &amp; Dispatch</option>
                    <option value="accounts">Accounts &amp; Billing</option>
                    <option value="catalog_content">Catalog &amp; Content</option>
                    <option value="owner">Founder (Owner)</option>
                  </select>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Passcode (6+ chars)"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                  />
                  <button
                    type="submit"
                    className="bakinfy-pressable inline-flex min-h-10 items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground"
                  >
                    + Add Staff Login
                  </button>
                </form>

                <div className="mt-4 flex flex-col gap-2.5">
                  {data.staffAccounts.map((staff) => (
                    <article
                      key={staff.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-navy">
                          {staff.name}{" "}
                          <span className="font-mono text-cocoa">({staff.email})</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-cocoa">
                          Status: {staff.isActive ? "Active" : "Suspended"} · Last sign-in:{" "}
                          {staff.lastLoginAt
                            ? new Date(staff.lastLoginAt).toLocaleString("en-IN")
                            : "Never"}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={staff.staffRole}
                          disabled={staff.id === "staff-owner-01"}
                          aria-label={`Role for ${staff.email}`}
                          onChange={(e) =>
                            changeStaffRole(
                              staff.id,
                              e.target.value as ClientAdminStaffRole,
                            )
                          }
                          className="min-h-9 rounded-md border border-border bg-surface px-2.5 text-xs text-navy disabled:opacity-60"
                        >
                          <option value="owner">Founder (Owner)</option>
                          <option value="kitchen_dispatch">Kitchen &amp; Dispatch</option>
                          <option value="accounts">Accounts &amp; Billing</option>
                          <option value="catalog_content">Catalog &amp; Content</option>
                        </select>
                        {staff.id !== "staff-owner-01" ? (
                          <button
                            type="button"
                            onClick={() => toggleStaffActive(staff.id, staff.isActive)}
                            className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 font-semibold text-navy hover:border-gold"
                          >
                            {staff.isActive ? "Suspend Login" : "Activate Login"}
                          </button>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-display text-2xl font-medium text-navy">
                  Company, Footer &amp; Printable Invoice Details (Owner Only)
                </h2>
                <p className="mt-1 text-xs text-cocoa">
                  Powers the Company column in the website footer and every printed Customer Retail Invoice &amp; Partner B2B Wholesale Invoice.
                </p>
                <form
                  onSubmit={handleSaveInvoiceProfile}
                  className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-3"
                >
                  <div>
                    <label className="block text-[11px] font-semibold text-navy">
                      Brand / Trade Name
                    </label>
                    <input
                      type="text"
                      required
                      value={invTradeName}
                      onChange={(e) => setInvTradeName(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-navy">
                      Legal Company Name
                    </label>
                    <input
                      type="text"
                      required
                      value={invLegalName}
                      onChange={(e) => setInvLegalName(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-navy">
                      Invoice Prefix
                    </label>
                    <input
                      type="text"
                      required
                      value={invPrefix}
                      onChange={(e) => setInvPrefix(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 font-mono text-xs text-navy"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-navy">
                      Kitchen / Registered Address
                    </label>
                    <input
                      type="text"
                      required
                      value={invAddress}
                      onChange={(e) => setInvAddress(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-navy">
                      GST Slab % (0 = Inclusive / TBD)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={28}
                      step="0.5"
                      value={invGstPct}
                      onChange={(e) => setInvGstPct(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-navy">
                      GSTIN Number
                    </label>
                    <input
                      type="text"
                      required
                      value={invGstin}
                      onChange={(e) => setInvGstin(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 font-mono text-xs text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-navy">
                      FSSAI License No.
                    </label>
                    <input
                      type="text"
                      required
                      value={invFssai}
                      onChange={(e) => setInvFssai(e.target.value)}
                      className="mt-1 min-h-9 w-full rounded-md border border-border bg-surface px-2.5 font-mono text-xs text-navy"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="bakinfy-pressable inline-flex min-h-9 w-full items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground"
                    >
                      Save Company &amp; Footer Details
                    </button>
                  </div>
                </form>
              </section>

              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="font-display text-2xl font-medium text-navy">
                  Recovery Vault / Soft-Delete Archive ({data.archiveVault.length})
                </h2>
                <p className="mt-1 text-xs text-cocoa">
                  Every deleted product, partner, quote, stock log, or outlet is safely archived here and can be restored in one click.
                </p>
                {data.archiveVault.length === 0 ? (
                  <p className="mt-3 text-xs text-cocoa">Archive vault is clean — nothing deleted yet.</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    {data.archiveVault.map((arc) => (
                      <article
                        key={arc.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-navy">
                            {arc.title}{" "}
                            <span className="font-mono text-[11px] text-cocoa">
                              [{arc.entityType} · {arc.entityKey}]
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-cocoa">
                            Archived by {arc.deletedByEmail} ({arc.deletedByRole}) ·{" "}
                            {new Date(arc.deletedAt).toLocaleString("en-IN")} · {arc.reason}
                          </p>
                        </div>
                        {arc.restoredAt ? (
                          <span className="rounded-sm bg-gold/25 px-2.5 py-1 font-semibold text-navy">
                            Restored
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => restoreArchived(arc.id, arc.title)}
                            className="bakinfy-pressable inline-flex min-h-9 items-center rounded-md bg-primary px-3 font-semibold text-primary-foreground"
                          >
                            Restore Item
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}

          {/* Immutable Black-Box Audit Log */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-navy">
                  Immutable Black-Box Audit Log
                </h2>
                <p className="mt-0.5 text-xs text-cocoa">
                  Append-only security ledger — cannot be edited or deleted by any staff or admin route.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(["all", "critical", "warning", "info"] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className={`min-h-8 rounded-md px-3 font-semibold capitalize ${
                      severityFilter === sev
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-navy"
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {filteredLogs.map((log) => (
                <article
                  key={log.id}
                  className="rounded-xl border border-border bg-background p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-navy">
                      {log.action} · {log.targetType} ({log.targetId})
                    </span>
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        log.severity === "critical"
                          ? "bg-navy text-ivory"
                          : log.severity === "warning"
                            ? "bg-gold/35 text-navy"
                            : "bg-surface text-cocoa"
                      }`}
                    >
                      {log.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-navy">{log.summary}</p>
                  {log.beforeSummary || log.afterSummary ? (
                    <p className="mt-1 font-mono text-[11px] text-cocoa">
                      {log.beforeSummary ? `Before: ${log.beforeSummary}` : ""}{" "}
                      {log.afterSummary ? `→ After: ${log.afterSummary}` : ""}
                    </p>
                  ) : null}
                  <p className="mt-1 text-[11px] text-cocoa">
                    Actor: {log.actorEmail} ({log.actorRole}) ·{" "}
                    {new Date(log.timestamp).toLocaleString("en-IN")}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </AdminShell>
  );
}
