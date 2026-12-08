"use client";

import { useEffect, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import {
  executeOwnerDeleteOrRequest,
  useAdminSession,
} from "../../../lib/use-admin-role";

interface DeliveryArea {
  id: string;
  label: string;
  city?: string;
  pincodePrefix: string;
  deliveryFeePaise: number;
  freeAbovePaise?: number | null;
  isActive?: boolean;
  servingOutletId?: string | null;
}

interface DeliverySlot {
  id: string;
  label: string;
  windowLabel: string;
  surchargePaise: number;
}

interface AdminOutletOption {
  id: string;
  name: string;
  locality: string;
  pincode: string;
  isPublished: boolean;
}

interface ExpansionStats {
  activePincodesCount: number;
  totalPincodesCount: number;
  citiesCount: number;
  publishedOutletsCount: number;
}

export default function AdminDeliveryPage() {
  const { isOwner } = useAdminSession();
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [outlets, setOutlets] = useState<AdminOutletOption[]>([]);
  const [expansion, setExpansion] = useState<ExpansionStats>({
    activePincodesCount: 0,
    totalPincodesCount: 0,
    citiesCount: 0,
    publishedOutletsCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  // Zero prefilled inputs — everything configured explicitly by Admin
  const [newLabel, setNewLabel] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newPincode, setNewPincode] = useState("");
  const [newFeeRupees, setNewFeeRupees] = useState("49");
  const [newFreeAboveRupees, setNewFreeAboveRupees] = useState("");
  const [newServingOutletId, setNewServingOutletId] = useState("");
  const [editingFreeAboveId, setEditingFreeAboveId] = useState<string | null>(null);
  const [freeAboveDraft, setFreeAboveDraft] = useState("");

  const loadDelivery = async () => {
    const res = await fetch("/api/admin/delivery", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as {
        data: {
          areas: DeliveryArea[];
          slots: DeliverySlot[];
          outlets?: AdminOutletOption[];
          expansion?: ExpansionStats;
        };
      };
      setAreas(json.data.areas);
      setSlots(json.data.slots);
      if (json.data.outlets) setOutlets(json.data.outlets);
      if (json.data.expansion) setExpansion(json.data.expansion);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/delivery", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (json: {
          data?: {
            areas: DeliveryArea[];
            slots: DeliverySlot[];
            outlets?: AdminOutletOption[];
            expansion?: ExpansionStats;
          };
        } | null) => {
          if (!active) return;
          if (json?.data) {
            setAreas(json.data.areas);
            setSlots(json.data.slots);
            if (json.data.outlets) setOutlets(json.data.outlets);
            if (json.data.expansion) setExpansion(json.data.expansion);
          }
          setLoading(false);
        },
      );
    return () => {
      active = false;
    };
  }, []);

  const updateArea = async (
    areaId: string,
    payload: {
      deliveryFeePaise?: number;
      freeAbovePaise?: number | null;
      isActive?: boolean;
    },
  ) => {
    setStatusMsg("");
    const res = await fetch(`/api/admin/delivery/areas/${encodeURIComponent(areaId)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await loadDelivery();
    } else {
      const err = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      setStatusMsg(err?.error?.message ?? "Unable to update pincode.");
    }
  };

  const addArea = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/admin/delivery/areas", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        label: newLabel,
        city: newCity.trim() || undefined,
        pincodePrefix: newPincode.trim(),
        deliveryFeePaise: Math.max(0, Math.round((Number(newFeeRupees) || 0) * 100)),
        freeAbovePaise: newFreeAboveRupees.trim()
          ? Math.max(0, Math.round((Number(newFreeAboveRupees) || 0) * 100))
          : null,
        servingOutletId: newServingOutletId || null,
      }),
    });
    const json = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    if (res.ok) {
      setNewLabel("");
      setNewCity("");
      setNewPincode("");
      setNewFreeAboveRupees("");
      setNewServingOutletId("");
      setStatusMsg("Added serviceable pincode — now live in customer location search.");
      await loadDelivery();
    } else {
      setStatusMsg(json?.error?.message ?? "Unable to add pincode.");
    }
  };

  const deleteArea = async (areaId: string, label: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/delivery/areas/${encodeURIComponent(areaId)}`,
      entityType: "delivery_area",
      targetKey: areaId,
      targetLabel: label,
    });
    setStatusMsg(result.message);
    if (result.outcome === "deleted") {
      await loadDelivery();
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <p className="text-xs font-semibold tracking-[0.14em] text-cocoa uppercase">
          100% Admin Controlled · Zero Prefilled Locations
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium text-navy sm:text-4xl">
          Pincode Coverage, Expansion &amp; Delivery Slots
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Add or remove serviceable pincodes and cities. Customers only see pincodes and outlets configured by you.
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
        <p className="mt-6 text-sm text-cocoa">Loading expansion config…</p>
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {/* Expansion Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Active Pincodes Supported
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {expansion.activePincodesCount}{" "}
                <span className="text-sm text-cocoa">
                  ({expansion.totalPincodesCount} total)
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Cities Covered
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {expansion.citiesCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-cocoa uppercase">
                Published Nearby Shops
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-navy">
                {expansion.publishedOutletsCount}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-display text-2xl font-medium text-navy">
                Serviceable Pincodes &amp; Localities
              </h2>
              <form
                onSubmit={addArea}
                className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-border bg-background p-4 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Area / Locality (e.g. Lanka)"
                  className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                />
                <input
                  type="text"
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City (e.g. Varanasi)"
                  className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="\d{4,6}"
                  value={newPincode}
                  onChange={(e) => setNewPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-Digit Pincode (e.g. 221005)"
                  className="min-h-10 rounded-md border border-border bg-surface px-3 font-mono text-xs text-navy"
                />
                <input
                  type="number"
                  min={0}
                  required
                  value={newFeeRupees}
                  onChange={(e) => setNewFeeRupees(e.target.value)}
                  aria-label="Delivery fee in INR"
                  placeholder="Fee ₹"
                  className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                />
                <input
                  type="number"
                  min={0}
                  value={newFreeAboveRupees}
                  onChange={(e) => setNewFreeAboveRupees(e.target.value)}
                  aria-label="Free delivery above amount in INR (optional)"
                  placeholder="Free above ₹ (Optional)"
                  className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy sm:col-span-2"
                />
                {outlets.length > 0 ? (
                  <select
                    value={newServingOutletId}
                    onChange={(e) => setNewServingOutletId(e.target.value)}
                    aria-label="Serving BAKINFY shop"
                    className="min-h-10 rounded-md border border-border bg-surface px-2.5 text-xs text-navy sm:col-span-2"
                  >
                    <option value="">Nearest Serving Shop (Optional)</option>
                    {outlets.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} ({o.pincode})
                      </option>
                    ))}
                  </select>
                ) : null}
                <button
                  type="submit"
                  className="bakinfy-pressable inline-flex min-h-10 items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground sm:col-span-2"
                >
                  + Add Serviceable Pincode
                </button>
              </form>

              {areas.length === 0 ? (
                <p className="mt-4 rounded-xl border border-border bg-background p-4 text-xs text-cocoa">
                  No pincodes configured yet. Add your first serviceable pincode above — nothing is prefilled.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-3">
                  {areas.map((area) => {
                    const active = area.isActive !== false;
                    return (
                      <li
                        key={area.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-navy">
                              {area.label}
                              {area.city ? `, ${area.city}` : ""}
                            </p>
                            <span
                              className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                active
                                  ? "bg-gold/30 text-navy"
                                  : "bg-surface text-cocoa"
                              }`}
                            >
                              {active ? "Active" : "Paused"}
                            </span>
                          </div>
                          <p className="font-mono text-xs text-cocoa">
                            Pincode: {area.pincodePrefix}
                            {area.freeAbovePaise && area.freeAbovePaise > 0
                              ? ` · Free ≥ ${formatInrFromPaise(area.freeAbovePaise)}`
                              : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-navy">
                            {formatInrFromPaise(area.deliveryFeePaise)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateArea(area.id, {
                                deliveryFeePaise: area.deliveryFeePaise + 1000,
                              })
                            }
                            className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-semibold text-navy hover:border-gold"
                          >
                            +₹10
                          </button>
                          {editingFreeAboveId === area.id ? (
                            <form
                              className="flex items-center gap-1.5"
                              onSubmit={async (e) => {
                                e.preventDefault();
                                const parsedPaise = freeAboveDraft.trim()
                                  ? Math.max(
                                      0,
                                      Math.round((Number(freeAboveDraft) || 0) * 100),
                                    )
                                  : null;
                                await updateArea(area.id, {
                                  freeAbovePaise:
                                    parsedPaise && parsedPaise > 0 ? parsedPaise : null,
                                });
                                setEditingFreeAboveId(null);
                              }}
                            >
                              <input
                                type="number"
                                min={0}
                                value={freeAboveDraft}
                                onChange={(e) => setFreeAboveDraft(e.target.value)}
                                placeholder="₹ min"
                                aria-label="Free delivery threshold in rupees"
                                className="min-h-9 w-20 rounded-md border border-border bg-surface px-2 text-xs text-navy"
                              />
                              <button
                                type="submit"
                                className="inline-flex min-h-9 items-center rounded-md bg-navy px-2.5 text-xs font-semibold text-ivory"
                              >
                                Save
                              </button>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingFreeAboveId(area.id);
                                setFreeAboveDraft(
                                  area.freeAbovePaise && area.freeAbovePaise > 0
                                    ? String(Math.round(area.freeAbovePaise / 100))
                                    : "",
                                );
                              }}
                              className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-semibold text-navy hover:border-gold"
                            >
                              {area.freeAbovePaise && area.freeAbovePaise > 0
                                ? `Free ≥ ${formatInrFromPaise(area.freeAbovePaise)}`
                                : "+ Free ≥ ₹"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => updateArea(area.id, { isActive: !active })}
                            className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-semibold text-navy hover:border-gold"
                          >
                            {active ? "Pause" : "Resume"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              deleteArea(
                                area.id,
                                `${area.label} (${area.pincodePrefix})`,
                              )
                            }
                            className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-semibold text-cocoa hover:text-navy"
                          >
                            {isOwner ? "Delete" : "Request Removal"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-display text-2xl font-medium text-navy">
                Delivery Windows
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {slots.map((slot) => (
                  <li
                    key={slot.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy">{slot.label}</p>
                      <p className="text-xs text-cocoa">{slot.windowLabel}</p>
                    </div>
                    <span className="font-semibold text-navy">
                      {slot.surchargePaise === 0
                        ? "Included"
                        : `+${formatInrFromPaise(slot.surchargePaise)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
