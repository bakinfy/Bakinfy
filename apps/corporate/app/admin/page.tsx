import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSessionToken } from "../../lib/admin-session";

async function AdminRootRedirect() {
  const token = await getAdminSessionToken();
  if (token) {
    return redirect("/admin/dashboard");
  }
  return redirect("/admin/login");
}

export default function AdminRootPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-cocoa">Loading…</div>}>
      <AdminRootRedirect />
    </Suspense>
  );
}
