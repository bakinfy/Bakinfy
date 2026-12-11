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

interface ParsedCsvAreaRow {
  pincodePrefix: string;
  label: string;
  city?: string;
  deliveryFeePaise: number;
  freeAbovePaise: number | null;
  isActive: boolean;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseBulkPincodeCsv(
  rawText: string,
  fallbackCity: string,
  fallbackFeeRupees: number,
  fallbackActive: boolean,
): { rows: ParsedCsvAreaRow[]; warnings: string[] } {
  const lines = rawText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return { rows: [], warnings: [] };

  const firstCells = splitCsvLine(lines[0]!).map((c) =>
    c.toLowerCase().replace(/[^a-z0-9]/g, ""),
  );
  const headerAliases = new Set([
    "pincode",
    "pincodeprefix",
    "pin",
    "label",
    "area",
    "locality",
    "city",
    "fee",
    "feerupees",
    "deliveryfee",
    "deliveryfeerupees",
    "freeabove",
    "freeaboverupees",
    "active",
    "isactive",
  ]);
  const hasHeader = firstCells.some((cell) => headerAliases.has(cell));
  const colIndex = (names: readonly string[], defaultIdx: number) => {
    if (!hasHeader) return defaultIdx;
    return firstCells.findIndex((cell) => names.includes(cell));
  };

  const pinCol = colIndex(["pincode", "pincodeprefix", "pin"], 0);
  const labelCol = colIndex(["label", "area", "locality", "name"], 1);
  const cityCol = colIndex(["city"], 2);
  const feeCol = colIndex(
    ["feerupees", "fee", "deliveryfee", "deliveryfeerupees"],
    3,
  );
  const freeCol = colIndex(
    ["freeaboverupees", "freeabove", "free", "minfree"],
    4,
  );
  const activeCol = colIndex(["active", "isactive"], 5);

  const startRow = hasHeader ? 1 : 0;
  const rows: ParsedCsvAreaRow[] = [];
  const warnings: string[] = [];

  for (let i = startRow; i < lines.length; i += 1) {
    const cells = splitCsvLine(lines[i]!);
    let rawPin = pinCol >= 0 ? (cells[pinCol] ?? "").replace(/\D/g, "") : "";
    let rawLabel = labelCol >= 0 ? (cells[labelCol] ?? "").trim() : "";

    if (!hasHeader && !/^\d{4,6}$/.test(rawPin)) {
      const altPin = (cells[1] ?? "").replace(/\D/g, "");
      if (/^\d{4,6}$/.test(altPin) && (cells[0] ?? "").trim().length >= 2) {
        rawPin = altPin;
        rawLabel = (cells[0] ?? "").trim();
      }
    }

    if (!/^\d{4,6}$/.test(rawPin)) {
      warnings.push(`Line ${i + 1}: missing valid 4–6 digit pincode`);
      continue;
    }
    if (rawLabel.length < 2) {
      warnings.push(`Line ${i + 1}: locality label must be at least 2 characters`);
      continue;
    }

    const rawCity =
      (cityCol >= 0 ? cells[cityCol]?.trim() : "") || fallbackCity.trim();
    const rawFeeText = feeCol >= 0 ? (cells[feeCol] ?? "").trim() : "";
    const parsedFee =
      rawFeeText !== "" && Number.isFinite(Number(rawFeeText))
        ? Math.max(0, Math.round(Number(rawFeeText) * 100))
        : Math.max(0, Math.round((fallbackFeeRupees || 0) * 100));

    const rawFreeText = freeCol >= 0 ? (cells[freeCol] ?? "").trim() : "";
    const parsedFree =
      rawFreeText !== "" &&
      Number.isFinite(Number(rawFreeText)) &&
      Number(rawFreeText) > 0
        ? Math.round(Number(rawFreeText) * 100)
        : null;

    const rawActiveText =
      activeCol >= 0 ? (cells[activeCol] ?? "").trim().toLowerCase() : "";
    const isActive =
      rawActiveText === ""
        ? fallbackActive
        : rawActiveText === "false" ||
            rawActiveText === "0" ||
            rawActiveText === "no" ||
            rawActiveText === "paused" ||
            rawActiveText === "off"
          ? false
          : true;

    rows.push({
      pincodePrefix: rawPin,
      label: rawLabel,
      ...(rawCity ? { city: rawCity } : {}),
      deliveryFeePaise: parsedFee,
      freeAbovePaise: parsedFree,
      isActive,
    });
  }

  return { rows, warnings };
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
  const [editingFeeId, setEditingFeeId] = useState<string | null>(null);
  const [feeDraft, setFeeDraft] = useState("");
  const [editingFreeAboveId, setEditingFreeAboveId] = useState<string | null>(null);
  const [freeAboveDraft, setFreeAboveDraft] = useState("");
  const [areaFilterTab, setAreaFilterTab] = useState<"all" | "active" | "paused">("all");
  const [areaSearch, setAreaSearch] = useState("");
  const [expandedPins, setExpandedPins] = useState<Record<string, boolean>>({});
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState("");
  const [bulkDefaultCity, setBulkDefaultCity] = useState("Varanasi");
  const [bulkDefaultFeeRupees, setBulkDefaultFeeRupees] = useState("0");
  const [bulkDefaultActive, setBulkDefaultActive] = useState(false);
  const [bulkUpdateExisting, setBulkUpdateExisting] = useState(false);
  const [bulkImporting, setBulkImporting] = useState(false);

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

  const togglePincodeGroup = async (pincodePrefix: string, nextActive: boolean) => {
    setStatusMsg("");
    const res = await fetch("/api/admin/delivery/areas/bulk-status", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pincodePrefix, isActive: nextActive }),
    });
    if (res.ok) {
      setStatusMsg(
        `Updated all localities in pincode ${pincodePrefix} to ${nextActive ? "ON (Delivering)" : "OFF (Paused)"}.`,
      );
      await loadDelivery();
    } else {
      setStatusMsg(`Unable to update pincode ${pincodePrefix}.`);
    }
  };

  const parsedBulkPreview = parseBulkPincodeCsv(
    bulkCsvText,
    bulkDefaultCity,
    Number(bulkDefaultFeeRupees) || 0,
    bulkDefaultActive,
  );

  const activeAreasCount = areas.filter((a) => a.isActive !== false).length;
  const pausedAreasCount = areas.length - activeAreasCount;
  const searchTerm = areaSearch.trim().toLowerCase();
  const visibleAreas = [...areas]
    .sort((a, b) => {
      const aActive = a.isActive !== false ? 0 : 1;
      const bActive = b.isActive !== false ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      const pinCmp = a.pincodePrefix.localeCompare(b.pincodePrefix);
      return pinCmp !== 0 ? pinCmp : a.label.localeCompare(b.label);
    })
    .filter((a) => {
      const active = a.isActive !== false;
      if (areaFilterTab === "active" && !active) return false;
      if (areaFilterTab === "paused" && active) return false;
      if (!searchTerm) return true;
      return (
        a.pincodePrefix.toLowerCase().includes(searchTerm) ||
        a.label.toLowerCase().includes(searchTerm) ||
        (a.city ?? "").toLowerCase().includes(searchTerm)
      );
    });

  const groupedByPincode = (() => {
    const map = new Map<string, DeliveryArea[]>();
    for (const area of visibleAreas) {
      const existing = map.get(area.pincodePrefix);
      if (existing) {
        existing.push(area);
      } else {
        map.set(area.pincodePrefix, [area]);
      }
    }
    return [...map.entries()]
      .map(([pincode, groupAreas]) => ({
        pincode,
        areas: [...groupAreas].sort((a, b) => a.label.localeCompare(b.label)),
        activeCount: groupAreas.filter((a) => a.isActive !== false).length,
      }))
      .sort((a, b) => {
        const aHasActive = a.activeCount > 0 ? 0 : 1;
        const bHasActive = b.activeCount > 0 ? 0 : 1;
        if (aHasActive !== bHasActive) return aHasActive - bHasActive;
        return a.pincode.localeCompare(b.pincode);
      });
  })();

  const handleBulkFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBulkCsvText(text);
    event.target.value = "";
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      "pincode,label,city,feeRupees,freeAboveRupees,active",
      "221005,Lanka,Varanasi,0,,true",
      "221010,Sigra,Varanasi,0,,true",
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bakinfy-pincodes-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const submitBulkImport = async () => {
    if (parsedBulkPreview.rows.length === 0) {
      setStatusMsg("No valid pincode rows found to import.");
      return;
    }
    setBulkImporting(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/delivery/areas/bulk", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          rows: parsedBulkPreview.rows,
          updateExisting: bulkUpdateExisting,
          dedupeByPincode: false,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        data?: {
          createdCount: number;
          updatedCount: number;
          skippedCount: number;
          errors: { row: number; reason: string }[];
        };
        error?: { message?: string };
      } | null;
      if (!res.ok || !json?.data) {
        setStatusMsg(json?.error?.message ?? "Bulk pincode import failed.");
        return;
      }
      const { createdCount, updatedCount, skippedCount, errors } = json.data;
      setStatusMsg(
        `Bulk CSV import complete: ${createdCount} added, ${updatedCount} updated, ${skippedCount} skipped${errors.length > 0 ? ` (${errors.length} failed)` : ""}.`,
      );
      setBulkCsvText("");
      setShowBulkImport(false);
      await loadDelivery();
    } finally {
      setBulkImporting(false);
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-medium text-navy">
                  Serviceable Pincodes &amp; Localities
                </h2>
                <button
                  type="button"
                  onClick={() => setShowBulkImport((prev) => !prev)}
                  className="inline-flex min-h-9 items-center rounded-md border border-navy bg-background px-3 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
                >
                  {showBulkImport ? "Hide Bulk CSV" : "Bulk CSV Import"}
                </button>
              </div>

              {showBulkImport ? (
                <div className="mt-4 space-y-3 rounded-xl border border-gold/50 bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-navy">
                      Upload CSV or paste lines (`pincode,label,city,feeRupees,freeAboveRupees`)
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadSampleCsv}
                      className="text-xs font-semibold text-caramel underline hover:text-navy"
                    >
                      Download Sample CSV
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-navy hover:border-gold">
                      <span>Choose .csv file</span>
                      <input
                        type="file"
                        accept=".csv,text/csv"
                        onChange={handleBulkFileUpload}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={bulkDefaultCity}
                      onChange={(e) => setBulkDefaultCity(e.target.value)}
                      aria-label="Fallback city if omitted in CSV"
                      placeholder="Default City"
                      className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                    />
                    <input
                      type="number"
                      min={0}
                      value={bulkDefaultFeeRupees}
                      onChange={(e) => setBulkDefaultFeeRupees(e.target.value)}
                      aria-label="Fallback fee in INR if omitted in CSV"
                      placeholder="Default Fee ₹"
                      className="min-h-10 rounded-md border border-border bg-surface px-3 text-xs text-navy"
                    />
                  </div>

                  <textarea
                    rows={4}
                    value={bulkCsvText}
                    onChange={(e) => setBulkCsvText(e.target.value)}
                    placeholder={"pincode,label,city,feeRupees,freeAboveRupees\n221005,Lanka,Varanasi,0,\n221010,Sigra,Varanasi,0,"}
                    aria-label="Bulk pincode CSV data"
                    className="w-full rounded-md border border-border bg-surface p-3 font-mono text-xs text-navy placeholder:text-cocoa/60"
                  />

                  <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-surface p-2.5 text-xs sm:grid-cols-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-navy">
                      <input
                        type="checkbox"
                        checked={!bulkUpdateExisting}
                        onChange={(e) => setBulkUpdateExisting(!e.target.checked)}
                        className="size-4 accent-navy"
                      />
                      <span>Skip duplicate locality in same pincode</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-navy">
                      <input
                        type="checkbox"
                        checked={!bulkDefaultActive}
                        onChange={(e) => setBulkDefaultActive(!e.target.checked)}
                        className="size-4 accent-navy"
                      />
                      <span>Import new rows as OFF (Paused) initially</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[11px] text-cocoa">
                      Multiple villages/localities under one pincode are supported cleanly.
                    </span>
                    {bulkCsvText.trim() ? (
                      <span className="font-medium text-cocoa">
                        {parsedBulkPreview.rows.length} ready
                        {parsedBulkPreview.warnings.length > 0
                          ? ` · ${parsedBulkPreview.warnings.length} skipped`
                          : ""}
                      </span>
                    ) : null}
                  </div>

                  {parsedBulkPreview.warnings.length > 0 ? (
                    <p className="text-[11px] text-caramel">
                      {parsedBulkPreview.warnings.slice(0, 3).join(" | ")}
                      {parsedBulkPreview.warnings.length > 3 ? " …" : ""}
                    </p>
                  ) : null}

                  <button
                    type="button"
                    disabled={bulkImporting || parsedBulkPreview.rows.length === 0}
                    onClick={() => void submitBulkImport()}
                    className="bakinfy-pressable inline-flex min-h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {bulkImporting
                      ? "Importing pincodes…"
                      : `Import ${parsedBulkPreview.rows.length} Serviceable Pincode${parsedBulkPreview.rows.length === 1 ? "" : "s"}`}
                  </button>
                </div>
              ) : null}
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
                <>
                  <div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: "all", label: `All (${areas.length})` },
                          { id: "active", label: `ON / Delivering (${activeAreasCount})` },
                          { id: "paused", label: `OFF / Paused (${pausedAreasCount})` },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAreaFilterTab(tab.id)}
                          className={`min-h-8 rounded-full border px-3 text-xs font-semibold transition-colors ${
                            areaFilterTab === tab.id
                              ? "border-navy bg-navy text-ivory"
                              : "border-border bg-background text-navy hover:border-gold"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="search"
                      value={areaSearch}
                      onChange={(e) => setAreaSearch(e.target.value)}
                      placeholder="Filter by pincode or area name…"
                      aria-label="Filter configured pincodes"
                      className="min-h-9 w-full rounded-md border border-border bg-background px-3 text-xs text-navy placeholder:text-cocoa/70"
                    />
                  </div>

                  {groupedByPincode.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-border bg-background p-4 text-xs text-cocoa">
                      No pincodes match your filter.
                    </p>
                  ) : (
                    <ul className="mt-3 flex flex-col gap-3">
                      {groupedByPincode.map((group) => {
                        const isExpanded =
                          Boolean(searchTerm) ||
                          groupedByPincode.length <= 4 ||
                          Boolean(expandedPins[group.pincode]);
                        const allOn = group.activeCount === group.areas.length;
                        const previewNames = group.areas
                          .slice(0, 3)
                          .map((a) => a.label)
                          .join(", ");
                        const moreCount = Math.max(0, group.areas.length - 3);

                        return (
                          <li
                            key={group.pincode}
                            className={`rounded-xl border transition-colors ${
                              group.activeCount > 0
                                ? "border-emerald-600/30 bg-background"
                                : "border-border bg-background/60"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3.5">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded bg-surface px-2 py-0.5 font-mono text-xs font-semibold text-navy">
                                    {group.pincode}
                                  </span>
                                  <span className="text-xs font-semibold text-navy">
                                    {group.areas.length}{" "}
                                    {group.areas.length === 1 ? "locality" : "localities"}
                                  </span>
                                  <span
                                    className={`text-[11px] font-semibold ${
                                      group.activeCount > 0 ? "text-emerald-700" : "text-cocoa"
                                    }`}
                                  >
                                    · {group.activeCount}/{group.areas.length} ON
                                  </span>
                                </div>
                                <p className="mt-1 truncate text-xs text-cocoa">
                                  {previewNames}
                                  {moreCount > 0 ? ` (+${moreCount} more)` : ""}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-pressed={allOn}
                                  onClick={() =>
                                    void togglePincodeGroup(group.pincode, !allOn)
                                  }
                                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                                    allOn
                                      ? "border border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800"
                                      : "border border-border bg-surface text-navy hover:border-navy"
                                  }`}
                                >
                                  <span>{allOn ? "All ON" : "Turn All ON"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedPins((prev) => ({
                                      ...prev,
                                      [group.pincode]: !isExpanded,
                                    }))
                                  }
                                  className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-semibold text-navy hover:border-gold"
                                >
                                  {isExpanded
                                    ? "Hide"
                                    : `Show (${group.areas.length})`}
                                </button>
                              </div>
                            </div>

                            {isExpanded ? (
                              <ul className="divide-y divide-border border-t border-border bg-surface/40 px-3.5">
                                {group.areas.map((area) => {
                                  const active = area.isActive !== false;
                                  return (
                                    <li
                                      key={area.id}
                                      className="flex flex-wrap items-center justify-between gap-2.5 py-2.5"
                                    >
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-navy sm:text-sm">
                                          {area.label}
                                          {area.city ? `, ${area.city}` : ""}
                                        </p>
                                        <p className="text-[11px] text-cocoa">
                                          {active ? "Live to customers" : "Paused"}
                                          {area.freeAbovePaise && area.freeAbovePaise > 0
                                            ? ` · Free ≥ ${formatInrFromPaise(area.freeAbovePaise)}`
                                            : ""}
                                        </p>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {editingFeeId === area.id ? (
                                          <form
                                            className="flex items-center gap-1"
                                            onSubmit={async (e) => {
                                              e.preventDefault();
                                              const nextPaise = Math.max(
                                                0,
                                                Math.round((Number(feeDraft) || 0) * 100),
                                              );
                                              await updateArea(area.id, {
                                                deliveryFeePaise: nextPaise,
                                              });
                                              setEditingFeeId(null);
                                            }}
                                          >
                                            <input
                                              type="number"
                                              min={0}
                                              value={feeDraft}
                                              onChange={(e) => setFeeDraft(e.target.value)}
                                              aria-label="Delivery fee in rupees"
                                              className="min-h-8 w-16 rounded-md border border-border bg-surface px-2 text-xs text-navy"
                                            />
                                            <button
                                              type="submit"
                                              className="inline-flex min-h-8 items-center rounded-md bg-navy px-2 text-xs font-semibold text-ivory"
                                            >
                                              Save
                                            </button>
                                          </form>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingFeeId(area.id);
                                              setFeeDraft(
                                                String(Math.round(area.deliveryFeePaise / 100)),
                                              );
                                            }}
                                            className="inline-flex min-h-8 items-center rounded-md border border-border bg-surface px-2 text-xs font-semibold text-navy hover:border-gold"
                                          >
                                            Fee: {formatInrFromPaise(area.deliveryFeePaise)}
                                          </button>
                                        )}

                                        {editingFreeAboveId === area.id ? (
                                          <form
                                            className="flex items-center gap-1"
                                            onSubmit={async (e) => {
                                              e.preventDefault();
                                              const parsedPaise = freeAboveDraft.trim()
                                                ? Math.max(
                                                    0,
                                                    Math.round(
                                                      (Number(freeAboveDraft) || 0) * 100,
                                                    ),
                                                  )
                                                : null;
                                              await updateArea(area.id, {
                                                freeAbovePaise:
                                                  parsedPaise && parsedPaise > 0
                                                    ? parsedPaise
                                                    : null,
                                              });
                                              setEditingFreeAboveId(null);
                                            }}
                                          >
                                            <input
                                              type="number"
                                              min={0}
                                              value={freeAboveDraft}
                                              onChange={(e) =>
                                                setFreeAboveDraft(e.target.value)
                                              }
                                              placeholder="₹ min"
                                              aria-label="Free delivery threshold in rupees"
                                              className="min-h-8 w-18 rounded-md border border-border bg-surface px-2 text-xs text-navy"
                                            />
                                            <button
                                              type="submit"
                                              className="inline-flex min-h-8 items-center rounded-md bg-navy px-2 text-xs font-semibold text-ivory"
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
                                                area.freeAbovePaise &&
                                                  area.freeAbovePaise > 0
                                                  ? String(
                                                      Math.round(area.freeAbovePaise / 100),
                                                    )
                                                  : "",
                                              );
                                            }}
                                            className="inline-flex min-h-8 items-center rounded-md border border-border bg-surface px-2 text-xs font-semibold text-navy hover:border-gold"
                                          >
                                            {area.freeAbovePaise &&
                                            area.freeAbovePaise > 0
                                              ? `Free ≥ ${formatInrFromPaise(area.freeAbovePaise)}`
                                              : "+ Free ≥ ₹"}
                                          </button>
                                        )}

                                        <button
                                          type="button"
                                          aria-pressed={active}
                                          onClick={() =>
                                            updateArea(area.id, { isActive: !active })
                                          }
                                          className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-colors ${
                                            active
                                              ? "border border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800"
                                              : "border border-border bg-surface text-cocoa hover:border-navy hover:text-navy"
                                          }`}
                                        >
                                          <span
                                            className={`size-1.5 rounded-full ${
                                              active ? "bg-white" : "bg-cocoa/50"
                                            }`}
                                          />
                                          <span>{active ? "ON" : "OFF"}</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            deleteArea(
                                              area.id,
                                              `${area.label} (${area.pincodePrefix})`,
                                            )
                                          }
                                          className="inline-flex min-h-8 items-center rounded-md border border-border bg-surface px-2 text-xs font-semibold text-cocoa hover:text-navy"
                                        >
                                          {isOwner ? "Delete" : "Request Removal"}
                                        </button>
                                      </div>
                                    </li>
                                  );
                                })}
                              </ul>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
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
