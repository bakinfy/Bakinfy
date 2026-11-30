import {
  fetchLiveDeliverySummary,
  fetchLiveInvoiceProfile,
} from "../lib/live-catalogue";

function isPopulatedValue(value: string | undefined): boolean {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 && trimmed.toUpperCase() !== "TBD";
}

export async function FooterLegalMeta() {
  const [profile, delivery] = await Promise.all([
    fetchLiveInvoiceProfile(),
    fetchLiveDeliverySummary(),
  ]);

  const primaryOutlet = delivery.outlets[0] ?? null;
  const addressText = primaryOutlet
    ? `${primaryOutlet.addressLine}, ${primaryOutlet.city}${primaryOutlet.pincode ? ` - ${primaryOutlet.pincode}` : ""}`
    : profile.addressLine;

  const hasFssai = isPopulatedValue(profile.fssai);
  const hasGstin = isPopulatedValue(profile.gstin);

  return (
    <div className="mt-3 flex flex-col items-center gap-1.5 text-center text-xs leading-5 text-ivory/80 sm:text-sm">
      <p>
        © 2026 {profile.legalName || "BAKINFY"} · 100% Eggless Artisan Bakery ·{" "}
        {addressText || "Varanasi, India"}
      </p>
      {hasFssai || hasGstin ? (
        <p className="font-mono text-[11px] text-gold/90">
          {hasFssai ? `FSSAI: ${profile.fssai}` : ""}
          {hasFssai && hasGstin ? " · " : ""}
          {hasGstin ? `GSTIN: ${profile.gstin}` : ""}
        </p>
      ) : null}
    </div>
  );
}
