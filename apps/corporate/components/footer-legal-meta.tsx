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
  const addressText = (() => {
    if (!primaryOutlet) return profile.addressLine;
    const parts = [primaryOutlet.addressLine.trim()];
    const cityTrimmed = primaryOutlet.city.trim();
    if (
      cityTrimmed &&
      !parts[0]!.toLowerCase().includes(cityTrimmed.toLowerCase())
    ) {
      parts.push(cityTrimmed);
    }
    const base = parts.filter(Boolean).join(", ");
    const pinTrimmed = primaryOutlet.pincode.trim();
    return pinTrimmed && !base.includes(pinTrimmed)
      ? `${base} - ${pinTrimmed}`
      : base;
  })();

  const hasFssai = isPopulatedValue(profile.fssai);
  const hasGstin = isPopulatedValue(profile.gstin);

  return (
    <div className="mt-6 border-t border-white/10 pt-5 text-left text-xs leading-5 text-ivory/75 sm:text-[13px]">
      <p>
        © 2026 {profile.legalName || "BAKINFY"} · 100% Eggless Artisan Bakery ·{" "}
        {addressText || "Varanasi, India"}
      </p>
      {hasFssai || hasGstin ? (
        <p className="mt-1 font-mono text-[11px] text-gold/90">
          {hasFssai ? `FSSAI: ${profile.fssai}` : ""}
          {hasFssai && hasGstin ? " · " : ""}
          {hasGstin ? `GSTIN: ${profile.gstin}` : ""}
        </p>
      ) : null}
    </div>
  );
}
