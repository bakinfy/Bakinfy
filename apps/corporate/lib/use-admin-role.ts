"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

export type ClientAdminStaffRole =
  | "owner"
  | "kitchen_dispatch"
  | "accounts"
  | "catalog_content";

export interface ClientAdminSession {
  email: string;
  name: string;
  staffRole: ClientAdminStaffRole;
  aal: string;
}

export const STAFF_ROLE_LABELS: Record<ClientAdminStaffRole, string> = {
  owner: "Founder (Owner)",
  kitchen_dispatch: "Kitchen & Dispatch",
  accounts: "Accounts & Billing",
  catalog_content: "Catalog & Content",
};

type AdminAuthState = "loading" | "authenticated" | "unauthenticated";

interface AdminSessionContextValue {
  session: ClientAdminSession | null;
  authState: AdminAuthState;
  setSessionData: (nextSession: ClientAdminSession) => void;
  clearSession: () => void;
}

const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

async function fetchVerifiedAdminSession(): Promise<{
  session: ClientAdminSession | null;
  unauthorized: boolean;
}> {
  const res = await fetch("/api/admin/session", { cache: "no-store" });
  if (res.status === 401) {
    return { session: null, unauthorized: true };
  }
  if (!res.ok) {
    return { session: null, unauthorized: false };
  }
  const json = (await res.json()) as { data?: ClientAdminSession };
  if (json?.data) {
    return { session: json.data, unauthorized: false };
  }
  return { session: null, unauthorized: true };
}

export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<ClientAdminSession | null>(null);
  const [authState, setAuthState] = useState<AdminAuthState>("loading");
  const inflightRef = useRef<Promise<{
    session: ClientAdminSession | null;
    unauthorized: boolean;
  }> | null>(null);

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginRoute) return;
    if (authState === "unauthenticated") {
      router.replace("/admin/login");
      return;
    }
    if (authState !== "loading") return;

    if (!inflightRef.current) {
      inflightRef.current = fetchVerifiedAdminSession()
        .catch(() => ({ session: null, unauthorized: false }))
        .finally(() => {
          inflightRef.current = null;
        });
    }

    let active = true;
    void inflightRef.current.then((result) => {
      if (!active) return;
      if (result.session) {
        setSession(result.session);
        setAuthState("authenticated");
        return;
      }
      setSession(null);
      setAuthState("unauthenticated");
      if (result.unauthorized) {
        router.replace("/admin/login");
      }
    });

    return () => {
      active = false;
    };
  }, [authState, isLoginRoute, router]);

  const setSessionData = useCallback((nextSession: ClientAdminSession) => {
    setSession(nextSession);
    setAuthState("authenticated");
  }, []);

  const clearSession = useCallback(() => {
    setSession(null);
    setAuthState("unauthenticated");
  }, []);

  return createElement(
    AdminSessionContext.Provider,
    { value: { session, authState, setSessionData, clearSession } },
    children,
  );
}

export function useAdminSession() {
  const ctx = useContext(AdminSessionContext);
  const router = useRouter();
  const [fallbackSession, setFallbackSession] =
    useState<ClientAdminSession | null>(null);
  const [fallbackState, setFallbackState] = useState<AdminAuthState>("loading");

  useEffect(() => {
    if (ctx) return;
    let active = true;
    fetchVerifiedAdminSession()
      .then((result) => {
        if (!active) return;
        if (result.session) {
          setFallbackSession(result.session);
          setFallbackState("authenticated");
          return;
        }
        setFallbackState("unauthenticated");
        if (result.unauthorized) {
          router.replace("/admin/login");
        }
      })
      .catch(() => {
        if (active) setFallbackState("unauthenticated");
      });
    return () => {
      active = false;
    };
  }, [ctx, router]);

  const activeSession = ctx ? ctx.session : fallbackSession;
  const activeAuthState = ctx ? ctx.authState : fallbackState;

  return {
    session: activeSession,
    authState: activeAuthState,
    isOwner: activeSession?.staffRole === "owner",
    staffRole: activeSession?.staffRole ?? null,
    setSessionData:
      ctx?.setSessionData ??
      ((nextSession: ClientAdminSession) => {
        setFallbackSession(nextSession);
        setFallbackState("authenticated");
      }),
    clearSession:
      ctx?.clearSession ??
      (() => {
        setFallbackSession(null);
        setFallbackState("unauthenticated");
      }),
  };
}

export async function executeOwnerDeleteOrRequest(params: {
  isOwner: boolean;
  deleteUrl: string;
  entityType:
    | "product"
    | "category"
    | "quote"
    | "delivery_area"
    | "outlet"
    | "partner"
    | "partner_order"
    | "stock_log";
  targetKey: string;
  targetLabel: string;
}): Promise<{ outcome: "deleted" | "requested" | "error"; message: string }> {
  if (params.isOwner) {
    const res = await fetch(params.deleteUrl, { method: "DELETE" });
    if (res.ok) {
      return {
        outcome: "deleted",
        message: `Archived "${params.targetLabel}" into Owner Recovery Vault.`,
      };
    }
    const err = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    return {
      outcome: "error",
      message: err?.error?.message ?? "Unable to remove item.",
    };
  }

  const res = await fetch("/api/admin/control/requests", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      entityType: params.entityType,
      targetKey: params.targetKey,
      targetLabel: params.targetLabel,
      reason: `Staff requested removal of "${params.targetLabel}" for Founder review.`,
    }),
  });
  if (res.ok) {
    return {
      outcome: "requested",
      message: `Owner-only lock active: Deletion request for "${params.targetLabel}" sent to Founder in Control & Audit.`,
    };
  }
  const err = (await res.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;
  return {
    outcome: "error",
    message: err?.error?.message ?? "Unable to submit removal request.",
  };
}
