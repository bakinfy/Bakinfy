import { BAKINFY_CONTACT } from "../lib/corporate-data";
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
  const fallbackOutletAddress = (() => {
    if (!primaryOutlet) return "";
    const line = primaryOutlet.addressLine.trim();
    const city = primaryOutlet.city.trim();
    const parts = [line];
    if (city && !line.toLowerCase().includes(city.toLowerCase())) {
      parts.push(city);
    }
    const base = parts.filter(Boolean).join(", ");
    const pin = primaryOutlet.pincode.trim();
    return pin && !base.includes(pin) ? `${base} - ${pin}` : base;
  })();

  const addressText = isPopulatedValue(profile.addressLine)
    ? profile.addressLine.trim()
    : fallbackOutletAddress || "Varanasi, Uttar Pradesh, India";

  const hasFssai = isPopulatedValue(profile.fssai);
  const hasGstin = isPopulatedValue(profile.gstin);
  const email = isPopulatedValue(profile.email)
    ? profile.email
    : BAKINFY_CONTACT.email;
  const phone = isPopulatedValue(profile.phone)
    ? profile.phone
    : BAKINFY_CONTACT.phoneDisplay;
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  return (
    <div>
      <h2 className="text-sm font-semibold tracking-[0.14em] text-gold uppercase">
        Company
      </h2>
      <div className="mt-3 flex flex-col gap-2 text-sm leading-6 text-ivory/85">
        <p className="font-medium text-ivory">
          {profile.legalName || "BAKINFY Artisan Bakery"}
        </p>
        <p className="break-words text-ivory/80">{addressText}</p>
        <a
          href={`mailto:${email}`}
          className="inline-flex min-h-7 items-center break-all text-ivory/90 hover:text-gold"
        >
          {email}
        </a>
        <a
          href={telHref}
          className="inline-flex min-h-7 items-center text-ivory/90 hover:text-gold"
        >
          {phone}
        </a>
        {hasFssai ? (
          <p className="font-mono text-[11px] text-gold/90">
            FSSAI: {profile.fssai}
          </p>
        ) : null}
        {hasGstin ? (
          <p className="font-mono text-[11px] text-gold/90">
            GSTIN: {profile.gstin}
          </p>
        ) : null}
        <p className="pt-1 text-xs text-ivory/60">
          © 2026 {profile.tradeName || "BAKINFY"}
        </p>
      </div>
    </div>
  );
}
