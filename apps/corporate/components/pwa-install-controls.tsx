"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useStorefront } from "./storefront-provider";

const DISMISS_STORAGE_KEY = "bakinfy_pwa_install_dismissed_at";
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const BANNER_HIDDEN_PREFIXES = [
  "/checkout",
  "/admin",
  "/invoice",
  "/order/",
  "/partners",
  "/login",
] as const;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const listeners = new Set<() => void>();
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedFlag = false;
let initialized = false;

function notify() {
  for (const listener of listeners) listener();
}

function initListeners() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  installedFlag =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installedFlag = true;
    notify();
  });
}

function subscribe(listener: () => void) {
  initListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getPromptSnapshot() {
  initListeners();
  return Boolean(deferredPrompt);
}

function getInstalledSnapshot() {
  initListeners();
  return installedFlag;
}

function getIsIosSnapshot() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

const noopSubscribe = () => () => {};

export function PwaRegistrar() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (window.location.protocol !== "https:" && !isLocalhost) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Non-fatal: app keeps working normally over network
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}

function DownloadIcon({ className = "size-4 shrink-0" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3v12m0 0-4-4m4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PwaInstallAction({
  variant = "drawer",
  onAfterAction,
}: {
  variant?: "drawer" | "footer";
  onAfterAction?: () => void;
}) {
  const canPrompt = useSyncExternalStore(subscribe, getPromptSnapshot, () => false);
  const isInstalled = useSyncExternalStore(subscribe, getInstalledSnapshot, () => false);
  const isIos = useSyncExternalStore(noopSubscribe, getIsIosSnapshot, () => false);
  const [showIosHint, setShowIosHint] = useState(false);

  if (isInstalled || (!canPrompt && !isIos)) {
    return null;
  }

  const handleClick = async () => {
    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      notify();
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        installedFlag = true;
        notify();
      }
      onAfterAction?.();
      return;
    }
    if (isIos) {
      setShowIosHint((prev) => !prev);
    }
  };

  if (variant === "footer") {
    return (
      <div className="inline-flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-ivory/25 bg-transparent px-3 py-1.5 text-xs font-medium text-ivory/85 transition-colors hover:border-gold hover:text-gold"
        >
          <DownloadIcon className="size-3.5 shrink-0" />
          <span>Install app</span>
        </button>
        {showIosHint ? (
          <p className="text-[11px] leading-4 text-ivory/70">
            In Safari, tap Share then &ldquo;Add to Home Screen&rdquo;.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mb-2.5">
      <button
        type="button"
        onClick={() => void handleClick()}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-navy/20 bg-background px-3 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-ivory"
      >
        <DownloadIcon className="size-4 shrink-0" />
        <span>Install BAKINFY App</span>
      </button>
      {showIosHint ? (
        <p className="mt-1.5 rounded-md bg-background px-3 py-2 text-xs leading-5 text-cocoa">
          In Safari, tap the <strong>Share</strong> icon and choose{" "}
          <strong>Add to Home Screen</strong>.
        </p>
      ) : null}
    </div>
  );
}

export function PwaInstallBanner() {
  const pathname = usePathname();
  const {
    totalBagCount,
    isBagOpen,
    isSearchOpen,
    isMobileNavOpen,
    isLocationModalOpen,
  } = useStorefront();
  const canPrompt = useSyncExternalStore(subscribe, getPromptSnapshot, () => false);
  const isInstalled = useSyncExternalStore(subscribe, getInstalledSnapshot, () => false);
  const isIos = useSyncExternalStore(noopSubscribe, getIsIosSnapshot, () => false);
  const [ready, setReady] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);

  const isBlockedRoute = BANNER_HIDDEN_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  const hasActiveOverlay =
    isBagOpen || isSearchOpen || isMobileNavOpen || isLocationModalOpen;
  const isVisible =
    ready &&
    !dismissed &&
    !isInstalled &&
    !isBlockedRoute &&
    !hasActiveOverlay &&
    totalBagCount === 0 &&
    (canPrompt || isIos);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(DISMISS_STORAGE_KEY) ?? "0");
      if (saved > 0 && Date.now() - saved < DISMISS_COOLDOWN_MS) {
        void Promise.resolve().then(() => setDismissed(true));
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    const timer = window.setTimeout(() => setReady(true), 10_000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isVisible || closing || isPaused || showIosHint) return;
    const hideTimer = window.setTimeout(() => setClosing(true), 10_000);
    return () => window.clearTimeout(hideTimer);
  }, [isVisible, closing, isPaused, showIosHint]);

  useEffect(() => {
    if (!closing) return;
    const finishTimer = window.setTimeout(() => setDismissed(true), 260);
    return () => window.clearTimeout(finishTimer);
  }, [closing]);

  const handleDismiss = () => {
    setClosing(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      notify();
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        installedFlag = true;
        notify();
      } else {
        handleDismiss();
      }
      return;
    }
    if (isIos) {
      setShowIosHint((prev) => !prev);
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-40 flex justify-center pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:top-[calc(5.25rem+env(safe-area-inset-top))] sm:justify-end sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:top-[calc(5.5rem+env(safe-area-inset-top))] lg:pr-[max(2rem,env(safe-area-inset-right))]">
      <div
        role="region"
        aria-label="Install BAKINFY app"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className={`bakinfy-liquid-glass pointer-events-auto w-full max-w-sm rounded-[22px] p-3 transition-[opacity,transform] duration-250 ease-out motion-reduce:transition-none ${
          closing
            ? "-translate-y-2 scale-[0.98] opacity-0"
            : "bakinfy-glass-enter translate-y-0 scale-100 opacity-100"
        }`}
      >
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192.png"
            alt="BAKINFY"
            width={42}
            height={42}
            className="size-10.5 shrink-0 rounded-[12px] ring-1 ring-white/60 shadow-xs"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-navy">
              Install BAKINFY
            </p>
            <p className="truncate text-[11px] font-medium text-cocoa">
              Faster ordering &amp; one-tap tracking
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleInstall()}
            className="bakinfy-pressable inline-flex min-h-9 shrink-0 items-center rounded-full bg-navy px-4 py-1.5 text-xs font-semibold text-ivory shadow-xs hover:bg-navy/90"
          >
            Install
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install notification"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-navy/60 transition-colors hover:bg-white/60 hover:text-navy"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-3.5" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        {showIosHint ? (
          <p className="mt-2.5 rounded-xl border border-white/60 bg-white/55 px-3 py-2 text-xs leading-5 text-navy">
            In Safari, tap <strong>Share</strong> then{" "}
            <strong>Add to Home Screen</strong>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
