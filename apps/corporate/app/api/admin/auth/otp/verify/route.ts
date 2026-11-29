import { NextResponse } from "next/server";
import { attachAdminSessionCookie } from "../../../../../../lib/admin-session";
import { isSameOriginMutation } from "../../../../../../lib/request-security";
import { dispatchToBackendJson } from "../../../../../../lib/server-bff";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Cross-origin request blocked." } },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const { status, payload } = await dispatchToBackendJson(request, {
      method: "POST",
      path: "/admin/auth/otp/verify",
      body,
    });

    const typed = payload as {
      data?: {
        token: string;
        email: string;
        name?: string;
        staffRole?: string;
        aal: string;
      };
      error?: { message?: string };
    };

    if (status < 200 || status >= 300 || !typed.data?.token) {
      return NextResponse.json(
        { error: typed.error ?? { message: "OTP verification failed." } },
        { status: status || 401 },
      );
    }

    const response = NextResponse.json({
      data: {
        email: typed.data.email,
        name: typed.data.name ?? typed.data.email,
        staffRole: typed.data.staffRole ?? "owner",
        aal: typed.data.aal,
      },
    });
    attachAdminSessionCookie(response, typed.data.token);
    return response;
  } catch {
    return NextResponse.json(
      { error: { message: "Unable to verify Admin Email OTP." } },
      { status: 500 },
    );
  }
}
