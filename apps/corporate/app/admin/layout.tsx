import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminSessionProvider } from "../../lib/use-admin-role";

export const metadata: Metadata = {
  title: {
    default: "BAKINFY Admin — Operations",
    template: "%s | BAKINFY Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminSessionProvider>{children}</AdminSessionProvider>;
}
