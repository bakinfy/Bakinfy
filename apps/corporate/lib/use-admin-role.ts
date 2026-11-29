"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

export function useAdminSession() {
  const router = useRouter();
  const [session, setSession] = useState<ClientAdminSession | null>(null);
  const [authState, setAuthState] = useState<
    "loading" | "authenticated" | "unauthenticated"
  >("loading");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          if (!active) return;
          setAuthState("unauthenticated");
          router.replace("/admin/login");
          return;
        }
        if (!res.ok) {
          if (active) setAuthState("unauthenticated");
          return;
        }
        const json = (await res.json()) as { data?: ClientAdminSession };
        if (!active) return;
        if (json?.data) {
          setSession(json.data);
          setAuthState("authenticated");
        } else {
          setAuthState("unauthenticated");
          router.replace("/admin/login");
        }
      })
      .catch(() => {
        if (active) setAuthState("unauthenticated");
      });
    return () => {
      active = false;
    };
  }, [router]);

  return {
    session,
    authState,
    isOwner: session?.staffRole === "owner",
    staffRole: session?.staffRole ?? null,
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
