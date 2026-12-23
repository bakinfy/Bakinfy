"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { isUnoptimizedMediaUrl } from "../lib/catalogue-data";
import { BAKINFY_CONTACT } from "../lib/corporate-data";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CrosshairIcon,
} from "./icons";
import { detectCurrentPincode } from "./location-search-box";
import { OverlayPortal } from "./overlay-portal";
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
  paymentMethod?: "razorpay" | "cod";
  totalPaise: number;
  razorpay?: {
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
const QUICK_DATE_OPTIONS = ["Today", "Tomorrow", "This Weekend"] as const;

type CheckoutStep = 1 | 2;

type CheckoutFieldErrors = Partial<
  Record<
    "phone" | "name" | "email" | "pincode" | "address" | "outlet" | "recipientName",
    string
  >
>;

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
  tag: "Home" | "Work" | "Other";
  addressLine1: string;
  landmark: string;
  pincode: string;
}

function normalizeTenDigitPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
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
  const { bagItems, subtotalPaise, selectedLocation, clearBag } =
    useStorefront();

  const [step, setStep] = useState<CheckoutStep>(1);
  const autoJumpedRef = useRef(false);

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

  const [customerPhone, setCustomerPhone] = useState(
    normalizeTenDigitPhone(signedInCustomer?.phone ?? ""),
  );
  const [customerName, setCustomerName] = useState(
    signedInCustomer?.name ?? "",
  );
  const [customerEmail, setCustomerEmail] = useState(
    signedInCustomer?.email ?? "",
  );

  const [selectedAreaId, setSelectedAreaId] = useState(
    selectedLocation?.areaId ?? "",
  );
  const [showLocalityPicker, setShowLocalityPicker] = useState(false);
  const [selectedOutletId, setSelectedOutletId] = useState(
    selectedLocation?.outletId ?? "",
  );
  const [pincode, setPincode] = useState(selectedLocation?.pincode ?? "");
  const [addressLine1, setAddressLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [showLandmark, setShowLandmark] = useState(false);

  const [deliveryDate, setDeliveryDate] = useState("Today");
  const [deliverySlotId, setDeliverySlotId] = useState("standard");

  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [giftNote, setGiftNote] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    "razorpay",
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedDeliveryAddress[]>(
    [],
  );
  const [savedProfileLoaded, setSavedProfileLoaded] = useState(false);

  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [summaryOpenMobile, setSummaryOpenMobile] = useState(false);

  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountPaise: number;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const clearFieldError = (field: keyof CheckoutFieldErrors) => {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };
  const [pendingPayment, setPendingPayment] = useState<CreatedOrderInfo | null>(
    null,
  );
  const [showFallbackModal, setShowFallbackModal] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(CUSTOMER_PROFILE_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<SavedCustomerProfile>;
          if (saved.name) setCustomerName((prev) => prev || saved.name || "");
          if (saved.email) setCustomerEmail((prev) => prev || saved.email || "");
          if (saved.phone) {
            setCustomerPhone(
              (prev) => prev || normalizeTenDigitPhone(saved.phone ?? ""),
            );
          }
          if (saved.addressLine1) {
            setAddressLine1((prev) => prev || saved.addressLine1 || "");
          }
          if (saved.landmark) {
            setLandmark((prev) => prev || saved.landmark || "");
          }
          if (saved.pincode) {
            setPincode((prev) => prev || saved.pincode || "");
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
      setSavedProfileLoaded(true);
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

  const selectedLocationRef = useRef(selectedLocation);
  useEffect(() => {
    selectedLocationRef.current = selectedLocation;
  }, [selectedLocation]);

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
          const loc = selectedLocationRef.current;
          setAreas(liveAreas);
          setOutlets(liveOutlets);
          setSlots(liveSlots);

          if (liveAreas.length > 0 && loc?.mode === "delivery") {
            const matchedArea =
              liveAreas.find((a) => a.id === loc.areaId) ??
              liveAreas.find((a) => a.pincodePrefix === loc.pincode);
            if (matchedArea) {
              setSelectedAreaId((prev) => prev || matchedArea.id);
            }
            if (loc.pincode) {
              setPincode((prev) => prev || loc.pincode || "");
            }
          }
          if (liveOutlets.length > 0) {
            const preferredOutlet =
              liveOutlets.find((o) => o.id === loc?.outletId) ??
              liveOutlets[0]!;
            setSelectedOutletId((prev) => prev || preferredOutlet.id);
          }
          if (liveSlots.length > 0) {
            setDeliverySlotId((prev) => prev || liveSlots[0]!.id);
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
  }, []);

  // Preload Razorpay SDK only once the shopper actually reaches Step 2 (Payment) with online payment selected
  useEffect(() => {
    if (step === 2 && paymentMethod === "razorpay") {
      void loadRazorpayCheckoutScript();
    }
  }, [step, paymentMethod]);

  // Returning shopper shortcut: jump straight to Step 2 (Payment) once saved details are complete & valid
  useEffect(() => {
    if (autoJumpedRef.current || loadingOptions || !savedProfileLoaded) return;
    const validContact =
      normalizeTenDigitPhone(customerPhone).length === 10 &&
      customerName.trim().length >= 2;
    if (!validContact) return;

    const validDelivery =
      fulfilmentMode === "delivery" &&
      pincode.trim().length === 6 &&
      addressLine1.trim().length >= 5 &&
      areas.some((a) => a.pincodePrefix === pincode.trim());
    const validPickup =
      fulfilmentMode === "pickup" && outlets.length > 0 && Boolean(selectedOutletId);

    autoJumpedRef.current = true;
    if (validDelivery || validPickup) {
      void Promise.resolve().then(() => {
        setStep(2);
      });
    }
  }, [
    loadingOptions,
    savedProfileLoaded,
    customerPhone,
    customerName,
    fulfilmentMode,
    pincode,
    addressLine1,
    areas,
    outlets.length,
    selectedOutletId,
  ]);

  const itemCount = bagItems.reduce((sum, i) => sum + i.quantity, 0);
  const trimmedPincode = pincode.trim();
  const exactMatchingAreas =
    trimmedPincode.length === 6
      ? areas.filter((a) => a.pincodePrefix === trimmedPincode)
      : [];
  const activeArea =
    exactMatchingAreas.find((a) => a.id === selectedAreaId) ??
    exactMatchingAreas[0];
  const activeOutlet =
    outlets.find((o) => o.id === selectedOutletId) ?? outlets[0];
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
        setCouponError(json.error?.message ?? "Invalid coupon code.");
        return;
      }
      setAppliedCoupon(json.data);
      setCouponInput(json.data.code);
      setShowCouponInput(false);
    } catch {
      setCouponError("Unable to check coupon right now.");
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
          Add 100% eggless cakes, pastries, or cheesecakes before checking out.
        </p>
        <Link
          href="/shop"
          className="bakinfy-pressable mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          <span>Browse Menu</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    );
  }

  const noServiceConfigured =
    !loadingOptions &&
    ((fulfilmentMode === "delivery" && areas.length === 0) ||
      (fulfilmentMode === "pickup" && outlets.length === 0));

  const saveProfileLocally = () => {
    try {
      window.localStorage.setItem(
        CUSTOMER_PROFILE_STORAGE_KEY,
        JSON.stringify({
          name: customerName.trim(),
          email: customerEmail.trim(),
          phone: normalizeTenDigitPhone(customerPhone),
          addressLine1: addressLine1.trim(),
          landmark: landmark.trim(),
          pincode: pincode.trim(),
        } satisfies SavedCustomerProfile),
      );
      if (fulfilmentMode === "delivery" && addressLine1.trim() && pincode.trim()) {
        const entryId = `${pincode.trim()}-${addressLine1.trim().toLowerCase().slice(0, 24)}`;
        const nextEntry: SavedDeliveryAddress = {
          id: entryId,
          tag: "Home",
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
  };

  const launchRazorpayModal = async (orderInfo: CreatedOrderInfo) => {
    if (!orderInfo.razorpay) return;
    setErrorMessage("");
    setIsVerifying(true);
    try {
      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        setErrorMessage("Unable to load Razorpay popup. Please retry below.");
        setShowFallbackModal(true);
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
          name: customerName.trim(),
          email: customerEmail.trim() || undefined,
          contact: `+91${normalizeTenDigitPhone(customerPhone)}`,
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
                payload.error?.message ?? "Payment verification failed.",
              );
              setShowFallbackModal(true);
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
              "Could not verify payment right now. Tap retry below.",
            );
            setShowFallbackModal(true);
            setIsVerifying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsVerifying(false);
            setShowFallbackModal(true);
          },
        },
        theme: { color: "#182D71" },
      });
      rzp.on?.("payment.failed", (failedEvent) => {
        const desc =
          failedEvent?.error?.description ??
          failedEvent?.error?.reason ??
          "Payment failed. Please retry or switch to Cash on Delivery.";
        setErrorMessage(desc);
        setShowFallbackModal(true);
        setIsVerifying(false);
      });
      rzp.open();
    } catch {
      setErrorMessage("Could not open Razorpay. Please retry or choose COD.");
      setShowFallbackModal(true);
      setIsVerifying(false);
    }
  };

  const handleStep1Continue = () => {
    setErrorMessage("");
    const nextErrors: CheckoutFieldErrors = {};

    const phoneDigits = normalizeTenDigitPhone(customerPhone);
    if (phoneDigits.length !== 10 || !/^[6-9]\d{9}$/.test(phoneDigits)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    if (customerName.trim().length < 2) {
      nextErrors.name = "Enter your full name.";
    }
    if (
      customerEmail.trim().length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      nextErrors.email = "Enter a valid email address or leave it blank.";
    }

    if (noServiceConfigured) {
      setErrorMessage(
        fulfilmentMode === "delivery"
          ? "No delivery pincodes are published yet. Switch to Pickup."
          : "No pickup shops are published yet.",
      );
      return;
    }

    if (fulfilmentMode === "delivery") {
      if (trimmedPincode.length !== 6) {
        nextErrors.pincode = "Enter a 6-digit delivery pincode.";
      } else if (!activeArea) {
        nextErrors.pincode = `Delivery is unavailable for ${trimmedPincode}. Switch to Pickup.`;
      }
      if (addressLine1.trim().length < 5) {
        nextErrors.address = "Enter your house / flat number and street.";
      }
    } else if (!selectedOutletId) {
      nextErrors.outlet = "Choose a shop for pickup.";
    }

    if (isGift && !recipientName.trim()) {
      nextErrors.recipientName = "Enter the recipient's name.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstId = nextErrors.phone
        ? "co-phone"
        : nextErrors.name
          ? "co-name"
          : nextErrors.email
            ? "co-email"
            : nextErrors.pincode
              ? "co-pincode"
              : nextErrors.address
                ? "co-address"
                : nextErrors.outlet
                  ? "co-outlet"
                  : null;
      if (firstId) {
        document.getElementById(firstId)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePlaceOrder = async () => {
    setErrorMessage("");
    setIsSubmitting(true);
    saveProfileLocally();

    const phoneWithCode = `+91${normalizeTenDigitPhone(customerPhone)}`;

    try {
      const res = await fetch("/api/checkout/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          paymentMethod,
          fulfilmentMode,
          ...(fulfilmentMode === "pickup"
            ? { pickupOutletId: selectedOutletId }
            : {
                deliveryArea: activeArea?.label ?? "",
                addressLine1: addressLine1.trim(),
                landmark: landmark.trim() || undefined,
                pincode: trimmedPincode,
              }),
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: phoneWithCode,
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
          payload.error?.message ?? "Could not place order. Please review your details.",
        );
        return;
      }

      if (payload.data.paymentMethod === "cod") {
        clearBag();
        router.push(
          `/order/confirmation/${encodeURIComponent(
            payload.data.publicReference,
          )}?token=${encodeURIComponent(payload.data.guestToken)}`,
        );
        return;
      }

      setPendingPayment(payload.data);
      if (
        payload.data.razorpay?.mode &&
        payload.data.razorpay.mode !== "local_sandbox"
      ) {
        void launchRazorpayModal(payload.data);
      } else {
        setShowFallbackModal(true);
      }
    } catch {
      setErrorMessage("Network error. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSandboxVerify = async (outcome: "success" | "failure") => {
    if (!pendingPayment?.razorpay) return;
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
      const payload = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setErrorMessage(payload.error?.message ?? "Payment not verified.");
        return;
      }
      clearBag();
      router.push(
        `/order/confirmation/${encodeURIComponent(
          pendingPayment.publicReference,
        )}?token=${encodeURIComponent(pendingPayment.guestToken)}`,
      );
    } catch {
      setErrorMessage("Unable to verify payment. Please retry.");
    } finally {
      setIsVerifying(false);
    }
  };

  const summaryContent = (
    <>
      <ul className="flex flex-col gap-3">
        {bagItems.map((item) => (
          <li key={item.key} className="flex items-center gap-3">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
              {isUnoptimizedMediaUrl(item.imageSrc) ? (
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
                  sizes="48px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-navy">
                {item.title}
              </p>
              <p className="text-xs text-cocoa">
                {item.variantLabel} × {item.quantity}
              </p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-navy tabular-nums">
              {formatInrFromPaise(item.unitPricePaise * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 border-t border-border pt-3">
        {appliedCoupon ? (
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-800">
              {appliedCoupon.code} applied (−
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
        ) : showCouponInput ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                aria-label="Coupon code"
                className="min-h-10 flex-1 rounded-lg border border-border bg-background px-3 font-mono text-xs text-navy"
              />
              <button
                type="button"
                disabled={couponLoading || !couponInput.trim()}
                onClick={handleApplyCoupon}
                className="min-h-10 rounded-lg bg-navy px-4 text-xs font-semibold text-ivory disabled:opacity-50"
              >
                {couponLoading ? "…" : "Apply"}
              </button>
            </div>
            {couponError ? (
              <p className="text-[11px] font-medium text-caramel">
                {couponError}
              </p>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowCouponInput(true)}
            className="text-xs font-semibold text-navy underline underline-offset-2 hover:text-caramel"
          >
            Have a coupon code?
          </button>
        )}
      </div>

      <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-cocoa">Subtotal</dt>
          <dd className="font-medium text-navy tabular-nums">
            {formatInrFromPaise(subtotalPaise)}
          </dd>
        </div>
        {discountPaise > 0 && appliedCoupon ? (
          <div className="flex justify-between text-emerald-800">
            <dt>Coupon ({appliedCoupon.code})</dt>
            <dd className="font-medium tabular-nums">
              −{formatInrFromPaise(discountPaise)}
            </dd>
          </div>
        ) : null}
        <div className="flex justify-between">
          <dt className="text-cocoa">
            {fulfilmentMode === "pickup" ? "Pickup Fee" : "Delivery"}
          </dt>
          <dd className="font-medium text-navy tabular-nums">
            {totalDeliveryPaise === 0
              ? "FREE"
              : formatInrFromPaise(totalDeliveryPaise)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-navy">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatInrFromPaise(grandTotalPaise)}</dd>
        </div>
      </dl>
    </>
  );

  const steps: { id: CheckoutStep; code: string; label: string }[] = [
    { id: 1, code: "01", label: "Details" },
    { id: 2, code: "02", label: "Payment" },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-10">
      {/* Mobile collapsible order summary strip */}
      <div className="rounded-xl border border-border bg-surface lg:hidden">
        <button
          type="button"
          onClick={() => setSummaryOpenMobile((prev) => !prev)}
          aria-expanded={summaryOpenMobile}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left"
        >
          <span className="flex items-center gap-1.5 text-sm font-medium text-navy">
            <span>
              {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
              {summaryOpenMobile ? "Hide" : "View order details"}
            </span>
            <ChevronDownIcon
              className={`size-4 text-cocoa transition-transform ${
                summaryOpenMobile ? "rotate-180" : ""
              }`}
            />
          </span>
          <span className="text-base font-bold text-navy tabular-nums">
            {formatInrFromPaise(grandTotalPaise)}
          </span>
        </button>
        {summaryOpenMobile ? (
          <div className="border-t border-border px-4 pb-4 pt-3">
            {summaryContent}
          </div>
        ) : null}
      </div>

      {/* Main 2-step focused flow */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:col-span-7">
        {/* Compact 2-step progress indicator */}
        <nav
          aria-label="Checkout steps"
          className="flex items-center gap-2.5 border-b border-border pb-4"
        >
          {steps.map((s, idx) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <div key={s.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!completed}
                  onClick={() => {
                    if (completed) {
                      setErrorMessage("");
                      setStep(s.id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-navy text-ivory"
                      : completed
                        ? "bg-background text-navy hover:text-caramel"
                        : "text-cocoa/60"
                  }`}
                >
                  <span className="tabular-nums">{completed ? "✓" : s.code}</span>
                  <span>{s.label}</span>
                </button>
                {idx < steps.length - 1 ? (
                  <span className="h-px w-6 bg-border" aria-hidden="true" />
                ) : null}
              </div>
            );
          })}
        </nav>

        {errorMessage ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-caramel/40 bg-background px-3.5 py-3 text-sm text-cocoa"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-caramel" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {/* STEP 1: DETAILS & DELIVERY */}
        {step === 1 ? (
          <div className="mt-5 flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-medium text-navy sm:text-3xl">
                  Almost there.
                </h2>
                <p className="mt-0.5 text-xs text-cocoa sm:text-sm">
                  Let&apos;s get your treats ready.
                </p>
              </div>
              {signedInCustomer ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <CheckCircleIcon className="size-3.5" />
                  <span>Signed in</span>
                </span>
              ) : (
                <Link
                  href="/login?next=%2Fcheckout"
                  className="bakinfy-pressable group inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-navy/25 bg-background px-3.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-ivory"
                >
                  <span>Have an account? Sign in</span>
                  <ArrowRightIcon className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </Link>
              )}
            </div>

            {/* Contact Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-sm font-semibold text-navy"
                >
                  Mobile number
                </label>
                <div
                  className={`mt-1.5 flex overflow-hidden rounded-lg border bg-background focus-within:border-navy ${
                    fieldErrors.phone ? "border-red-500" : "border-border"
                  }`}
                >
                  <span className="flex items-center border-r border-border px-3 text-sm font-semibold text-cocoa">
                    +91
                  </span>
                  <input
                    id="co-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(
                        e.target.value.replace(/\D/g, "").slice(0, 10),
                      );
                      clearFieldError("phone");
                    }}
                    placeholder="98765 43210"
                    className="min-h-12 flex-1 bg-transparent px-3.5 text-base font-medium text-navy outline-none"
                  />
                </div>
                {fieldErrors.phone ? (
                  <p role="alert" className="mt-1 text-xs text-red-700">
                    {fieldErrors.phone}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="co-name"
                  className="block text-sm font-semibold text-navy"
                >
                  Full name
                </label>
                <input
                  id="co-name"
                  type="text"
                  autoComplete="name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    clearFieldError("name");
                  }}
                  placeholder="Ananya Verma"
                  className={`mt-1.5 min-h-12 w-full rounded-lg border bg-background px-3.5 text-base text-navy outline-none focus:border-navy ${
                    fieldErrors.name ? "border-red-500" : "border-border"
                  }`}
                />
                {fieldErrors.name ? (
                  <p role="alert" className="mt-1 text-xs text-red-700">
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="co-email"
                className="block text-sm font-semibold text-navy"
              >
                Email <span className="font-normal text-cocoa">(optional)</span>
              </label>
              <input
                id="co-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                value={customerEmail}
                onChange={(e) => {
                  setCustomerEmail(e.target.value);
                  clearFieldError("email");
                }}
                placeholder="For order receipt (optional)"
                className={`mt-1.5 min-h-12 w-full rounded-lg border bg-background px-3.5 text-base text-navy outline-none focus:border-navy ${
                  fieldErrors.email ? "border-red-500" : "border-border"
                }`}
              />
              {fieldErrors.email ? (
                <p role="alert" className="mt-1 text-xs text-red-700">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            {/* Delivery / Pickup Divider */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <h3 className="text-sm font-semibold text-navy">
                How would you like to receive it?
              </h3>
              <div className="inline-flex rounded-lg border border-border bg-background p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setManualFulfilment("delivery");
                    clearFieldError("outlet");
                  }}
                  className={`min-h-8 rounded-md px-3.5 transition-colors ${
                    fulfilmentMode === "delivery"
                      ? "bg-primary text-primary-foreground"
                      : "text-navy"
                  }`}
                >
                  Delivery
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualFulfilment("pickup");
                    clearFieldError("pincode");
                    clearFieldError("address");
                  }}
                  className={`min-h-8 rounded-md px-3.5 transition-colors ${
                    fulfilmentMode === "pickup"
                      ? "bg-primary text-primary-foreground"
                      : "text-navy"
                  }`}
                >
                  Pickup (₹0)
                </button>
              </div>
            </div>

            {loadingOptions ? (
              <p className="py-2 text-sm text-cocoa">Loading delivery areas…</p>
            ) : fulfilmentMode === "delivery" ? (
              areas.length === 0 ? (
                <div className="rounded-xl border border-caramel/40 bg-background p-4 text-xs text-cocoa">
                  No delivery pincodes active right now.{" "}
                  <button
                    type="button"
                    onClick={() => setManualFulfilment("pickup")}
                    className="font-semibold text-navy underline"
                  >
                    Switch to Shop Pickup
                  </button>
                </div>
              ) : (
                <>
                  {savedAddresses.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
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
                              clearFieldError("pincode");
                              clearFieldError("address");
                              const match = areas.find(
                                (a) => a.pincodePrefix === saved.pincode,
                              );
                              if (match) setSelectedAreaId(match.id);
                            }}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                              isCurrent
                                ? "border-navy bg-navy text-ivory"
                                : "border-border bg-background text-navy hover:border-gold"
                            }`}
                          >
                            {saved.addressLine1.slice(0, 22)}
                            {saved.addressLine1.length > 22 ? "…" : ""} ·{" "}
                            {saved.pincode}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="co-pincode"
                        className="block text-sm font-semibold text-navy"
                      >
                        Pincode
                      </label>
                      <button
                        type="button"
                        disabled={detectingGps}
                        onClick={async () => {
                          setDetectingGps(true);
                          setGpsError("");
                          const res = await detectCurrentPincode();
                          setDetectingGps(false);
                          if (!res.ok || !res.pincode) {
                            setGpsError(
                              res.ok
                                ? "Enter your 6-digit pincode manually."
                                : res.message,
                            );
                            return;
                          }
                          setPincode(res.pincode);
                          clearFieldError("pincode");
                          const match = areas.find(
                            (a) => a.pincodePrefix === res.pincode,
                          );
                          if (match) setSelectedAreaId(match.id);
                        }}
                        className="inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-navy hover:text-caramel disabled:opacity-60"
                      >
                        <CrosshairIcon
                          className={`size-3.5 text-caramel ${
                            detectingGps ? "animate-spin" : ""
                          }`}
                        />
                        <span>{detectingGps ? "Detecting…" : "Use my location"}</span>
                      </button>
                    </div>
                    <input
                      id="co-pincode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      aria-invalid={Boolean(fieldErrors.pincode)}
                      value={pincode}
                      onChange={(e) => {
                        const digits = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6);
                        setPincode(digits);
                        setGpsError("");
                        clearFieldError("pincode");
                        if (digits.length === 6) {
                          const matches = areas.filter(
                            (a) => a.pincodePrefix === digits,
                          );
                          if (matches.length > 0) setSelectedAreaId(matches[0]!.id);
                          setShowLocalityPicker(matches.length > 1);
                        } else {
                          setShowLocalityPicker(false);
                        }
                      }}
                      placeholder="6-digit pincode (e.g. 221005)"
                      className={`mt-1.5 min-h-12 w-full rounded-lg border bg-background px-3.5 text-base text-navy outline-none focus:border-navy ${
                        fieldErrors.pincode ? "border-red-500" : "border-border"
                      }`}
                    />
                    {gpsError ? (
                      <p className="mt-1 text-xs text-red-700">{gpsError}</p>
                    ) : fieldErrors.pincode ? (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.pincode}
                      </p>
                    ) : null}

                    {trimmedPincode.length === 6 && activeArea ? (
                      <div className="mt-2.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                          <span className="flex min-w-0 items-center gap-1.5 font-semibold">
                            <CheckCircleIcon className="size-4 shrink-0 text-emerald-700" />
                            <span className="truncate">
                              Delivering to {activeArea.label}
                            </span>
                          </span>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="font-semibold tabular-nums">
                              {areaDeliveryFeePaise === 0
                                ? "FREE delivery"
                                : `${formatInrFromPaise(areaDeliveryFeePaise)} delivery`}
                            </span>
                            {exactMatchingAreas.length > 1 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setShowLocalityPicker((prev) => !prev)
                                }
                                className="font-semibold text-navy underline underline-offset-2 hover:text-caramel"
                              >
                                {showLocalityPicker ? "Done" : "Change"}
                              </button>
                            ) : null}
                          </div>
                        </div>
                        {exactMatchingAreas.length > 1 && showLocalityPicker ? (
                          <div>
                            <p className="mb-1.5 text-xs font-semibold text-cocoa">
                              Select your locality
                            </p>
                            <div
                              role="radiogroup"
                              aria-label="Select locality"
                              className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2"
                            >
                              {[...exactMatchingAreas]
                                .sort((a, b) => a.label.localeCompare(b.label))
                                .map((area) => {
                                  const isSelected = area.id === activeArea.id;
                                  const areaFreeUnlocked = Boolean(
                                    area.freeAbovePaise &&
                                      area.freeAbovePaise > 0 &&
                                      subtotalPaise >= area.freeAbovePaise,
                                  );
                                  const feeText =
                                    areaFreeUnlocked || area.deliveryFeePaise === 0
                                      ? "FREE"
                                      : formatInrFromPaise(area.deliveryFeePaise);
                                  return (
                                    <button
                                      key={area.id}
                                      type="button"
                                      role="radio"
                                      aria-checked={isSelected}
                                      onClick={() => {
                                        setSelectedAreaId(area.id);
                                        setShowLocalityPicker(false);
                                      }}
                                      className={`flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                                        isSelected
                                          ? "border-navy bg-navy text-ivory"
                                          : "border-border bg-background text-navy hover:border-gold"
                                      }`}
                                    >
                                      <span className="flex min-w-0 items-center gap-2">
                                        <span
                                          aria-hidden="true"
                                          className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border ${
                                            isSelected
                                              ? "border-gold bg-gold"
                                              : "border-cocoa/40"
                                          }`}
                                        >
                                          {isSelected ? (
                                            <span className="size-1.5 rounded-full bg-navy" />
                                          ) : null}
                                        </span>
                                        <span className="truncate font-semibold">
                                          {area.label}
                                        </span>
                                      </span>
                                      <span
                                        className={`shrink-0 font-semibold tabular-nums ${
                                          isSelected ? "text-gold" : "text-cocoa"
                                        }`}
                                      >
                                        {feeText}
                                      </span>
                                    </button>
                                  );
                                })}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : trimmedPincode.length === 6 ? (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs text-red-800">
                        <span>Not deliverable to {trimmedPincode} yet.</span>
                        <div className="flex gap-3">
                          {outlets.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => setManualFulfilment("pickup")}
                              className="font-semibold text-navy underline"
                            >
                              Use Pickup
                            </button>
                          ) : null}
                          <a
                            href={`${BAKINFY_CONTACT.whatsappHref}?text=${encodeURIComponent(`Hi BAKINFY, can you deliver to ${trimmedPincode}?`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-emerald-800 underline"
                          >
                            WhatsApp us
                          </a>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* Reveal address field once pincode is serviceable */}
                  {activeArea ? (
                    <>
                      <div>
                        <label
                          htmlFor="co-address"
                          className="block text-sm font-semibold text-navy"
                        >
                          Flat / House No &amp; Street
                        </label>
                        <input
                          id="co-address"
                          type="text"
                          autoComplete="street-address"
                          aria-invalid={Boolean(fieldErrors.address)}
                          value={addressLine1}
                          onChange={(e) => {
                            setAddressLine1(e.target.value);
                            clearFieldError("address");
                          }}
                          placeholder="e.g. B-12, Lanka Main Road"
                          className={`mt-1.5 min-h-12 w-full rounded-lg border bg-background px-3.5 text-base text-navy outline-none focus:border-navy ${
                            fieldErrors.address ? "border-red-500" : "border-border"
                          }`}
                        />
                        {fieldErrors.address ? (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {fieldErrors.address}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs font-semibold text-cocoa">
                        {!showLandmark && !landmark ? (
                          <button
                            type="button"
                            onClick={() => setShowLandmark(true)}
                            className="underline underline-offset-2 hover:text-navy"
                          >
                            + Add landmark
                          </button>
                        ) : null}
                        {!isGift ? (
                          <button
                            type="button"
                            onClick={() => setIsGift(true)}
                            className="underline underline-offset-2 hover:text-navy"
                          >
                            + Sending as a gift?
                          </button>
                        ) : null}
                      </div>

                      {showLandmark || landmark ? (
                        <div>
                          <label
                            htmlFor="co-landmark"
                            className="block text-xs font-semibold text-navy"
                          >
                            Landmark (optional)
                          </label>
                          <input
                            id="co-landmark"
                            type="text"
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            placeholder="Near temple, school, or gate"
                            className="mt-1 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 text-base text-navy outline-none focus:border-navy"
                          />
                        </div>
                      ) : null}

                      {isGift ? (
                        <div className="grid grid-cols-1 gap-3 rounded-xl border border-gold/40 bg-background p-4 sm:grid-cols-2">
                          <div className="flex items-center justify-between sm:col-span-2">
                            <span className="text-xs font-semibold text-navy">
                              Gift details
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setIsGift(false);
                                setRecipientName("");
                                setRecipientPhone("");
                                setGiftNote("");
                                clearFieldError("recipientName");
                              }}
                              className="text-xs text-cocoa underline"
                            >
                              Remove
                            </button>
                          </div>
                          <div>
                            <input
                              type="text"
                              value={recipientName}
                              onChange={(e) => {
                                setRecipientName(e.target.value);
                                clearFieldError("recipientName");
                              }}
                              placeholder="Recipient name"
                              aria-label="Recipient name"
                              aria-invalid={Boolean(fieldErrors.recipientName)}
                              className={`min-h-11 w-full rounded-lg border bg-surface px-3 text-base text-navy ${
                                fieldErrors.recipientName
                                  ? "border-red-500"
                                  : "border-border"
                              }`}
                            />
                            {fieldErrors.recipientName ? (
                              <p role="alert" className="mt-1 text-xs text-red-700">
                                {fieldErrors.recipientName}
                              </p>
                            ) : null}
                          </div>
                          <input
                            type="tel"
                            value={recipientPhone}
                            onChange={(e) => setRecipientPhone(e.target.value)}
                            placeholder="Recipient phone"
                            aria-label="Recipient phone"
                            className="min-h-11 rounded-lg border border-border bg-surface px-3 text-base text-navy"
                          />
                          <input
                            type="text"
                            maxLength={200}
                            value={giftNote}
                            onChange={(e) => setGiftNote(e.target.value)}
                            placeholder="Short gift card note (optional)"
                            aria-label="Gift card note"
                            className="min-h-11 rounded-lg border border-border bg-surface px-3 text-base text-navy sm:col-span-2"
                          />
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </>
              )
            ) : outlets.length === 0 ? (
              <p className="rounded-xl border border-caramel/40 bg-background p-4 text-xs text-cocoa">
                No pickup shops published yet. Switch to Delivery.
              </p>
            ) : (
              <div>
                <label
                  htmlFor="co-outlet"
                  className="block text-sm font-semibold text-navy"
                >
                  Select pickup shop (₹0)
                </label>
                <select
                  id="co-outlet"
                  value={selectedOutletId}
                  onChange={(e) => {
                    setSelectedOutletId(e.target.value);
                    clearFieldError("outlet");
                  }}
                  className={`mt-1.5 min-h-12 w-full rounded-lg border bg-background px-3.5 text-base text-navy ${
                    fieldErrors.outlet ? "border-red-500" : "border-border"
                  }`}
                >
                  {outlets.map((outlet) => (
                    <option key={outlet.id} value={outlet.id}>
                      {outlet.name} — {outlet.locality} ({outlet.pincode})
                    </option>
                  ))}
                </select>
                {fieldErrors.outlet ? (
                  <p role="alert" className="mt-1 text-xs text-red-700">
                    {fieldErrors.outlet}
                  </p>
                ) : null}
              </div>
            )}

            {/* Compact Date & Slot pills */}
            <div className="border-t border-border pt-4">
              <span className="block text-xs font-semibold text-cocoa">
                When
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {QUICK_DATE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDeliveryDate(opt)}
                    className={`min-h-10 rounded-lg border px-2 text-xs font-semibold transition-colors ${
                      deliveryDate === opt
                        ? "border-navy bg-navy text-ivory"
                        : "border-border bg-background text-navy hover:border-gold"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {slots.length > 0 ? (
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {slots.map((slot) => {
                    const isSelected = deliverySlotId === slot.id;
                    const hasSurcharge =
                      fulfilmentMode === "delivery" && slot.surchargePaise > 0;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setDeliverySlotId(slot.id)}
                        aria-pressed={isSelected}
                        className={`flex min-h-14 flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-colors ${
                          isSelected
                            ? "border-navy bg-navy text-ivory"
                            : "border-border bg-background text-navy hover:border-gold"
                        }`}
                      >
                        <span className="text-xs font-semibold leading-tight">
                          {slot.label}
                        </span>
                        <span
                          className={`mt-0.5 text-[10px] leading-tight sm:text-[11px] ${
                            isSelected ? "text-ivory/80" : "text-cocoa"
                          }`}
                        >
                          {slot.windowLabel}
                        </span>
                        {hasSurcharge ? (
                          <span
                            className={`mt-0.5 text-[10px] font-semibold tabular-nums ${
                              isSelected ? "text-gold" : "text-navy"
                            }`}
                          >
                            +{formatInrFromPaise(slot.surchargePaise)}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleStep1Continue}
              disabled={noServiceConfigured}
              className="bakinfy-pressable inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-soft disabled:opacity-60"
            >
              <span>Continue to Payment</span>
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        ) : null}

        {/* STEP 2: PAYMENT */}
        {step === 2 ? (
          <div className="mt-5 flex flex-col gap-5">
            <div>
              <h2 className="font-display text-2xl font-medium text-navy sm:text-3xl">
                Your order is almost ready.
              </h2>
              <p className="mt-0.5 text-xs text-cocoa sm:text-sm">
                Choose how you&apos;d like to pay.
              </p>
            </div>

            {/* Compact editable recap */}
            <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-xs">
              <div className="min-w-0 space-y-0.5 text-cocoa">
                <p className="truncate font-semibold text-navy">
                  {customerName} · +91 {normalizeTenDigitPhone(customerPhone)}
                </p>
                <p className="truncate">
                  {fulfilmentMode === "pickup"
                    ? `Pickup: ${activeOutlet?.name ?? "Shop"}`
                    : `${addressLine1}${activeArea ? `, ${activeArea.label}` : ""} (${trimmedPincode})`}
                </p>
                <p>
                  {deliveryDate}
                  {activeSlot ? ` · ${activeSlot.label}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setStep(1);
                }}
                className="shrink-0 font-semibold text-navy underline hover:text-caramel"
              >
                Edit
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                aria-pressed={paymentMethod === "razorpay"}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                  paymentMethod === "razorpay"
                    ? "border-navy bg-navy/[0.04] ring-1 ring-navy"
                    : "border-border bg-background hover:border-gold"
                }`}
              >
                <span
                  className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border ${
                    paymentMethod === "razorpay"
                      ? "border-navy bg-navy"
                      : "border-cocoa/40"
                  }`}
                >
                  {paymentMethod === "razorpay" ? (
                    <span className="size-1.5 rounded-full bg-ivory" />
                  ) : null}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy">
                    Pay Online
                  </p>
                  <p className="mt-0.5 text-xs text-cocoa">
                    UPI, Cards &amp; Net Banking · Secured by Razorpay
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  Fastest
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                aria-pressed={paymentMethod === "cod"}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                  paymentMethod === "cod"
                    ? "border-navy bg-navy/[0.04] ring-1 ring-navy"
                    : "border-border bg-background hover:border-gold"
                }`}
              >
                <span
                  className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border ${
                    paymentMethod === "cod"
                      ? "border-navy bg-navy"
                      : "border-cocoa/40"
                  }`}
                >
                  {paymentMethod === "cod" ? (
                    <span className="size-1.5 rounded-full bg-ivory" />
                  ) : null}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy">
                    Cash on Delivery
                  </p>
                  <p className="mt-0.5 text-xs text-cocoa">
                    Pay when your order arrives
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-navy">
                  ₹0 fee
                </span>
              </button>
            </div>

            <button
              type="button"
              disabled={isSubmitting || isVerifying || noServiceConfigured}
              onClick={handlePlaceOrder}
              className="bakinfy-pressable inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-soft disabled:opacity-60"
            >
              <span>
                {isSubmitting || isVerifying
                  ? paymentMethod === "cod"
                    ? "Placing Order…"
                    : "Opening Razorpay…"
                  : paymentMethod === "cod"
                    ? "Place Order"
                    : `Pay ${formatInrFromPaise(grandTotalPaise)} Securely`}
              </span>
              <ArrowRightIcon className="size-4" />
            </button>

            <p className="text-center text-[11px] text-cocoa">
              100% Eggless Kitchen · Freshly Baked · Secure Payments
            </p>
          </div>
        ) : null}
      </div>

      {/* Desktop minimal summary */}
      <aside className="hidden rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-24 lg:col-span-5 lg:block">
        <div className="flex items-center justify-between gap-2 pb-4">
          <h2 className="font-display text-2xl font-medium text-navy">
            Summary
          </h2>
          <span className="text-xs font-semibold text-cocoa">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>
        {summaryContent}
      </aside>

      {/* Fallback Razorpay retry / local sandbox modal (only when popup closes, fails, or local sandbox) */}
      <OverlayPortal
        open={Boolean(pendingPayment && showFallbackModal)}
        onClose={() => {
          setPendingPayment(null);
          setShowFallbackModal(false);
          setIsVerifying(false);
          setErrorMessage("");
        }}
        ariaLabel="Complete Payment"
        align="center"
        className="flex items-center justify-center p-4"
      >
        {pendingPayment ? (
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-lifted">
            <span className="inline-block rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              Order {pendingPayment.publicReference}
            </span>
            <h3 className="mt-3 font-display text-2xl font-medium text-navy">
              Complete Payment ({formatInrFromPaise(pendingPayment.totalPaise)})
            </h3>

            {errorMessage ? (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-caramel/40 bg-background p-3 text-xs text-cocoa"
              >
                {errorMessage}
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-2.5">
              {pendingPayment.razorpay?.mode === "razorpay_sandbox" ? (
                <p className="rounded-lg border border-gold/50 bg-background px-3 py-2 text-[11px] leading-5 text-cocoa">
                  <strong className="text-navy">Test Mode:</strong> Use UPI{" "}
                  <span className="font-mono font-semibold text-navy">
                    success@razorpay
                  </span>{" "}
                  or card{" "}
                  <span className="font-mono font-semibold text-navy">
                    4111 1111 1111 1111
                  </span>
                  .
                </p>
              ) : null}

              {pendingPayment.razorpay?.mode &&
              pendingPayment.razorpay.mode !== "local_sandbox" ? (
                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={() => void launchRazorpayModal(pendingPayment)}
                  className="bakinfy-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                >
                  <CheckCircleIcon className="size-4" />
                  <span>
                    {isVerifying ? "Opening Razorpay…" : "Retry Online Payment"}
                  </span>
                </button>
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
                      {isVerifying ? "Verifying…" : "Confirm Payment (Local Sandbox)"}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => handleSandboxVerify("failure")}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-cocoa hover:text-navy"
                  >
                    Decline Payment
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setPendingPayment(null);
                  setShowFallbackModal(false);
                  setIsVerifying(false);
                  setErrorMessage("");
                }}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-navy hover:border-gold"
              >
                Back to Checkout / Switch to COD
              </button>
            </div>
          </div>
        ) : null}
      </OverlayPortal>
    </div>
  );
}
