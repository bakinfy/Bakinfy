"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function AdminRouteBypass({
  children,
  storefrontChrome,
}: {
  children: ReactNode;
  storefrontChrome: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/invoice")) {
    return <>{children}</>;
  }
  return <>{storefrontChrome}</>;
}

export function StorefrontOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/invoice")) {
    return null;
  }
  return <>{children}</>;
}
