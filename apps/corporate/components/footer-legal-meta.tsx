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
    ? (() => {
        const line = primaryOutlet.addressLine.trim();
        const city = primaryOutlet.city.trim();
        const needsCity =
          city.length > 0 && !line.toLowerCase().includes(city.toLowerCase());
        const base = needsCity ? `${line}, ${city}` : line;
        return primaryOutlet.pincode
          ? `${base} - ${primaryOutlet.pincode}`
          : base;
      })()
    : profile.addressLine;

  const hasFssai = isPopulatedValue(profile.fssai);
  const hasGstin = isPopulatedValue(profile.gstin);

  return (
    <div>
      <h2 className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase sm:text-xs">
        Company
      </h2>
      <div className="mt-2 sm:mt-3">
        <h3 className="text-[11px] font-semibold tracking-[0.08em] text-ivory uppercase sm:text-xs">
          Copyright &amp; Address
        </h3>
        <p className="mt-1 break-words text-[11px] leading-4 text-ivory/80 sm:mt-2 sm:text-sm sm:leading-5">
          © 2026 {profile.legalName || "BAKINFY"} · 100% Eggless Artisan Bakery ·{" "}
          {addressText || "Varanasi, India"}
        </p>
        {hasFssai || hasGstin ? (
          <p className="mt-1.5 font-mono text-[10px] text-gold/90 sm:mt-2 sm:text-[11px]">
            {hasFssai ? `FSSAI: ${profile.fssai}` : ""}
            {hasFssai && hasGstin ? " · " : ""}
            {hasGstin ? `GSTIN: ${profile.gstin}` : ""}
          </p>
        ) : null}
      </div>
    </div>
  );
}
