"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "../../../components/admin-shell";
import { OverlayPortal } from "../../../components/overlay-portal";
import {
  executeOwnerDeleteOrRequest,
  useAdminSession,
} from "../../../lib/use-admin-role";

interface AdminOutlet {
  id: string;
  slug: string;
  name: string;
  locality: string;
  city: string;
  addressLine: string;
  pincode: string;
  phone: string;
  hoursLabel: string;
  mapsUrl: string;
  outletType: "Flagship Boutique" | "Café & Patisserie" | "Central Kitchen";
  isPublished: boolean;
}

const OUTLET_TYPES: readonly AdminOutlet["outletType"][] = [
  "Flagship Boutique",
  "Café & Patisserie",
  "Central Kitchen",
];

export default function AdminLocationsPage() {
  const { isOwner } = useAdminSession();
  const [outlets, setOutlets] = useState<AdminOutlet[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [editing, setEditing] = useState<AdminOutlet | null>(null);

  const [name, setName] = useState("");
  const [locality, setLocality] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("");
  const [phone, setPhone] = useState("+91 83180 00757");
  const [hoursLabel, setHoursLabel] = useState("Hours TBD");
  const [mapsUrl, setMapsUrl] = useState("");
  const [outletType, setOutletType] =
    useState<AdminOutlet["outletType"]>("Flagship Boutique");

  const loadOutlets = async () => {
    const res = await fetch("/api/admin/locations", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { data: { outlets: AdminOutlet[] } };
      setOutlets(json.data.outlets);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/locations", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: { outlets: AdminOutlet[] } } | null) => {
        if (!active) return;
        if (json?.data?.outlets) setOutlets(json.data.outlets);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name,
        locality,
        city: "Varanasi, Uttar Pradesh",
        addressLine,
        pincode,
        phone,
        hoursLabel,
        mapsUrl,
        outletType,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setName("");
      setAddressLine("");
      setMapsUrl("");
      setStatusMsg("Outlet added and published to /locations.");
      await loadOutlets();
    } else {
      const err = (await res.json()) as { error?: { message?: string } };
      setStatusMsg(err.error?.message ?? "Unable to create outlet.");
    }
  };

  const handleSaveEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setStatusMsg("");
    const res = await fetch(
      `/api/admin/locations/${encodeURIComponent(editing.id)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: editing.name,
          locality: editing.locality,
          city: editing.city,
          addressLine: editing.addressLine,
          pincode: editing.pincode,
          phone: editing.phone,
          hoursLabel: editing.hoursLabel,
          mapsUrl: editing.mapsUrl,
          outletType: editing.outletType,
          isPublished: editing.isPublished,
        }),
      },
    );
    if (res.ok) {
      setStatusMsg(`Saved "${editing.name}" on /locations.`);
      setEditing(null);
      await loadOutlets();
    } else {
      setStatusMsg("Unable to save outlet changes.");
    }
  };

  const handleTogglePublish = async (outlet: AdminOutlet) => {
    const res = await fetch(
      `/api/admin/locations/${encodeURIComponent(outlet.id)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isPublished: !outlet.isPublished }),
      },
    );
    if (res.ok) {
      setStatusMsg(
        !outlet.isPublished
          ? `${outlet.name} is now published on /locations.`
          : `${outlet.name} is now hidden from /locations.`,
      );
      await loadOutlets();
    }
  };

  const handleDelete = async (id: string, outletName: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/locations/${encodeURIComponent(id)}`,
      entityType: "outlet",
      targetKey: id,
      targetLabel: outletName,
    });
    setStatusMsg(result.message);
    setEditing(null);
    if (result.outcome === "deleted") {
      await loadOutlets();
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Store Locations &amp; Hours
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Publish and update Varanasi bakery outlets shown on /locations.
        </p>
      </header>

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      <section className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl font-medium text-navy">
          Add New Outlet
        </h2>
        <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label htmlFor="loc-name" className="block text-xs font-semibold text-navy">
              Outlet Name
            </label>
            <input
              id="loc-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. BAKINFY Sigra Boutique"
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label htmlFor="loc-type" className="block text-xs font-semibold text-navy">
              Outlet Type
            </label>
            <select
              id="loc-type"
              value={outletType}
              onChange={(e) =>
                setOutletType(e.target.value as AdminOutlet["outletType"])
              }
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            >
              {OUTLET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="loc-locality" className="block text-xs font-semibold text-navy">
              Locality
            </label>
            <input
              id="loc-locality"
              type="text"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="loc-address" className="block text-xs font-semibold text-navy">
              Full Street Address
            </label>
            <input
              id="loc-address"
              type="text"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="Shop 4, Lanka Main Road, Varanasi"
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label htmlFor="loc-pincode" className="block text-xs font-semibold text-navy">
              Pincode
            </label>
            <input
              id="loc-pincode"
              type="text"
              required
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label htmlFor="loc-phone" className="block text-xs font-semibold text-navy">
              Phone
            </label>
            <input
              id="loc-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="loc-hours" className="block text-xs font-semibold text-navy">
              Operating Hours
            </label>
            <input
              id="loc-hours"
              type="text"
              value={hoursLabel}
              onChange={(e) => setHoursLabel(e.target.value)}
              placeholder="e.g. Daily 10:00 AM – 10:00 PM"
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
            />
          </div>
          <div className="lg:col-span-2 flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor="loc-maps" className="block text-xs font-semibold text-navy">
                Google Maps Link (optional)
              </label>
              <input
                id="loc-maps"
                type="text"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
              />
            </div>
            <button
              type="submit"
              className="bakinfy-pressable inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Add Outlet
            </button>
          </div>
        </form>
      </section>

      <OverlayPortal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        ariaLabel={editing ? `Edit Outlet: ${editing.name}` : "Edit Outlet"}
        align="center"
      >
        {editing ? (
          <section className="mx-auto my-4 w-full max-w-2xl rounded-2xl border-2 border-gold bg-surface p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-display text-2xl font-medium text-navy">
                Edit Outlet: {editing.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-navy">Name</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Type</label>
                <select
                  value={editing.outletType}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      outletType: e.target.value as AdminOutlet["outletType"],
                    })
                  }
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                >
                  {OUTLET_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Locality</label>
                <input
                  type="text"
                  required
                  value={editing.locality}
                  onChange={(e) => setEditing({ ...editing, locality: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-navy">Address</label>
                <input
                  type="text"
                  required
                  value={editing.addressLine}
                  onChange={(e) => setEditing({ ...editing, addressLine: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Pincode</label>
                <input
                  type="text"
                  required
                  value={editing.pincode}
                  onChange={(e) => setEditing({ ...editing, pincode: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Phone</label>
                <input
                  type="text"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Hours</label>
                <input
                  type="text"
                  value={editing.hoursLabel}
                  onChange={(e) => setEditing({ ...editing, hoursLabel: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Google Maps URL</label>
                <input
                  type="text"
                  value={editing.mapsUrl}
                  onChange={(e) => setEditing({ ...editing, mapsUrl: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-navy"
                />
              </div>
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-navy sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editing.isPublished}
                  onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                  className="h-4 w-4 accent-navy"
                />
                Published on /locations
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => handleDelete(editing.id, editing.name)}
                  className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-4 text-xs font-semibold text-cocoa"
                >
                  {isOwner ? "Delete Outlet" : "Request Outlet Removal"}
                </button>
                <button
                  type="submit"
                  className="bakinfy-pressable inline-flex min-h-11 items-center rounded-md bg-primary px-6 text-xs font-semibold text-primary-foreground"
                >
                  Save Outlet
                </button>
              </div>
            </form>
          </section>
        ) : null}
      </OverlayPortal>

      <section className="mt-6 flex flex-col gap-4">
        {loading ? (
          <p className="text-sm text-cocoa">Loading outlets…</p>
        ) : (
          outlets.map((outlet) => (
            <article
              key={outlet.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-surface p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-medium text-navy">
                    {outlet.name}
                  </h3>
                  <span className="rounded-sm bg-background px-2 py-0.5 text-[11px] font-semibold text-cocoa">
                    {outlet.outletType}
                  </span>
                  <span className="rounded-sm bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-navy">
                    {outlet.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-cocoa">
                  {outlet.addressLine} · {outlet.locality}, {outlet.city} ({outlet.pincode})
                </p>
                <p className="mt-1 text-xs text-cocoa">
                  Hours: {outlet.hoursLabel} · Phone: {outlet.phone}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(outlet)}
                  className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 text-xs font-semibold text-navy"
                >
                  {outlet.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...outlet })}
                  className="bakinfy-pressable inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground"
                >
                  Edit Outlet
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </AdminShell>
  );
}
