"use client";

import { useEffect, useState } from "react";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { AdminShell } from "../../../components/admin-shell";
import {
  executeOwnerDeleteOrRequest,
  useAdminSession,
} from "../../../lib/use-admin-role";

interface AdminQuote {
  referenceCode: string;
  customerName: string;
  contact: string;
  occasion: string;
  tiersOrWeight: string;
  eventDate: string;
  brief: string;
  status: string;
  quotedAmountPaise: number | null;
  adminNote: string | null;
}

export default function AdminQuotesPage() {
  const { isOwner } = useAdminSession();
  const [quotes, setQuotes] = useState<AdminQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [quoteInputs, setQuoteInputs] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState("");

  const loadQuotes = async () => {
    const res = await fetch("/api/admin/quotes", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { data: { quotes: AdminQuote[] } };
      setQuotes(json.data.quotes);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/quotes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: { quotes: AdminQuote[] } } | null) => {
        if (!active) return;
        if (json?.data?.quotes) setQuotes(json.data.quotes);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sendQuote = async (referenceCode: string) => {
    const rupees = Number(quoteInputs[referenceCode] ?? "3500");
    const res = await fetch(
      `/api/admin/quotes/${encodeURIComponent(referenceCode)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status: "quoted",
          quotedAmountPaise: Math.round(rupees * 100),
          adminNote: "Quotation prepared by BAKINFY Varanasi pastry team.",
        }),
      },
    );
    if (res.ok) {
      await loadQuotes();
    }
  };

  const deleteQuote = async (referenceCode: string, customerName: string) => {
    const result = await executeOwnerDeleteOrRequest({
      isOwner,
      deleteUrl: `/api/admin/quotes/${encodeURIComponent(referenceCode)}`,
      entityType: "quote",
      targetKey: referenceCode,
      targetLabel: `${referenceCode} (${customerName})`,
    });
    setStatusMsg(result.message);
    if (result.outcome === "deleted") {
      await loadQuotes();
    }
  };

  return (
    <AdminShell>
      <header className="border-b border-border pb-5">
        <h1 className="font-display text-3xl font-medium text-navy sm:text-4xl">
          Custom-Cake Quotes
        </h1>
        <p className="mt-1 text-sm text-cocoa">
          Review celebration cake briefs and send itemised INR quotations.
        </p>
      </header>

      {statusMsg ? (
        <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-surface p-3 text-sm font-medium text-navy">
          {statusMsg}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-4">
        {loading ? (
          <p className="text-sm text-cocoa">Loading quotes…</p>
        ) : (
          quotes.map((quote) => (
            <article
              key={quote.referenceCode}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-navy">
                    {quote.referenceCode}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-navy">
                    {quote.customerName} · {quote.occasion}
                  </h2>
                  <p className="text-xs text-cocoa">
                    {quote.tiersOrWeight} · {quote.eventDate} · {quote.contact}
                  </p>
                </div>
                <span className="rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground capitalize">
                  {quote.status.replace(/_/g, " ")}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-cocoa">{quote.brief}</p>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                {quote.quotedAmountPaise ? (
                  <p className="text-sm font-semibold text-navy">
                    Quoted: {formatInrFromPaise(quote.quotedAmountPaise)}
                  </p>
                ) : null}
                <input
                  type="number"
                  min={500}
                  aria-label={`INR quote amount for ${quote.referenceCode}`}
                  value={quoteInputs[quote.referenceCode] ?? "3500"}
                  onChange={(e) =>
                    setQuoteInputs((prev) => ({
                      ...prev,
                      [quote.referenceCode]: e.target.value,
                    }))
                  }
                  className="min-h-11 w-32 rounded-md border border-border bg-background px-3 py-2 text-sm text-navy"
                />
                <button
                  type="button"
                  onClick={() => sendQuote(quote.referenceCode)}
                  className="bakinfy-pressable inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
                >
                  Send INR Quote
                </button>
                <button
                  type="button"
                  onClick={() => deleteQuote(quote.referenceCode, quote.customerName)}
                  className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-cocoa hover:text-navy"
                >
                  {isOwner ? "Delete Quote" : "Request Removal"}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </AdminShell>
  );
}
