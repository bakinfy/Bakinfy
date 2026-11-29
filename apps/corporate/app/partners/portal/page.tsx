"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";

interface PartnerProduct {
  slug: string;
  title: string;
  categorySlug: string;
  variants: {
    id: string;
    label: string;
    packDetail: string;
    sku: string;
    retailUnitPricePaise?: number | null;
    unitPricePaise: number | null;
  }[];
}

interface PartnerOrder {
  referenceCode: string;
  requestedDispatchDate: string;
  note: string;
  dispatchStatus: string;
  paymentStatus: string;
  adminBilledPaise: number | null;
  hidePricesForPartner: boolean;
  items: {
    slug?: string;
    variantId?: string;
    productTitle: string;
    variantLabel: string;
    quantity: number;
    unitPricePaise: number | null;
  }[];
}

interface StockLog {
  id: string;
  dateLabel: string;
  soldUnits: number;
  remainingUnits: number;
  wastageUnits: number;
  note: string;
}

interface QuantitySlab {
  id: string;
  label: string;
  minUnits: number;
  discountPercent: number;
}

interface PortalPayload {
  partner: {
    id: string;
    shopName: string;
    ownerName: string;
    phone?: string;
    whatsappPhone?: string;
    addressLine?: string;
    pincode?: string;
    googleMapsUrl?: string;
    locality: string;
    city?: string;
    businessType: string;
    hidePrices: boolean;
    discountPercent?: number;
    discountSource?: string;
    discountLabel?: string;
    negotiatedDiscountPercent?: number | null;
    paymentTerms?: string;
  };
  commercialConfig?: {
    minOrderAmountPaise: number;
    minOrderUnits: number;
    quantitySlabs: QuantitySlab[];
    dailyCutoffLabel: string;
    returnPolicyText: string;
  };
  categories?: { slug: string; title: string }[];
  products: PartnerProduct[];
  orders: PartnerOrder[];
  stockLogs: StockLog[];
}

export default function PartnerPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<PortalPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  // Indent cart state: key = `${slug}::${variantId}`, value = qty
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [dispatchDate, setDispatchDate] = useState("Tomorrow Morning (7:00 AM)");
  const [orderNote, setOrderNote] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Daily sell-through log state
  const [soldUnits, setSoldUnits] = useState("0");
  const [remainingUnits, setRemainingUnits] = useState("0");
  const [wastageUnits, setWastageUnits] = useState("0");
  const [logNote, setLogNote] = useState("");

  const loadPortal = async () => {
    const res = await fetch("/api/partners/portal", { cache: "no-store" });
    if (res.status === 401 || res.status === 403) {
      router.push("/partners/login");
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as { data: PortalPayload };
      setData(json.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/partners/portal", { cache: "no-store" })
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          router.push("/partners/login");
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((json: { data?: PortalPayload } | null) => {
        if (!active) return;
        if (json?.data) setData(json.data);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleRepeatLastOrder = () => {
    if (!data || data.orders.length === 0) return;
    const latest = data.orders[0];
    if (!latest) return;
    const nextQty: Record<string, number> = {};
    for (const item of latest.items) {
      if (item.slug && item.variantId) {
        nextQty[`${item.slug}::${item.variantId}`] = item.quantity;
      } else {
        const matchedProd = data.products.find(
          (p) => p.title === item.productTitle,
        );
        const matchedVar = matchedProd?.variants.find(
          (v) => v.label === item.variantLabel,
        );
        if (matchedProd && matchedVar) {
          nextQty[`${matchedProd.slug}::${matchedVar.id}`] = item.quantity;
        }
      }
    }
    setQuantities(nextQty);
    setStatusMsg(`Loaded quantities from ${latest.referenceCode}. Adjust or send order below.`);
  };

  const handleSubmitIndent = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMsg("");
    const items = Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([key, qty]) => {
        const [slug, variantId] = key.split("::");
        return { slug: slug ?? "", variantId: variantId ?? "", quantity: qty };
      });

    if (items.length === 0) {
      setStatusMsg("Enter quantity for at least 1 item before submitting.");
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch("/api/partners/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requestedDispatchDate: dispatchDate,
          note: orderNote,
          items,
        }),
      });
      if (res.ok) {
        setQuantities({});
        setOrderNote("");
        setStatusMsg("Stock order sent to BAKINFY Central Kitchen.");
        await loadPortal();
      } else {
        const err = (await res.json()) as { error?: { message?: string } };
        setStatusMsg(err.error?.message ?? "Unable to submit stock order.");
      }
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleConfirmReceived = async (referenceCode: string) => {
    const res = await fetch(
      `/api/partners/orders/${encodeURIComponent(referenceCode)}/receive`,
      { method: "PATCH" },
    );
    if (res.ok) {
      setStatusMsg(`Confirmed receipt of ${referenceCode}.`);
      await loadPortal();
    }
  };

  const handleLogStock = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await fetch("/api/partners/stock-logs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        dateLabel: new Date().toISOString().slice(0, 10),
        soldUnits: Number(soldUnits) || 0,
        remainingUnits: Number(remainingUnits) || 0,
        wastageUnits: Number(wastageUnits) || 0,
        note: logNote,
      }),
    });
    if (res.ok) {
      setLogNote("");
      setStatusMsg("Daily shop stock log saved for Central Kitchen.");
      await loadPortal();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/partners/auth/logout", { method: "POST" });
    router.push("/partners/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 text-sm text-cocoa">
        Loading Partner Portal…
      </div>
    );
  }

  if (!data) return null;

  const totalSelectedUnits = Object.values(quantities).reduce(
    (sum, q) => sum + (q || 0),
    0,
  );

  // Preview effective discount using same precedence: negotiated override > quantity slab > base wholesale
  const slabs = data.commercialConfig?.quantitySlabs ?? [];
  const qualifyingSlab =
    data.partner.negotiatedDiscountPercent == null
      ? [...slabs]
          .filter((s) => totalSelectedUnits >= s.minUnits)
          .sort((a, b) => b.minUnits - a.minUnits)[0] ?? null
      : null;
  const activeDiscountPercent =
    data.partner.negotiatedDiscountPercent ??
    qualifyingSlab?.discountPercent ??
    data.partner.discountPercent ??
    20;

  const estimatedTotalPaise = data.products.reduce(
    (sum, prod) =>
      sum +
      prod.variants.reduce((vSum, variant) => {
        const qty = quantities[`${prod.slug}::${variant.id}`] ?? 0;
        if (qty <= 0) return vSum;
        const retail = variant.retailUnitPricePaise ?? 0;
        const net =
          activeDiscountPercent > 0
            ? Math.round(retail * (1 - activeDiscountPercent / 100))
            : retail;
        return vSum + qty * (net > 0 ? net : (variant.unitPricePaise ?? 0));
      }, 0),
    0,
  );

  const selectedLinesText = data.products.flatMap((prod) =>
    prod.variants
      .filter((v) => (quantities[`${prod.slug}::${v.id}`] ?? 0) > 0)
      .map(
        (v) =>
          `• ${quantities[`${prod.slug}::${v.id}`]} × ${prod.title} (${v.label})`,
      ),
  );

  const whatsappMessage = [
    `*BAKINFY Partner Stock Order*`,
    `Shop: ${data.partner.shopName} (${data.partner.id})`,
    `Location: ${data.partner.addressLine ? `${data.partner.addressLine}, ` : ""}${data.partner.locality}${data.partner.city ? `, ${data.partner.city}` : ""}`,
    data.partner.googleMapsUrl ? `Maps Pin: ${data.partner.googleMapsUrl}` : "",
    `Dispatch: ${dispatchDate}`,
    orderNote ? `Note: ${orderNote}` : "",
    "",
    selectedLinesText.length > 0
      ? selectedLinesText.join("\n")
      : "(Please call me to note today's stock requirement)",
    !data.partner.hidePrices && selectedLinesText.length > 0
      ? `\nEstimated Total (${activeDiscountPercent}% off): ${formatInrFromPaise(estimatedTotalPaise)}`
      : "",
  ]
    .filter((line) => line !== "")
    .join("\n");

  const whatsappOrderHref = `https://wa.me/918318000757?text=${encodeURIComponent(whatsappMessage)}`;

  const visibleProducts =
    activeCategory === "all"
      ? data.products
      : data.products.filter((p) => p.categorySlug === activeCategory);

  const minUnits = data.commercialConfig?.minOrderUnits ?? 0;
  const minAmount = data.commercialConfig?.minOrderAmountPaise ?? 0;
  const belowMoqUnits = minUnits > 0 && totalSelectedUnits > 0 && totalSelectedUnits < minUnits;
  const belowMoqAmount =
    minAmount > 0 &&
    !data.partner.hidePrices &&
    totalSelectedUnits > 0 &&
    estimatedTotalPaise < minAmount;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.12em] text-cocoa uppercase">
            <span>
              {data.partner.businessType} · {data.partner.locality}
            </span>
            <span className="rounded bg-gold/25 px-2 py-0.5 text-[10px] text-navy">
              Terms: {(data.partner.paymentTerms ?? "cod").toUpperCase()}
            </span>
            {data.partner.googleMapsUrl ? (
              <a
                href={data.partner.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-navy"
              >
                Shop Maps Pin ↗
              </a>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-3xl font-medium text-navy sm:text-4xl">
            {data.partner.shopName}
          </h1>
          <p className="mt-1 text-xs text-cocoa">
            {data.partner.hidePrices
              ? "Indent Mode (Quantity-only ordering — billing handled directly by BAKINFY Central Kitchen)"
              : `Approved Wholesale Partner · ${data.partner.discountLabel ?? `${activeDiscountPercent}% Off Retail MRP`}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="tel:+918318000757"
            className="inline-flex min-h-10 items-center rounded-md border border-border bg-surface px-3.5 text-xs font-semibold text-navy hover:border-gold"
          >
            Call Dispatch
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-10 items-center rounded-md border border-border bg-surface px-4 text-xs font-semibold text-navy hover:border-gold"
          >
            Sign Out
          </button>
        </div>
      </header>

      {data.commercialConfig ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-cocoa">
          <span>
            <strong className="text-navy">Cutoff:</strong>{" "}
            {data.commercialConfig.dailyCutoffLabel}
          </span>
          {minUnits > 0 || minAmount > 0 ? (
            <span>
              <strong className="text-navy">MOQ:</strong>{" "}
              {minUnits > 0 ? `${minUnits} units` : ""}{" "}
              {minAmount > 0 ? `(${formatInrFromPaise(minAmount)} min)` : ""}
            </span>
          ) : null}
          <span>
            <strong className="text-navy">Returns:</strong>{" "}
            {data.commercialConfig.returnPolicyText}
          </span>
        </div>
      ) : null}

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Place Daily Stock Indent */}
        <section className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-medium text-navy">
                Submit Daily Stock Order
              </h2>
              <p className="mt-0.5 text-xs text-cocoa">
                Order online, send instantly via WhatsApp, or call Central Kitchen.
              </p>
            </div>
            {data.orders.length > 0 ? (
              <button
                type="button"
                onClick={handleRepeatLastOrder}
                className="inline-flex min-h-9 items-center rounded-full border border-navy bg-background px-3.5 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
              >
                ↻ Repeat Last Order
              </button>
            ) : null}
          </div>

          {data.categories && data.categories.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`min-h-8 rounded-full px-3 text-[11px] font-semibold ${
                  activeCategory === "all"
                    ? "bg-navy text-ivory"
                    : "border border-border bg-background text-navy"
                }`}
              >
                All Items
              </button>
              {data.categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`min-h-8 rounded-full px-3 text-[11px] font-semibold ${
                    activeCategory === cat.slug
                      ? "bg-navy text-ivory"
                      : "border border-border bg-background text-navy"
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          ) : null}

          <form onSubmit={handleSubmitIndent} className="mt-4 flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy">
                  Dispatch Window
                </label>
                <select
                  value={dispatchDate}
                  onChange={(e) => setDispatchDate(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                >
                  <option value="Tomorrow Morning (7:00 AM)">
                    Tomorrow Morning (7:00 AM)
                  </option>
                  <option value="Same-Day Afternoon (2:00 PM)">
                    Same-Day Afternoon (2:00 PM)
                  </option>
                  <option value="Evening Restock (6:00 PM)">
                    Evening Restock (6:00 PM)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">
                  Kitchen Note (optional)
                </label>
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="e.g. Pack in chilled crates"
                  className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-3 text-xs text-navy"
                />
              </div>
            </div>

            <div className="flex max-h-[420px] flex-col gap-2.5 overflow-y-auto pr-1">
              {visibleProducts.map((product) => (
                <div
                  key={product.slug}
                  className="rounded-xl border border-border bg-background p-3.5"
                >
                  <p className="font-display text-lg font-medium text-navy">
                    {product.title}
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {product.variants.map((variant) => {
                      const key = `${product.slug}::${variant.id}`;
                      const retail = variant.retailUnitPricePaise ?? 0;
                      const previewRate =
                        !data.partner.hidePrices && retail > 0
                          ? Math.round(retail * (1 - activeDiscountPercent / 100))
                          : variant.unitPricePaise;
                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-navy">
                              {variant.label}
                            </span>{" "}
                            <span className="text-cocoa">({variant.packDetail})</span>
                            {previewRate !== null ? (
                              <span className="ml-2 inline-flex flex-wrap items-center gap-1.5">
                                {retail > (previewRate ?? 0) ? (
                                  <span className="text-[11px] text-cocoa line-through">
                                    {formatInrFromPaise(retail)}
                                  </span>
                                ) : null}
                                <span className="font-semibold text-caramel">
                                  {formatInrFromPaise(previewRate)}
                                </span>
                              </span>
                            ) : null}
                          </div>
                          <input
                            type="number"
                            min={0}
                            max={500}
                            aria-label={`Quantity for ${product.title} ${variant.label}`}
                            value={quantities[key] ?? 0}
                            onChange={(e) =>
                              setQuantities((prev) => ({
                                ...prev,
                                [key]: Math.max(0, Number(e.target.value) || 0),
                              }))
                            }
                            className="min-h-9 w-20 rounded-md border border-border bg-surface px-2.5 text-center text-xs font-semibold text-navy"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-background px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-navy">
                  Selected Units: {totalSelectedUnits}
                  {qualifyingSlab ? ` · Slab Unlocked: ${qualifyingSlab.label} (${qualifyingSlab.discountPercent}% off)` : ""}
                </span>
                {!data.partner.hidePrices ? (
                  <span className="font-semibold text-caramel">
                    Estimated Partner Total ({activeDiscountPercent}% off):{" "}
                    {formatInrFromPaise(estimatedTotalPaise)}
                  </span>
                ) : null}
              </div>
              {belowMoqUnits ? (
                <p className="text-[11px] font-medium text-caramel">
                  Add {minUnits - totalSelectedUnits} more unit(s) to meet minimum order ({minUnits} units).
                </p>
              ) : null}
              {belowMoqAmount ? (
                <p className="text-[11px] font-medium text-caramel">
                  Minimum wholesale bill is {formatInrFromPaise(minAmount)}.
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="submit"
                disabled={submittingOrder || belowMoqUnits || belowMoqAmount}
                className="bakinfy-pressable inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
              >
                {submittingOrder ? "Sending Order…" : "Send Stock Order to Factory"}
              </button>
              <a
                href={whatsappOrderHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-navy bg-background px-5 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
              >
                Send Order on WhatsApp →
              </a>
            </div>
          </form>
        </section>

        {/* Right: Dispatch Tracking & Daily Shop Sell-Through */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Factory Dispatch &amp; Deliveries
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {data.orders.length === 0 ? (
                <p className="text-xs text-cocoa">No stock orders placed yet.</p>
              ) : (
                data.orders.map((order) => (
                  <div
                    key={order.referenceCode}
                    className="rounded-xl border border-border bg-background p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-navy">
                        {order.referenceCode}
                      </span>
                      <span className="rounded-sm bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-navy capitalize">
                        {order.dispatchStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-cocoa">
                      {order.requestedDispatchDate}
                    </p>
                    <ul className="mt-2 flex flex-col gap-1 text-xs text-navy">
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          {item.quantity} × {item.productTitle} ({item.variantLabel})
                        </li>
                      ))}
                    </ul>
                    {order.adminBilledPaise !== null ? (
                      <p className="mt-2 text-xs font-semibold text-navy">
                        Billed: {formatInrFromPaise(order.adminBilledPaise)} ({order.paymentStatus})
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {order.dispatchStatus !== "received_by_shop" ? (
                        <button
                          type="button"
                          onClick={() => handleConfirmReceived(order.referenceCode)}
                          className="inline-flex min-h-9 items-center rounded-md border border-navy bg-surface px-3 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
                        >
                          Confirm Stock Received
                        </button>
                      ) : null}
                      <Link
                        href={`/invoice/partner/${encodeURIComponent(order.referenceCode)}`}
                        className="inline-flex min-h-9 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground"
                      >
                        {data.partner.hidePrices ? "Print Challan" : "Print Invoice →"}
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-display text-2xl font-medium text-navy">
              Daily Shop Stock Report
            </h2>
            <p className="mt-1 text-xs text-cocoa">
              Report today&apos;s sold &amp; remaining units to the Central Kitchen.
            </p>
            <form onSubmit={handleLogStock} className="mt-3 grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-navy">Sold</label>
                <input
                  type="number"
                  min={0}
                  value={soldUnits}
                  onChange={(e) => setSoldUnits(e.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-border bg-background px-2 text-xs text-navy"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-navy">Remaining</label>
                <input
                  type="number"
                  min={0}
                  value={remainingUnits}
                  onChange={(e) => setRemainingUnits(e.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-border bg-background px-2 text-xs text-navy"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-navy">Wastage</label>
                <input
                  type="number"
                  min={0}
                  value={wastageUnits}
                  onChange={(e) => setWastageUnits(e.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-border bg-background px-2 text-xs text-navy"
                />
              </div>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Shop note (optional)…"
                className="col-span-3 min-h-9 rounded-md border border-border bg-background px-2.5 text-xs text-navy"
              />
              <button
                type="submit"
                className="col-span-3 inline-flex min-h-10 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
              >
                Submit Daily Report
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
