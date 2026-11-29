"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import {
  executeOwnerDeleteOrRequest,
  useAdminSession,
} from "../../../lib/use-admin-role";

interface AdminPartner {
  id: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  whatsappPhone?: string;
  addressLine?: string;
  pincode?: string;
  googleMapsUrl?: string;
  chillerStatus?: string;
  gstin?: string;
  fssai?: string;
  locality: string;
  city: string;
  businessType: string;
  monthlyVolumeNote: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  hidePrices: boolean;
  discountPercent: number;
  discountSource?: string;
  negotiatedDiscountPercent?: number | null;
  paymentTerms?: "prepaid" | "cod" | "credit";
}

interface QuantitySlab {
  id: string;
  label: string;
  minUnits: number;
  discountPercent: number;
}

interface PartnerCommercialConfig {
  minOrderAmountPaise: number;
  minOrderUnits: number;
  typeMarginPercents: {
    "Franchise Outlet": number;
    "Café / Restaurant": number;
    "Retail Stockist": number;
  };
  quantitySlabs: QuantitySlab[];
  franchiseFeeText: string;
  chillerDepositText: string;
  dailyCutoffLabel: string;
  returnPolicyText: string;
}

interface AdminPartnerOrder {
  referenceCode: string;
  shopName: string;
  locality: string;
  requestedDispatchDate: string;
  dispatchStatus: string;
  paymentStatus: string;
  adminBilledPaise: number | null;
  expectedBillPaise?: number | null;
  paymentReference?: string | null;
  paymentVerifiedBy?: string | null;
  items: {
    productTitle: string;
    variantLabel: string;
    quantity: number;
  }[];
}

interface AdminStockLog {
  id: string;
  shopName: string;
  dateLabel: string;
  soldUnits: number;
  remainingUnits: number;
  wastageUnits: number;
  note: string;
}

interface FactoryOverview {
  summary: {
    onlineOrdersCount: number;
    onlineUnitsCount: number;
    partnerOrdersCount: number;
    partnerUnitsCount: number;
    approvedPartnersCount: number;
    pendingApplicationsCount: number;
  };
  commercialConfig: PartnerCommercialConfig;
  partners: AdminPartner[];
  partnerOrders: AdminPartnerOrder[];
  stockLogs: AdminStockLog[];
}

const NEXT_DISPATCH: Record<string, { label: string; next: string } | undefined> = {
  ordered: { label: "Start Baking", next: "baking" },
  baking: { label: "Dispatch from Factory", next: "dispatched" },
  dispatched: { label: "Delivered to Shop", next: "delivered_to_shop" },
};

export default function AdminPartnersPage() {
  const { isOwner, staffRole } = useAdminSession();
  const [data, setData] = useState<FactoryOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [passcodes, setPasscodes] = useState<Record<string, string>>({});
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [paymentRefs, setPaymentRefs] = useState<Record<string, string>>({});

  // Editable B2B Commercial Config State
  const [cfg, setCfg] = useState<PartnerCommercialConfig | null>(null);
  const [newSlabLabel, setNewSlabLabel] = useState("");
  const [newSlabUnits, setNewSlabUnits] = useState("20");
  const [newSlabDiscount, setNewSlabDiscount] = useState("25");
  const [savingCfg, setSavingCfg] = useState(false);

  const canVerifyMoney = isOwner || staffRole === "accounts";

  const loadData = async () => {
    const res = await fetch("/api/admin/partners", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { data: FactoryOverview };
      setData(json.data);
      setCfg(json.data.commercialConfig);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/partners", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: FactoryOverview } | null) => {
        if (!active) return;
        if (json?.data) {
          setData(json.data);
          setCfg(json.data.commercialConfig);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveCommercialConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfg) return;
    setSavingCfg(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/partners/commercial-config", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(cfg),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (res.ok) {
        setStatusMsg("Saved B2B & Franchise MOQ, margins, slabs, and policy terms.");
        await loadData();
      } else {
        setStatusMsg(json?.error?.message ?? "Unable to save commercial config.");
      }
    } finally {
      setSavingCfg(false);
    }
  };

  const handleAddSlab = () => {
    if (!cfg) return;
    const minUnits = Number(newSlabUnits) || 0;
    const discountPercent = Number(newSlabDiscount) || 0;
    const label = newSlabLabel.trim() || `Bulk ${minUnits}+ Units`;
    if (minUnits < 1 || discountPercent < 0 || discountPercent > 60) {
      setStatusMsg("Enter valid slab units (1+) and discount (0-60%).");
      return;
    }
    setCfg({
      ...cfg,
      quantitySlabs: [
        ...cfg.quantitySlabs,
        {
          id: `slab-${Date.now()}`,
          label,
          minUnits,
          discountPercent,
        },
      ],
    });
    setNewSlabLabel("");
  };

  const updatePartner = async (
    id: string,
    payload: {
      status?: AdminPartner["status"];
      hidePrices?: boolean;
      discountPercent?: number;
      negotiatedDiscountPercent?: number | null;
      paymentTerms?: "prepaid" | "cod" | "credit";
      passcode?: string;
    },
  ) => {
    setStatusMsg("");
    const res = await fetch(`/api/admin/partners/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setStatusMsg("Partner settings updated.");
      await loadData();
    } else {
      const err = (await res.json()) as { error?: { message?: string } };
      setStatusMsg(err.error?.message ?? "Unable to update partner.");
    }
  };

  const advanceDispatch = async (referenceCode: string, nextStatus: string) => {
    const res = await fetch(
      `/api/admin/partners/orders/${encodeURIComponent(referenceCode)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dispatchStatus: nextStatus }),
      },
    );
    if (res.ok) {
      setStatusMsg(`Updated ${referenceCode} -> ${nextStatus.replace(/_/g, " ")}.`);
      await loadData();
    } else {
      const err = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      setStatusMsg(err?.error?.message ?? "Unable to update dispatch.");
    }
  };

  const verifyPartnerPayment = async (referenceCode: string) => {
    setStatusMsg("");
    const ref = (paymentRefs[referenceCode] ?? "").trim();
    const res = await fetch(
      `/api/admin/partners/orders/${encodeURIComponent(referenceCode)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          paymentStatus: "paid",
          paymentReference: ref,
        }),
      },
    );
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setStatusMsg(`Payment verified & logged for ${referenceCode} (Ref: ${ref}).`);
      await loadData();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to verify payment.");
    }
  };

  const deletePartner = async (id: string, shopName: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/partners/${encodeURIComponent(id)}`,
      entityType: "partner",
      targetKey: id,
      targetLabel: shopName,
    });
    setStatusMsg(result.message);
    if (result.outcome === "deleted") {
      await loadData();
    }
  };

  const deletePartnerOrder = async (referenceCode: string, shopName: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/partners/orders/${encodeURIComponent(referenceCode)}`,
      entityType: "partner_order",
      targetKey: referenceCode,
      targetLabel: `${referenceCode} (${shopName})`,
    });
    setStatusMsg(result.message);
    if (result.outcome === "deleted") {
      await loadData();
    }
  };

  const deleteStockLog = async (logId: string, shopName: string, dateLabel: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/partners/stock-logs/${encodeURIComponent(logId)}`,
      entityType: "stock_log",
      targetKey: logId,
      targetLabel: `${shopName} (${dateLabel})`,
    });
    setStatusMsg(result.message);
    if (result.outcome === "deleted") {
      await loadData();
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Partners &amp; Factory Control Tower
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Configure B2B MOQ, margins, quantity slabs &amp; cutoff rules, verify shop Google Maps pins, and manage factory dispatches.
        </p>
      </header>

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      {loading || !data ? (
        <p className="mt-6 text-sm text-cocoa">Loading Factory Control Tower…</p>
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {/* Combined Factory Output Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Online Retail Orders
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {data.summary.onlineOrdersCount}{" "}
                <span className="text-sm text-cocoa">
                  ({data.summary.onlineUnitsCount} units)
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Partner Shop Indents
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {data.summary.partnerOrdersCount}{" "}
                <span className="text-sm text-cocoa">
                  ({data.summary.partnerUnitsCount} units)
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Approved Shops
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {data.summary.approvedPartnersCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Pending Applications
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {data.summary.pendingApplicationsCount}
              </p>
            </div>
          </div>

          {/* Admin-Editable B2B & Franchise Commercial Rules */}
          {cfg ? (
            <section className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-medium text-navy">
                    B2B &amp; Franchise Commercial Rules
                  </h2>
                  <p className="mt-0.5 text-xs text-cocoa">
                    Precedence enforced server-side: Per-Shop Negotiated Override &gt; Quantity Slab &gt; Partner Type Base Margin.
                  </p>
                </div>
                {!isOwner ? (
                  <span className="rounded bg-background px-2.5 py-1 text-[11px] font-semibold text-cocoa">
                    Founder (Owner) required to save changes
                  </span>
                ) : null}
              </div>

              <form onSubmit={saveCommercialConfig} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Minimum Order Value (₹, 0 = None)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={Math.round(cfg.minOrderAmountPaise / 100)}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        minOrderAmountPaise: Math.max(0, (Number(e.target.value) || 0) * 100),
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Minimum Order Units (MOQ, 0 = None)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cfg.minOrderUnits}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        minOrderUnits: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Daily Order Cutoff Time / Schedule
                  </label>
                  <input
                    type="text"
                    value={cfg.dailyCutoffLabel}
                    onChange={(e) => setCfg({ ...cfg, dailyCutoffLabel: e.target.value })}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Franchise Outlet Base Margin (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={cfg.typeMarginPercents["Franchise Outlet"]}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        typeMarginPercents: {
                          ...cfg.typeMarginPercents,
                          "Franchise Outlet": Math.min(60, Math.max(0, Number(e.target.value) || 0)),
                        },
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Café / Restaurant Base Margin (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={cfg.typeMarginPercents["Café / Restaurant"]}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        typeMarginPercents: {
                          ...cfg.typeMarginPercents,
                          "Café / Restaurant": Math.min(60, Math.max(0, Number(e.target.value) || 0)),
                        },
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Retail Stockist Base Margin (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={cfg.typeMarginPercents["Retail Stockist"]}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        typeMarginPercents: {
                          ...cfg.typeMarginPercents,
                          "Retail Stockist": Math.min(60, Math.max(0, Number(e.target.value) || 0)),
                        },
                      })
                    }
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Franchise Onboarding Fee Terms
                  </label>
                  <input
                    type="text"
                    value={cfg.franchiseFeeText}
                    onChange={(e) => setCfg({ ...cfg, franchiseFeeText: e.target.value })}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Chiller Security Deposit Terms
                  </label>
                  <input
                    type="text"
                    value={cfg.chillerDepositText}
                    onChange={(e) => setCfg({ ...cfg, chillerDepositText: e.target.value })}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">
                    Return / Unsold Stock Policy
                  </label>
                  <input
                    type="text"
                    value={cfg.returnPolicyText}
                    onChange={(e) => setCfg({ ...cfg, returnPolicyText: e.target.value })}
                    className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                  />
                </div>

                {/* Quantity Tier Slabs */}
                <div className="rounded-xl border border-border bg-background p-3.5 sm:col-span-2 lg:col-span-3">
                  <p className="text-xs font-semibold text-navy">
                    Quantity Tier Slabs (Optional Bulk Discounts)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {cfg.quantitySlabs.length === 0 ? (
                      <span className="text-xs text-cocoa">
                        No quantity slabs added yet.
                      </span>
                    ) : (
                      cfg.quantitySlabs.map((slab) => (
                        <span
                          key={slab.id}
                          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-navy"
                        >
                          {slab.label}: {slab.minUnits}+ units → {slab.discountPercent}% off
                          <button
                            type="button"
                            onClick={() =>
                              setCfg({
                                ...cfg,
                                quantitySlabs: cfg.quantitySlabs.filter(
                                  (s) => s.id !== slab.id,
                                ),
                              })
                            }
                            className="text-caramel hover:text-navy"
                            aria-label={`Remove ${slab.label}`}
                          >
                            ✕
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Slab label (e.g. Bulk Crate)"
                      value={newSlabLabel}
                      onChange={(e) => setNewSlabLabel(e.target.value)}
                      className="min-h-9 w-48 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Min units"
                      value={newSlabUnits}
                      onChange={(e) => setNewSlabUnits(e.target.value)}
                      className="min-h-9 w-24 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                    <input
                      type="number"
                      min={0}
                      max={60}
                      placeholder="Disc %"
                      value={newSlabDiscount}
                      onChange={(e) => setNewSlabDiscount(e.target.value)}
                      className="min-h-9 w-24 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                    <button
                      type="button"
                      onClick={handleAddSlab}
                      className="inline-flex min-h-9 items-center rounded-md border border-navy bg-surface px-3 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
                    >
                      + Add Slab
                    </button>
                  </div>
                </div>

                {isOwner ? (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <button
                      type="submit"
                      disabled={savingCfg}
                      className="bakinfy-pressable inline-flex min-h-10 items-center rounded-lg bg-primary px-6 text-xs font-semibold text-primary-foreground"
                    >
                      {savingCfg ? "Saving Commercial Rules…" : "Save B2B Commercial Rules"}
                    </button>
                  </div>
                ) : null}
              </form>
            </section>
          ) : null}

          {/* Partner Applications & Price Visibility Controls */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Partner Shops &amp; Applications
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {data.partners.map((partner) => (
                <article
                  key={partner.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-medium text-navy">
                        {partner.shopName}
                      </h3>
                      <span className="rounded-sm bg-surface px-2 py-0.5 text-[11px] font-semibold text-cocoa">
                        {partner.businessType}
                      </span>
                      <span className="rounded-sm bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-navy uppercase">
                        {partner.status}
                      </span>
                      <span className="rounded-sm bg-navy/10 px-2 py-0.5 text-[11px] font-semibold text-navy">
                        {partner.hidePrices
                          ? "Prices Hidden (Indent Mode)"
                          : `${partner.discountPercent}% off${partner.negotiatedDiscountPercent != null ? " (Negotiated)" : ""}`}
                      </span>
                      <span className="rounded-sm border border-border bg-surface px-2 py-0.5 text-[10px] font-semibold text-cocoa uppercase">
                        {(partner.paymentTerms ?? "cod")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-cocoa">
                      {partner.ownerName} · {partner.email} ·{" "}
                      <a href={`tel:${partner.phone}`} className="underline">
                        {partner.phone}
                      </a>
                      {partner.whatsappPhone
                        ? ` · WA: ${partner.whatsappPhone}`
                        : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-cocoa">
                      {partner.addressLine ? `${partner.addressLine}, ` : ""}
                      {partner.locality}, {partner.city}
                      {partner.pincode ? ` - ${partner.pincode}` : ""}
                      {partner.chillerStatus
                        ? ` · Chiller: ${partner.chillerStatus.replace(/_/g, " ")}`
                        : ""}
                      {partner.gstin ? ` · GSTIN: ${partner.gstin}` : ""}
                      {partner.fssai ? ` · FSSAI: ${partner.fssai}` : ""}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
                      {partner.googleMapsUrl ? (
                        <a
                          href={partner.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-navy underline hover:text-caramel"
                        >
                          Open Google Maps Pin ↗
                        </a>
                      ) : null}
                      {partner.monthlyVolumeNote ? (
                        <span className="text-cocoa">
                          Note: {partner.monthlyVolumeNote}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Set passcode (6+ chars)"
                      aria-label={`Set passcode for ${partner.shopName}`}
                      value={passcodes[partner.id] ?? ""}
                      onChange={(e) =>
                        setPasscodes((prev) => ({
                          ...prev,
                          [partner.id]: e.target.value,
                        }))
                      }
                      className="min-h-9 w-36 rounded-md border border-border bg-surface px-2.5 text-xs text-navy"
                    />
                    <select
                      aria-label={`Payment terms for ${partner.shopName}`}
                      value={partner.paymentTerms ?? "cod"}
                      onChange={(e) =>
                        updatePartner(partner.id, {
                          paymentTerms: e.target.value as "prepaid" | "cod" | "credit",
                        })
                      }
                      className="min-h-9 rounded-md border border-border bg-surface px-2 text-xs font-semibold text-navy"
                    >
                      <option value="cod">COD / UPI</option>
                      <option value="prepaid">Prepaid</option>
                      <option value="credit">Credit</option>
                    </select>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        max={60}
                        placeholder="Override %"
                        aria-label={`Negotiated override percent for ${partner.shopName}`}
                        value={
                          overrides[partner.id] ??
                          (partner.negotiatedDiscountPercent != null
                            ? String(partner.negotiatedDiscountPercent)
                            : "")
                        }
                        onChange={(e) =>
                          setOverrides((prev) => ({
                            ...prev,
                            [partner.id]: e.target.value,
                          }))
                        }
                        className="min-h-9 w-24 rounded-md border border-border bg-surface px-2 text-xs text-navy"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const raw = (overrides[partner.id] ?? "").trim();
                          updatePartner(partner.id, {
                            negotiatedDiscountPercent:
                              raw === "" ? null : Math.min(60, Math.max(0, Number(raw) || 0)),
                          });
                        }}
                        className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-semibold text-navy hover:border-gold"
                      >
                        Rate
                      </button>
                    </div>
                    {partner.status !== "approved" ? (
                      <button
                        type="button"
                        onClick={() =>
                          updatePartner(partner.id, {
                            status: "approved",
                            ...(passcodes[partner.id]
                              ? { passcode: passcodes[partner.id] }
                              : {}),
                          })
                        }
                        className="bakinfy-pressable inline-flex min-h-9 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground"
                      >
                        Approve
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          updatePartner(partner.id, { status: "suspended" })
                        }
                        className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-cocoa"
                      >
                        Suspend
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        updatePartner(partner.id, {
                          hidePrices: !partner.hidePrices,
                        })
                      }
                      className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
                    >
                      {partner.hidePrices ? "Show Rates" : "Hide Prices"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePartner(partner.id, partner.shopName)}
                      className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-cocoa hover:text-navy"
                    >
                      {isOwner ? "Delete" : "Request Removal"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Factory-to-Shop Dispatch Queue */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Factory-to-Shop Dispatch Queue
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {data.partnerOrders.map((order) => {
                const action = NEXT_DISPATCH[order.dispatchStatus];
                return (
                  <article
                    key={order.referenceCode}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background p-4"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-navy">
                        {order.referenceCode} · {order.shopName} ({order.locality})
                      </p>
                      <p className="mt-0.5 text-xs text-cocoa">
                        {order.requestedDispatchDate}
                        {typeof (order.expectedBillPaise ?? order.adminBilledPaise) ===
                        "number"
                          ? ` · Factory Value: ${formatInrFromPaise(order.expectedBillPaise ?? order.adminBilledPaise ?? 0)}`
                          : ""}
                        {order.paymentReference
                          ? ` · Verified Ref: ${order.paymentReference}`
                          : ""}
                      </p>
                      <ul className="mt-1.5 flex flex-wrap gap-2 text-xs text-navy">
                        {order.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="rounded bg-surface px-2 py-0.5 border border-border"
                          >
                            {item.quantity} × {item.productTitle} ({item.variantLabel})
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-gold/25 px-2.5 py-1 text-xs font-semibold text-navy capitalize">
                        {order.dispatchStatus.replace(/_/g, " ")}
                      </span>
                      <span
                        className={`rounded-sm px-2.5 py-1 text-xs font-semibold uppercase ${
                          order.paymentStatus === "paid"
                            ? "bg-navy text-ivory"
                            : "border border-border bg-surface text-cocoa"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                      {action ? (
                        <button
                          type="button"
                          onClick={() => advanceDispatch(order.referenceCode, action.next)}
                          className="bakinfy-pressable inline-flex min-h-9 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground"
                        >
                          {action.label}
                        </button>
                      ) : null}
                      {order.paymentStatus === "pending" && canVerifyMoney ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="UTR / Cash Ref"
                            aria-label={`Payment reference for ${order.referenceCode}`}
                            value={paymentRefs[order.referenceCode] ?? ""}
                            onChange={(e) =>
                              setPaymentRefs((prev) => ({
                                ...prev,
                                [order.referenceCode]: e.target.value,
                              }))
                            }
                            className="min-h-9 w-32 rounded-md border border-border bg-surface px-2 text-xs text-navy"
                          />
                          <button
                            type="button"
                            onClick={() => verifyPartnerPayment(order.referenceCode)}
                            className="inline-flex min-h-9 items-center rounded-md border border-gold bg-surface px-2.5 text-xs font-semibold text-navy hover:bg-gold"
                          >
                            Mark Paid
                          </button>
                        </div>
                      ) : null}
                      <Link
                        href={`/invoice/partner/${encodeURIComponent(order.referenceCode)}`}
                        className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold"
                      >
                        Print Invoice
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          deletePartnerOrder(order.referenceCode, order.shopName)
                        }
                        className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-cocoa hover:text-navy"
                      >
                        {isOwner ? "Delete" : "Request Removal"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Daily Shop Stock Reports */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Shop-to-Shop Daily Sell-Through Reports
            </h2>
            {data.stockLogs.length === 0 ? (
              <p className="mt-3 text-xs text-cocoa">
                No shop stock reports submitted yet today.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {data.stockLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-navy">
                      {log.shopName} ({log.dateLabel})
                    </span>
                    <span className="text-cocoa">
                      Sold: <strong className="text-navy">{log.soldUnits}</strong> ·
                      Remaining: <strong className="text-navy">{log.remainingUnits}</strong> ·
                      Wastage: <strong className="text-navy">{log.wastageUnits}</strong>
                      {log.note ? ` · ${log.note}` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        deleteStockLog(log.id, log.shopName, log.dateLabel)
                      }
                      className="inline-flex min-h-8 items-center rounded border border-border bg-surface px-2.5 text-[11px] font-semibold text-cocoa hover:text-navy"
                    >
                      {isOwner ? "Delete" : "Request Removal"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
