import { NextResponse } from "next/server";
import { getSupabaseCustomerAuthStatus } from "@bakinfy/backend";
import { getVerifiedCustomerSession } from "../../../../../lib/customer-session";

export async function GET() {
  const status = getSupabaseCustomerAuthStatus();
  const session = await getVerifiedCustomerSession();

  return NextResponse.json({
    data: {
      ...status,
      customer: session
        ? {
            id: session.sub,
            email: session.email ?? null,
            phone: session.phone ?? null,
            name: session.name,
            provider: session.provider,
          }
        : null,
    },
  });
}
