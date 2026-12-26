import { NextResponse } from "next/server";
import { enforceRouteRateLimit } from "../../../../lib/request-security";

interface NominatimResponse {
  address?: {
    postcode?: string;
    suburb?: string;
    neighbourhood?: string;
    village?: string;
    town?: string;
    city_district?: string;
    city?: string;
    state_district?: string;
  };
}

export async function GET(request: Request) {
  const limited = enforceRouteRateLimit(request, "location/reverse", 20, 60_000);
  if (limited) return limited;
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid GPS coordinates." },
      { status: 400 },
    );
  }

  try {
    const endpoint = new URL("https://nominatim.openstreetmap.org/reverse");
    endpoint.searchParams.set("format", "jsonv2");
    endpoint.searchParams.set("lat", lat.toFixed(6));
    endpoint.searchParams.set("lon", lon.toFixed(6));
    endpoint.searchParams.set("zoom", "18");
    endpoint.searchParams.set("addressdetails", "1");

    const res = await fetch(endpoint, {
      headers: {
        "User-Agent": "BAKINFY-Storefront/1.0 (https://www.bakinfy.com)",
        "Accept-Language": "en-IN,en;q=0.9",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "Unable to resolve your location right now." },
        { status: 502 },
      );
    }

    const payload = (await res.json()) as NominatimResponse;
    const addr = payload.address ?? {};
    const rawPostcode = (addr.postcode ?? "").replace(/\D/g, "");
    const pincode = rawPostcode.length === 6 ? rawPostcode : "";
    const locality =
      addr.suburb ||
      addr.neighbourhood ||
      addr.village ||
      addr.town ||
      addr.city_district ||
      addr.city ||
      addr.state_district ||
      "";
    const city = addr.city || addr.town || addr.state_district || "";

    if (!pincode && !locality) {
      return NextResponse.json(
        { ok: false, error: "Could not detect an Indian pincode here. Please enter it manually." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        pincode,
        locality,
        city,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Location lookup timed out. Please enter your 6-digit pincode." },
      { status: 504 },
    );
  }
}
