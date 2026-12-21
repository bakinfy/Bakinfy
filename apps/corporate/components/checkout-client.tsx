"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CrosshairIcon,
} from "./icons";
import { detectCurrentPincode } from "./location-search-box";
import { useStorefront } from "./storefront-provider";

interface ServiceAreaOption {
  id: string;
  label: string;
  city?: string;
  pincodePrefix: string;
  deliveryFeePaise: number;
  freeAbovePaise?: number | null;
}

interface ServiceSlotOption {
  id: string;
  label: string;
  windowLabel: string;
  surchargePaise: number;
}

interface ServiceOutletOption {
  id: string;
  name: string;
  locality: string;
  city: string;
  addressLine: string;
  pincode: string;
}

interface CreatedOrderInfo {
  publicReference: string;
  guestToken: string;
  totalPaise: number;
  razorpay: {
    mode?: string;
    keyId?: string;
    orderId: string;
    amountPaise: number;
    currency?: string;
  };
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on?: (
    event: string,
    handler: (response: { error?: { description?: string; reason?: string } }) => void,
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;
  const existing = document.querySelector<HTMLScriptElement>(
    'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
  );
  if (existing) {
    razorpayScriptPromise = new Promise((resolve) => {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
    });
    return razorpayScriptPromise;
  }
  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

const CUSTOMER_PROFILE_STORAGE_KEY = "bakinfy_customer_profile_v1";
const SAVED_ADDRESSES_STORAGE_KEY = "bakinfy_saved_addresses_v1";
const ADDRESS_TAGS = ["Home", "Work", "Other"] as const;
const QUICK_DATE_OPTIONS = ["Today", "Tomorrow", "This Weekend"] as const;

interface SavedCustomerProfile {
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  landmark: string;
  pincode: string;
}

interface SavedDeliveryAddress {
  id: string;
  tag: (typeof ADDRESS_TAGS)[number];
  addressLine1: string;
  landmark: string;
  pincode: string;
}

export function CheckoutClient({
  signedInCustomer = null,
}: {
  signedInCustomer?: {
    name: string;
    email?: string;
    phone?: string;
    provider: "phone" | "email" | "google";
  } | null;
}) {
  const router = useRouter();
  const { bagItems, subtotalPaise, selectedLocation, clearBag, addToBag } =
    useStorefront();

  const [areas, setAreas] = useState<ServiceAreaOption[]>([]);
  const [slots, setSlots] = useState<ServiceSlotOption[]>([]);
  const [outlets, setOutlets] = useState<ServiceOutletOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [manualFulfilment, setManualFulfilment] = useState<
    "delivery" | "pickup" | null
  >(null);
  const fulfilmentMode: "delivery" | "pickup" =
    manualFulfilment ??
    (selectedLocation?.mode === "pickup" ? "pickup" : "delivery");
  const [customerName, setCustomerName] = useState(
    signedInCustomer?.name ?? "",
  );
  const [customerEmail, setCustomerEmail] = useState(
    signedInCustomer?.email ?? "",
  );
  const [customerPhone, setCustomerPhone] = useState(
    signedInCustomer?.phone ?? "",
  );
  const [selectedAreaId, setSelectedAreaId] = useState(
    selectedLocation?.areaId ?? "",
  );
  const [selectedOutletId, setSelectedOutletId] = useState(
    selectedLocation?.outletId ?? "",
  );
  const [addressLine1, setAddressLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pincode, setPincode] = useState(selectedLocation?.pincode ?? "");
  const [deliveryDate, setDeliveryDate] = useState("Tomorrow");
  const [deliverySlotId, setDeliverySlotId] = useState("standard");
  const [hasSavedProfile, setHasSavedProfile] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedDeliveryAddress[]>(
    [],
  );
  const [addressTag, setAddressTag] =
    useState<(typeof ADDRESS_TAGS)[number]>("Home");
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [pendingPayment, setPendingPayment] = useState<CreatedOrderInfo | null>(
    null,
  );
  const [isVerifying, setIsVerifying] = useState(false);

  // Promo coupon state
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountPaise: number;
  } | null>(null);

  useEffect(() => {
    void loadRazorpayCheckoutScript();
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(CUSTOMER_PROFILE_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<SavedCustomerProfile>;
          if (saved.name || saved.email || saved.phone) {
            setCustomerName((prev) => prev || saved.name || "");
            setCustomerEmail((prev) => prev || saved.email || "");
            setCustomerPhone((prev) => prev || saved.phone || "");
            setAddressLine1((prev) => prev || saved.addressLine1 || "");
            setLandmark((prev) => prev || saved.landmark || "");
            setPincode((prev) => prev || saved.pincode || "");
            setHasSavedProfile(true);
          }
        }
        const addrRaw = window.localStorage.getItem(SAVED_ADDRESSES_STORAGE_KEY);
        if (addrRaw) {
          const parsedList = JSON.parse(addrRaw) as SavedDeliveryAddress[];
          if (Array.isArray(parsedList)) {
            setSavedAddresses(parsedList.slice(0, 3));
          }
        }
      } catch {
        // Ignore storage access errors
      }
    });
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsSubmitting(false);
        setIsVerifying(false);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      active = false;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/serviceability?q=", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (json: {
          data?: {
            matchingAreas?: ServiceAreaOption[];
            nearbyOutlets?: ServiceOutletOption[];
            slots?: ServiceSlotOption[];
          };
        } | null) => {
          if (!active) return;
          const liveAreas = json?.data?.matchingAreas ?? [];
          const liveOutlets = json?.data?.nearbyOutlets ?? [];
          const liveSlots = json?.data?.slots ?? [];
          setAreas(liveAreas);
          setOutlets(liveOutlets);
          setSlots(liveSlots);

          if (liveAreas.length > 0 && selectedLocation?.mode === "delivery") {
            const matchedArea =
              liveAreas.find((a) => a.id === selectedLocation.areaId) ??
              liveAreas.find(
                (a) => a.pincodePrefix === selectedLocation.pincode,
              );
            if (matchedArea) {
              setSelectedAreaId((prev) => prev || matchedArea.id);
            }
            if (selectedLocation.pincode) {
              setPincode((prev) => prev || selectedLocation.pincode || "");
            }
          }
          if (liveOutlets.length > 0) {
            const preferredOutlet =
              liveOutlets.find((o) => o.id === selectedLocation?.outletId) ??
              liveOutlets[0]!;
            setSelectedOutletId((prev) => prev || preferredOutlet.id);
          }
          if (liveSlots.length > 0) {
            setDeliverySlotId(liveSlots[0]!.id);
          }
          setLoadingOptions(false);
        },
      )
      .catch(() => {
        if (active) setLoadingOptions(false);
      });
    return () => {
      active = false;
    };
  }, [
    selectedLocation?.mode,
    selectedLocation?.areaId,
    selectedLocation?.pincode,
    selectedLocation?.outletId,
  ]);

  const trimmedPincode = pincode.trim();
  const exactMatchingAreas =
    trimmedPincode.length === 6
      ? areas.filter((a) => a.pincodePrefix === trimmedPincode)
      : [];
  const activeArea =
    exactMatchingAreas.find((a) => a.id === selectedAreaId) ??
    exactMatchingAreas[0];
  const activeSlot = slots.find((s) => s.id === deliverySlotId) ?? slots[0];
  const freeThresholdPaise = activeArea?.freeAbovePaise ?? null;
  const freeDeliveryUnlocked = Boolean(
    freeThresholdPaise &&
      freeThresholdPaise > 0 &&
      subtotalPaise >= freeThresholdPaise,
  );
  const areaDeliveryFeePaise =
    fulfilmentMode === "pickup"
      ? 0
      : freeDeliveryUnlocked
        ? 0
        : (activeArea?.deliveryFeePaise ?? 0);
  const slotSurchargePaise =
    fulfilmentMode === "pickup" ? 0 : (activeSlot?.surchargePaise ?? 0);
  const totalDeliveryPaise = areaDeliveryFeePaise + slotSurchargePaise;
  const discountPaise = appliedCoupon?.discountPaise ?? 0;
  const grandTotalPaise = Math.max(
    100,
    subtotalPaise - discountPaise + totalDeliveryPaise,
  );

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponError("");
    setCouponLoading(true);
    try {
      const res = await fetch("/api/checkout/coupon-preview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          couponCode: code,
          items: bagItems.map((item) => ({
            slug: item.slug,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const json = (await res.json()) as {
        data?: { code: string; description: string; discountPaise: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.data) {
        setAppliedCoupon(null);
        setCouponError(json.error?.message ?? "Invalid promo code.");
        return;
      }
      setAppliedCoupon(json.data);
      setCouponInput(json.data.code);
    } catch {
      setCouponError("Unable to validate promo code.");
    } finally {
      setCouponLoading(false);
    }
  };

  if (bagItems.length === 0 && !pendingPayment) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <h2 className="font-display text-3xl font-medium text-navy">
          Your bag is empty
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-cocoa">
          Add 100% eggless whole cakes, fresh pastries, or cheesecakes to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="bakinfy-pressable mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          <span>Browse Bakery Menu</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    );
  }

  const noServiceConfigured =
    !loadingOptions &&
    ((fulfilmentMode === "delivery" && areas.length === 0) ||
      (fulfilmentMode === "pickup" && outlets.length === 0));

  const launchRazorpayModal = async (orderInfo: CreatedOrderInfo) => {
    setErrorMessage("");
    setIsVerifying(true);
    try {
      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        setErrorMessage("Unable to load Razorpay Checkout script. Please retry.");
        setIsVerifying(false);
        return;
      }
      const rzp = new window.Razorpay({
        key: orderInfo.razorpay.keyId,
        amount: orderInfo.razorpay.amountPaise,
        currency: orderInfo.razorpay.currency ?? "INR",
        name: "BAKINFY",
        description: `Order ${orderInfo.publicReference}`,
        order_id: orderInfo.razorpay.orderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const res = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                publicReference: orderInfo.publicReference,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                guestToken: orderInfo.guestToken,
              }),
            });
            const payload = (await res.json()) as { error?: { message?: string } };
            if (!res.ok) {
              setErrorMessage(
                payload.error?.message ?? "Payment signature verification failed.",
              );
              setIsVerifying(false);
              return;
            }
            clearBag();
            router.push(
              `/order/confirmation/${encodeURIComponent(
                orderInfo.publicReference,
              )}?token=${encodeURIComponent(orderInfo.guestToken)}`,
            );
          } catch {
            setErrorMessage(
              "Unable to verify payment right now. Your order reference is saved — please retry.",
            );
            setIsVerifying(false);
          }
        },
        modal: {
          ondismiss: () => setIsVerifying(false),
        },
        theme: { color: "#182D71" },
      });
      rzp.on?.("payment.failed", (failedEvent) => {
        const desc =
          failedEvent?.error?.description ??
          failedEvent?.error?.reason ??
          "Payment failed or was declined. Please retry.";
        setErrorMessage(desc);
        setIsVerifying(false);
      });
      rzp.open();
    } catch {
      setErrorMessage("Error launching Razorpay payment gateway.");
      setIsVerifying(false);
    }
  };

  const handleCreateOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    if (noServiceConfigured) {
      setErrorMessage(
        fulfilmentMode === "delivery"
          ? "No delivery pincodes are published yet. Switch to Shop Pickup or contact BAKINFY."
          : "No pickup shops are published yet.",
      );
      return;
    }
    if (fulfilmentMode === "delivery" && !activeArea) {
      setErrorMessage(
        trimmedPincode.length === 6
          ? `Home delivery is currently unavailable for pincode ${trimmedPincode}. Switch to Shop Pickup or try another pincode.`
          : "Please enter a valid 6-digit pincode to check home delivery.",
      );
      return;
    }
    setIsSubmitting(true);

    try {
      window.localStorage.setItem(
        CUSTOMER_PROFILE_STORAGE_KEY,
        JSON.stringify({
          name: customerName,
          email: customerEmail,
          phone: customerPhone,
          addressLine1,
          landmark,
          pincode,
        } satisfies SavedCustomerProfile),
      );
      if (fulfilmentMode === "delivery" && addressLine1.trim() && pincode.trim()) {
        const entryId = `${pincode.trim()}-${addressLine1.trim().toLowerCase().slice(0, 24)}`;
        const nextEntry: SavedDeliveryAddress = {
          id: entryId,
          tag: addressTag,
          addressLine1: addressLine1.trim(),
          landmark: landmark.trim(),
          pincode: pincode.trim(),
        };
        const updatedList = [
          nextEntry,
          ...savedAddresses.filter((item) => item.id !== entryId),
        ].slice(0, 3);
        setSavedAddresses(updatedList);
        window.localStorage.setItem(
          SAVED_ADDRESSES_STORAGE_KEY,
          JSON.stringify(updatedList),
        );
      }
    } catch {
      // Ignore storage quota errors
    }

    try {
      const res = await fetch("/api/checkout/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fulfilmentMode,
          ...(fulfilmentMode === "pickup"
            ? { pickupOutletId: selectedOutletId }
            : {
                deliveryArea: activeArea?.label ?? "",
                addressLine1,
                landmark: landmark || undefined,
                pincode,
              }),
          customerName,
          customerEmail,
          customerPhone,
          ...(isGift && recipientName.trim()
            ? {
                recipientName: recipientName.trim(),
                recipientPhone: recipientPhone.trim() || undefined,
                giftNote: giftNote.trim() || undefined,
              }
            : {}),
          deliveryDate,
          deliverySlotId,
          ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
          items: bagItems.map((item) => ({
            slug: item.slug,
            variantId: item.variantId,
            quantity: item.quantity,
            cakeMessage: item.cakeMessage,
            flavourPreference: item.flavourPreference,
          })),
        }),
      });

      const payload = (await res.json()) as {
        data?: CreatedOrderInfo;
        error?: { message?: string };
      };

      if (!res.ok || !payload.data) {
        setErrorMessage(
          payload.error?.message ?? "Please check your delivery and contact details.",
        );
        return;
      }

      setPendingPayment(payload.data);
      if (
        payload.data.razorpay.mode &&
        payload.data.razorpay.mode !== "local_sandbox"
      ) {
        void launchRazorpayModal(payload.data);
      }
    } catch {
      setErrorMessage("Network error while creating order. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRazorpayModal = async () => {
    if (!pendingPayment) return;
    await launchRazorpayModal(pendingPayment);
  };

  const handleSandboxVerify = async (outcome: "success" | "failure") => {
    if (!pendingPayment) return;
    setErrorMessage("");
    setIsVerifying(true);

    try {
      const res = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          publicReference: pendingPayment.publicReference,
          razorpayOrderId: pendingPayment.razorpay.orderId,
          sandboxOutcome: outcome,
          guestToken: pendingPayment.guestToken,
        }),
      });

      const payload = (await res.json()) as {
        data?: { paymentStatus?: string };
        error?: { message?: string };
      };

      if (!res.ok) {
        setErrorMessage(
          payload.error?.message ??
            "Payment was not verified. Your order remains safe — you may retry payment.",
        );
        return;
      }

      clearBag();
      router.push(
        `/order/confirmation/${encodeURIComponent(
          pendingPayment.publicReference,
        )}?token=${encodeURIComponent(pendingPayment.guestToken)}`,
      );
    } catch {
      setErrorMessage("Unable to verify Razorpay payment. Please retry.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <form
        onSubmit={handleCreateOrder}
        className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8 lg:col-span-7"
      >
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-caramel/40 bg-background p-4 text-sm text-cocoa"
          >
            <AlertCircleIcon className="mt-0.5 size-5 shrink-0 text-caramel" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-medium text-navy">
              1. Express Contact Details
            </h2>
            {hasSavedProfile ? (
              <button
                type="button"
                onClick={() => {
                  setCustomerName("");
                  setCustomerEmail("");
                  setCustomerPhone("");
                  setAddressLine1("");
                  setLandmark("");
                  setHasSavedProfile(false);
                  try {
                    window.localStorage.removeItem(CUSTOMER_PROFILE_STORAGE_KEY);
                  } catch {
                    // Ignore
                  }
                }}
                className="text-xs font-semibold text-caramel underline hover:text-navy"
              >
                Clear saved details
              </button>
            ) : signedInCustomer ? (
              <span className="text-xs font-semibold text-emerald-700">
                Signed in via{" "}
                {signedInCustomer.provider === "google"
                  ? "Google"
                  : signedInCustomer.provider === "phone"
                    ? "Phone"
                    : "Email"}{" "}
                ·{" "}
                <Link href="/account" className="underline">
                  Account
                </Link>
              </span>
            ) : (
              <span className="text-xs font-medium text-cocoa">
                Guest checkout ready ·{" "}
                <Link
                  href="/login?next=%2Fcheckout"
                  className="font-semibold whitespace-nowrap text-navy underline hover:text-caramel"
                >
                  Sign in (Google / Email)
                </Link>
              </span>
            )}
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="co-name" className="block text-sm font-semibold text-navy">
                Full name
              </label>
              <input
                id="co-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ananya Verma"
                className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
              />
            </div>

            <div>
              <label htmlFor="co-email" className="block text-sm font-semibold text-navy">
                Email address
              </label>
              <input
                id="co-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="ananya@example.com"
                className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
              />
            </div>

            <div>
              <label htmlFor="co-phone" className="block text-sm font-semibold text-navy">
                Mobile number
              </label>
              <input
                id="co-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={isGift}
                  onChange={(e) => setIsGift(e.target.checked)}
                  className="size-4 accent-navy"
                />
                <span>Ordering for someone else? (Add recipient &amp; gift card note)</span>
              </label>
            </div>

            {isGift ? (
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-gold/40 bg-background p-4 sm:col-span-2 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-recipient-name" className="block text-xs font-semibold text-navy uppercase">
                    Recipient Name
                  </label>
                  <input
                    id="co-recipient-name"
                    type="text"
                    required={isGift}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Who is receiving the cake?"
                    className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-surface px-3 py-2 text-base text-navy"
                  />
                </div>
                <div>
                  <label htmlFor="co-recipient-phone" className="block text-xs font-semibold text-navy uppercase">
                    Recipient Mobile (For Rider)
                  </label>
                  <input
                    id="co-recipient-phone"
                    type="tel"
                    required={isGift}
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-surface px-3 py-2 text-base text-navy"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-gift-note" className="block text-xs font-semibold text-navy uppercase">
                    Gift Card Note (Optional)
                  </label>
                  <input
                    id="co-gift-note"
                    type="text"
                    maxLength={200}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Short card note enclosed with the order"
                    className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-surface px-3 py-2 text-base text-navy"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium text-navy">
              2. Pincode Delivery or Shop Pickup
            </h2>
            <div className="inline-flex rounded-lg border border-border bg-background p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setManualFulfilment("delivery")}
                className={`min-h-9 rounded-md px-3 ${
                  fulfilmentMode === "delivery"
                    ? "bg-primary text-primary-foreground"
                    : "text-navy"
                }`}
              >
                Home Delivery
              </button>
              <button
                type="button"
                onClick={() => setManualFulfilment("pickup")}
                className={`min-h-9 rounded-md px-3 ${
                  fulfilmentMode === "pickup"
                    ? "bg-primary text-primary-foreground"
                    : "text-navy"
                }`}
              >
                Shop Pickup (₹0)
              </button>
            </div>
          </div>

          {loadingOptions ? (
            <p className="mt-4 text-xs text-cocoa">Loading live pincodes &amp; shops…</p>
          ) : fulfilmentMode === "delivery" ? (
            areas.length === 0 ? (
              <div className="mt-4 rounded-xl border border-caramel/40 bg-background p-4 text-xs text-cocoa">
                No delivery pincodes are configured in Admin yet. Add a pincode in Admin → Delivery &amp; Slots, or switch to{" "}
                <button
                  type="button"
                  onClick={() => setManualFulfilment("pickup")}
                  className="font-semibold text-navy underline"
                >
                  Shop Pickup
                </button>
                .
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {savedAddresses.length > 0 ? (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold tracking-wider text-cocoa uppercase">
                      Saved Delivery Addresses
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {savedAddresses.map((saved) => {
                        const isCurrent =
                          pincode.trim() === saved.pincode &&
                          addressLine1.trim() === saved.addressLine1;
                        return (
                          <button
                            key={saved.id}
                            type="button"
                            onClick={() => {
                              setPincode(saved.pincode);
                              setAddressLine1(saved.addressLine1);
                              setLandmark(saved.landmark);
                              setAddressTag(saved.tag);
                              const match = areas.find(
                                (a) => a.pincodePrefix === saved.pincode,
                              );
                              if (match) setSelectedAreaId(match.id);
                            }}
                            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                              isCurrent
                                ? "border-navy bg-navy text-ivory"
                                : "border-border bg-background text-navy hover:border-gold"
                            }`}
                          >
                            <span className="font-semibold">{saved.tag}</span>
                            <span className="opacity-75">
                              · {saved.addressLine1.slice(0, 22)}
                              {saved.addressLine1.length > 22 ? "…" : ""} ({saved.pincode})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                <div className="sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="co-pincode" className="block text-sm font-semibold text-navy">
                      Delivery Pincode
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        setDetectingGps(true);
                        setGpsError("");
                        const res = await detectCurrentPincode();
                        setDetectingGps(false);
                        if (!res.ok) {
                          setGpsError(res.message);
                          return;
                        }
                        if (!res.pincode) {
                          setGpsError(
                            "Could not detect a 6-digit pincode here. Please enter it manually.",
                          );
                          return;
                        }
                        setPincode(res.pincode);
                        const match = areas.find(
                          (a) => a.pincodePrefix === res.pincode,
                        );
                        if (match) setSelectedAreaId(match.id);
                      }}
                      disabled={detectingGps}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy transition-colors hover:text-caramel disabled:opacity-60"
                    >
                      <CrosshairIcon
                        className={`size-3.5 text-caramel ${detectingGps ? "animate-spin" : ""}`}
                      />
                      <span>
                        {detectingGps ? "Detecting pincode…" : "Use current location"}
                      </span>
                    </button>
                  </div>
                  <input
                    id="co-pincode"
                    type="text"
                    inputMode="numeric"
                    required
                    minLength={6}
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setPincode(digits);
                      setGpsError("");
                      if (digits.length === 6) {
                        const firstMatch = areas.find(
                          (a) => a.pincodePrefix === digits,
                        );
                        if (firstMatch) setSelectedAreaId(firstMatch.id);
                      }
                    }}
                    placeholder="Enter 6-digit pincode (e.g. 221005)"
                    className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
                  />
                  {gpsError ? (
                    <p className="mt-1.5 text-xs text-red-700" role="status">
                      {gpsError}
                    </p>
                  ) : null}

                  {trimmedPincode.length < 6 ? (
                    <p className="mt-2 text-xs text-cocoa">
                      Enter your 6-digit pincode to verify home delivery availability and fee.
                    </p>
                  ) : activeArea ? (
                    <div className="mt-2.5 space-y-2 rounded-lg border border-emerald-600/35 bg-emerald-50/70 px-3.5 py-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-emerald-900">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <CheckCircleIcon className="size-4 shrink-0 text-emerald-700" />
                          Delivering to {activeArea.label} ({activeArea.pincodePrefix})
                        </span>
                        <span className="font-semibold tabular-nums text-emerald-800">
                          {activeArea.deliveryFeePaise === 0 ? (
                            "Free delivery"
                          ) : freeDeliveryUnlocked ? (
                            <>
                              <span className="mr-1.5 line-through opacity-60">
                                {formatInrFromPaise(activeArea.deliveryFeePaise)}
                              </span>
                              FREE delivery
                            </>
                          ) : (
                            `Delivery ${formatInrFromPaise(activeArea.deliveryFeePaise)}`
                          )}
                        </span>
                      </div>
                      {!freeDeliveryUnlocked &&
                      freeThresholdPaise &&
                      freeThresholdPaise > 0 &&
                      activeArea.deliveryFeePaise > 0 ? (
                        <p className="text-[11px] font-medium text-emerald-900/80">
                          Add {formatInrFromPaise(Math.max(0, freeThresholdPaise - subtotalPaise))} more to unlock FREE delivery in this pincode.
                        </p>
                      ) : null}
                      {exactMatchingAreas.length > 1 ? (
                        exactMatchingAreas.length <= 5 ? (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[11px] font-medium text-emerald-900/80">
                              Select locality / village:
                            </span>
                            {[...exactMatchingAreas]
                              .sort((a, b) => a.label.localeCompare(b.label))
                              .map((area) => {
                                const selected = area.id === activeArea.id;
                                return (
                                  <button
                                    key={area.id}
                                    type="button"
                                    onClick={() => setSelectedAreaId(area.id)}
                                    className={`min-h-8 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                                      selected
                                        ? "border-navy bg-navy text-ivory"
                                        : "border-emerald-700/30 bg-background text-navy hover:border-navy"
                                    }`}
                                  >
                                    {area.label} &middot;{" "}
                                    {area.deliveryFeePaise === 0
                                      ? "Free"
                                      : formatInrFromPaise(area.deliveryFeePaise)}
                                  </button>
                                );
                              })}
                          </div>
                        ) : (
                          <div className="pt-1.5">
                            <label
                              htmlFor="co-locality"
                              className="block text-[11px] font-semibold text-emerald-900"
                            >
                              Select your locality / village in {trimmedPincode} ({exactMatchingAreas.length} areas)
                            </label>
                            <select
                              id="co-locality"
                              value={activeArea.id}
                              onChange={(e) => setSelectedAreaId(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-md border border-emerald-700/35 bg-background px-3 py-1.5 text-base font-medium text-navy sm:text-xs"
                            >
                              {[...exactMatchingAreas]
                                .sort((a, b) => a.label.localeCompare(b.label))
                                .map((area) => (
                                  <option key={area.id} value={area.id}>
                                    {area.label} —{" "}
                                    {area.deliveryFeePaise === 0
                                      ? "Free delivery"
                                      : formatInrFromPaise(area.deliveryFeePaise)}
                                  </option>
                                ))}
                            </select>
                          </div>
                        )
                      ) : null}
                    </div>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs text-red-800">
                      <span>
                        Home delivery is currently unavailable for pincode{" "}
                        <strong>{trimmedPincode}</strong>.
                      </span>
                      <div className="flex items-center gap-3">
                        {outlets.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => setManualFulfilment("pickup")}
                            className="font-semibold text-navy underline hover:text-caramel"
                          >
                            Switch to Shop Pickup (₹0)
                          </button>
                        ) : null}
                        <a
                          href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(`Hi BAKINFY, can you deliver an order to pincode ${trimmedPincode}?`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-emerald-800 underline hover:text-emerald-950"
                        >
                          Ask on WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="co-address" className="block text-sm font-semibold text-navy">
                    House / Flat / Street Address
                  </label>
                  <input
                    id="co-address"
                    type="text"
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="House No, Flat, Street Name"
                    className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
                  />
                </div>

                <div>
                  <label htmlFor="co-landmark" className="block text-sm font-semibold text-navy">
                    Landmark (Optional)
                  </label>
                  <input
                    id="co-landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold text-navy">
                    Save Address As
                  </span>
                  <div className="mt-1.5 flex gap-2">
                    {ADDRESS_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setAddressTag(tag)}
                        className={`min-h-12 flex-1 rounded-md border text-xs font-semibold transition-colors ${
                          addressTag === tag
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-background text-navy hover:border-gold"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-sm font-semibold text-navy">
                    Delivery Date (1-Tap)
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {QUICK_DATE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDeliveryDate(opt)}
                        className={`min-h-11 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                          deliveryDate === opt
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-background text-navy hover:border-gold"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-sm font-semibold text-navy">
                    Time Slot (1-Tap)
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {slots.map((slot) => {
                      const isSelected = deliverySlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setDeliverySlotId(slot.id)}
                          className={`flex min-h-12 flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? "border-navy bg-navy text-ivory"
                              : "border-border bg-background text-navy hover:border-gold"
                          }`}
                        >
                          <span className="text-xs font-semibold">
                            {slot.label}
                          </span>
                          <span
                            className={`text-[11px] ${
                              isSelected ? "text-ivory/80" : "text-cocoa"
                            }`}
                          >
                            {slot.windowLabel}{" "}
                            {slot.surchargePaise > 0
                              ? `· +${formatInrFromPaise(slot.surchargePaise)}`
                              : "· Free"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )
          ) : outlets.length === 0 ? (
            <div className="mt-4 rounded-xl border border-caramel/40 bg-background p-4 text-xs text-cocoa">
              No pickup shops are published in Admin → Locations yet. Add a shop first or switch to Home Delivery.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="co-outlet" className="block text-sm font-semibold text-navy">
                  Select Nearby BAKINFY Shop (₹0 Pickup Fee)
                </label>
                <select
                  id="co-outlet"
                  value={selectedOutletId}
                  onChange={(e) => setSelectedOutletId(e.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-base text-navy"
                >
                  {outlets.map((outlet) => (
                    <option key={outlet.id} value={outlet.id}>
                      {outlet.name} — {outlet.locality}, {outlet.city} ({outlet.pincode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-sm font-semibold text-navy">
                  Pickup Date (1-Tap)
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {QUICK_DATE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDeliveryDate(opt)}
                      className={`min-h-11 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                        deliveryDate === opt
                          ? "border-navy bg-navy text-ivory"
                          : "border-border bg-background text-navy hover:border-gold"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-sm font-semibold text-navy">
                  Pickup Window (1-Tap)
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => {
                    const isSelected = deliverySlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setDeliverySlotId(slot.id)}
                        className={`flex min-h-12 flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-background text-navy hover:border-gold"
                        }`}
                      >
                        <span className="text-xs font-semibold">{slot.label}</span>
                        <span
                          className={`text-[11px] ${
                            isSelected ? "text-ivory/80" : "text-cocoa"
                          }`}
                        >
                          {slot.windowLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            disabled={isSubmitting || noServiceConfigured}
            className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-soft disabled:opacity-60"
          >
            <span>
              {isSubmitting
                ? "Opening Secure Razorpay…"
                : `Pay Now · ${formatInrFromPaise(grandTotalPaise)}`}
            </span>
            <ArrowRightIcon className="size-4" />
          </button>
          <p className="text-center text-xs text-cocoa">
            100% Eggless Kitchen · UPI (GPay · PhonePe · Paytm) · Cards · Instant GST Invoice
          </p>
        </div>
      </form>

      {/* Order Summary */}
      <aside className="rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-24 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-medium text-navy">
            Order Summary
          </h2>
          <span className="rounded-full bg-gold/25 px-2.5 py-0.5 text-xs font-semibold text-navy">
            {(() => {
              const count = bagItems.reduce((sum, i) => sum + i.quantity, 0);
              return `${count} ${count === 1 ? "item" : "items"}`;
            })()}
          </span>
        </div>
        <ul className="mt-4 flex flex-col gap-3">
          {bagItems.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
            >
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                {item.imageSrc.startsWith("/api/media/") ||
                item.imageSrc.startsWith("http") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageSrc}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={item.imageSrc}
                    alt={item.title}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy">
                  {item.title}
                </p>
                <p className="text-xs text-cocoa">
                  {item.variantLabel} × {item.quantity}
                </p>
                {item.cakeMessage ? (
                  <p className="text-xs text-navy">
                    Message: &ldquo;{item.cakeMessage}&rdquo;
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 text-sm font-semibold text-navy">
                {formatInrFromPaise(item.unitPricePaise * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 border-t border-border pt-4">
          {appliedCoupon ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-gold/60 bg-background px-3 py-2 text-xs">
              <span className="font-semibold text-navy">
                Promo <span className="font-mono">{appliedCoupon.code}</span> applied (−
                {formatInrFromPaise(appliedCoupon.discountPaise)})
              </span>
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput("");
                  setCouponError("");
                }}
                className="font-semibold text-caramel underline hover:text-navy"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Promo code (if any)"
                  aria-label="Promo or coupon code"
                  className="min-h-10 flex-1 rounded-md border border-border bg-background px-3 font-mono text-xs uppercase text-navy"
                />
                <button
                  type="button"
                  disabled={couponLoading || !couponInput.trim()}
                  onClick={handleApplyCoupon}
                  className="inline-flex min-h-10 items-center rounded-md border border-navy bg-background px-3.5 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory disabled:opacity-50"
                >
                  {couponLoading ? "Checking…" : "Apply"}
                </button>
              </div>
              {couponError ? (
                <p className="text-[11px] font-medium text-caramel">
                  {couponError}
                </p>
              ) : null}
            </div>
          )}
        </div>

        <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-cocoa">Subtotal</dt>
            <dd className="font-semibold text-navy tabular-nums">
              {formatInrFromPaise(subtotalPaise)}
            </dd>
          </div>
          {discountPaise > 0 && appliedCoupon ? (
            <div className="flex justify-between text-emerald-800">
              <dt>Promo ({appliedCoupon.code})</dt>
              <dd className="font-semibold tabular-nums">−{formatInrFromPaise(discountPaise)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-cocoa">
              {fulfilmentMode === "pickup" ? "Shop Pickup Fee" : "Delivery & Slot Fee"}
            </dt>
            <dd className="font-semibold text-navy tabular-nums">
              {formatInrFromPaise(totalDeliveryPaise)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-navy">
            <dt>Total Payable</dt>
            <dd className="font-sans text-xl font-bold tracking-[-0.02em] tabular-nums">
              {formatInrFromPaise(grandTotalPaise)}
            </dd>
          </div>
        </dl>

        {!bagItems.some((b) => b.slug === "lotus-biscoff-cheesecake-slice") ? (
          <div className="mt-4 flex items-center justify-between gap-2.5 rounded-xl border border-border bg-background p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-surface">
                <Image
                  src="/images/cat-brownies.jpg"
                  alt="Lotus Biscoff Cheesecake Slice"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-navy">
                  Lotus Biscoff Cheesecake Slice
                </p>
                <p className="text-[11px] text-cocoa">Add a single ₹79 chilled treat</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                addToBag(
                  {
                    slug: "lotus-biscoff-cheesecake-slice",
                    title: "Lotus Biscoff Cheesecake Slice",
                    imageSrc: "/images/cat-brownies.jpg",
                    variantId: "lotus-biscoff-cheesecake-slice-pc",
                    variantLabel: "1 Slice",
                    packDetail: "Per Piece",
                    unitPricePaise: 7900,
                  },
                  1,
                  false,
                )
              }
              className="inline-flex min-h-9 shrink-0 items-center rounded-md border border-navy bg-surface px-3 text-xs font-semibold text-navy hover:bg-navy hover:text-ivory"
            >
              + Add ₹79
            </button>
          </div>
        ) : null}
      </aside>

      {/* Razorpay Payment Sheet */}
      {pendingPayment ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Razorpay Checkout"
            className="bakinfy-glass-floating bakinfy-glass-enter w-full max-w-md rounded-2xl border border-border p-6"
          >
            <span className="inline-block rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              Secured by Razorpay
            </span>
            <h3 className="mt-3 font-display text-2xl font-medium text-navy">
              Complete Payment ({formatInrFromPaise(pendingPayment.totalPaise)})
            </h3>
            <p className="mt-1 text-xs text-cocoa">
              Order Ref:{" "}
              <span className="font-mono font-semibold text-navy">
                {pendingPayment.publicReference}
              </span>{" "}
              · Razorpay Order:{" "}
              <span className="font-mono">{pendingPayment.razorpay.orderId}</span>
            </p>

            {errorMessage ? (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-caramel/40 bg-background p-3 text-xs text-cocoa"
              >
                {errorMessage}
              </div>
            ) : null}

            <div className="mt-6 flex flex-col gap-3">
              {pendingPayment.razorpay.mode === "razorpay_sandbox" ? (
                <p className="rounded-lg border border-gold/50 bg-background px-3 py-2 text-[11px] leading-5 text-cocoa">
                  <strong className="text-navy">Test Mode:</strong> Real GPay QR &amp; real
                  cards won&apos;t work here. Enter UPI ID{" "}
                  <span className="font-mono font-semibold text-navy">
                    success@razorpay
                  </span>{" "}
                  or test card{" "}
                  <span className="font-mono font-semibold text-navy">
                    4111 1111 1111 1111
                  </span>{" "}
                  (any future expiry &amp; CVV).
                </p>
              ) : null}

              {pendingPayment.razorpay.mode &&
              pendingPayment.razorpay.mode !== "local_sandbox" ? (
                <>
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={handleRazorpayModal}
                    className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                  >
                    <CheckCircleIcon className="size-4" />
                    <span>
                      {isVerifying
                        ? "Waiting for Razorpay…"
                        : "Pay Securely via Razorpay (UPI / Card)"}
                    </span>
                  </button>
                  {isVerifying ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsVerifying(false);
                        setErrorMessage(
                          "Payment popup reset. Tap Pay Securely above to reopen Razorpay.",
                        );
                      }}
                      className="text-xs font-medium text-cocoa underline hover:text-navy"
                    >
                      Popup didn&apos;t open or returned from app? Tap to reset
                    </button>
                  ) : null}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => handleSandboxVerify("success")}
                    className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                  >
                    <CheckCircleIcon className="size-4" />
                    <span>
                      {isVerifying
                        ? "Verifying payment…"
                        : "Confirm Payment (Local Sandbox)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => handleSandboxVerify("failure")}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-cocoa hover:border-caramel hover:text-navy"
                  >
                    Decline Payment
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setPendingPayment(null);
                  setIsVerifying(false);
                  setErrorMessage("");
                }}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
              >
                Back to Checkout / Edit Order
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
