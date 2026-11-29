import { NextResponse, type NextRequest } from "next/server";

const ADMIN_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_admin"
    : "bakinfy_admin_session";

const PARTNER_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_partner"
    : "bakinfy_partner_session";

const CUSTOMER_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-bakinfy_customer"
    : "bakinfy_customer_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!adminCookie || !adminCookie.includes(".")) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith("/partners/portal")) {
    const partnerCookie = request.cookies.get(PARTNER_COOKIE_NAME)?.value;
    if (!partnerCookie || !partnerCookie.includes(".")) {
      return NextResponse.redirect(new URL("/partners/login", request.url));
    }
  }

  if (pathname.startsWith("/account")) {
    const customerCookie = request.cookies.get(CUSTOMER_COOKIE_NAME)?.value;
    if (!customerCookie || !customerCookie.includes(".")) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/partners/portal/:path*", "/account/:path*"],
};
