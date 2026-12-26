import { NextResponse } from "next/server";
import { getBakinfyEngine } from "@bakinfy/backend";
import { enforceRouteRateLimit } from "../../../../lib/request-security";

export interface PlaceSuggestionPayload {
  id: string;
  primaryLabel: string;
  secondaryLabel: string;
  pincode: string;
  lat?: number;
  lon?: number;
  serviceable: boolean | null;
  matchedArea?: {
    id: string;
    label: string;
    pincodePrefix: string;
    deliveryFeePaise: number;
    freeAbovePaise?: number | null;
  };
}

interface SearchCacheEntry {
  expiresAt: number;
  source: "google" | "osm";
  places: Omit<PlaceSuggestionPayload, "serviceable" | "matchedArea">[];
}

interface ServiceAreaItem {
  id: string;
  label: string;
  city?: string;
  pincodePrefix: string;
  deliveryFeePaise: number;
  freeAbovePaise?: number | null;
}

const PLACE_CACHE = new Map<string, SearchCacheEntry>();
const CACHE_TTL_MS = 5 * 60_000;

interface PhotonResponse {
  features?: {
    geometry?: { coordinates?: [number, number] };
    properties?: {
      osm_id?: number;
      name?: string;
      street?: string;
      district?: string;
      locality?: string;
      city?: string;
      county?: string;
      state?: string;
      postcode?: string;
      countrycode?: string;
      country?: string;
    };
  }[];
}

interface NominatimSearchItem {
  place_id?: number;
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  address?: {
    road?: string;
    neighbourhood?: string;
    suburb?: string;
    city_district?: string;
    village?: string;
    town?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country_code?: string;
  };
}

interface GoogleAutocompleteResponse {
  status?: string;
  predictions?: {
    place_id: string;
    description: string;
    structured_formatting?: {
      main_text?: string;
      secondary_text?: string;
    };
  }[];
}

interface GooglePlaceDetailsResponse {
  result?: {
    name?: string;
    formatted_address?: string;
    geometry?: { location?: { lat?: number; lng?: number } };
    address_components?: {
      long_name?: string;
      types?: string[];
    }[];
  };
}

function cleanPin(raw: string | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  return digits.length === 6 ? digits : "";
}

async function fetchFromGooglePlaces(
  query: string,
  apiKey: string,
): Promise<Omit<PlaceSuggestionPayload, "serviceable" | "matchedArea">[] | null> {
  const autoUrl = new URL(
    "https://maps.googleapis.com/maps/api/place/autocomplete/json",
  );
  autoUrl.searchParams.set("input", query);
  autoUrl.searchParams.set("components", "country:in");
  autoUrl.searchParams.set("types", "geocode");
  autoUrl.searchParams.set("language", "en");
  autoUrl.searchParams.set("key", apiKey);

  const autoRes = await fetch(autoUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(3500),
  });
  if (!autoRes.ok) return null;
  const autoJson = (await autoRes.json()) as GoogleAutocompleteResponse;
  const predictions = (autoJson.predictions ?? []).slice(0, 5);
  if (predictions.length === 0) return [];

  const detailed = await Promise.all(
    predictions.map(async (pred) => {
      try {
        const detUrl = new URL(
          "https://maps.googleapis.com/maps/api/place/details/json",
        );
        detUrl.searchParams.set("place_id", pred.place_id);
        detUrl.searchParams.set(
          "fields",
          "name,formatted_address,geometry,address_components",
        );
        detUrl.searchParams.set("key", apiKey);
        const detRes = await fetch(detUrl, {
          cache: "no-store",
          signal: AbortSignal.timeout(3000),
        });
        if (!detRes.ok) return null;
        const detJson = (await detRes.json()) as GooglePlaceDetailsResponse;
        const result = detJson.result;
        const postalComp = result?.address_components?.find((c) =>
          c.types?.includes("postal_code"),
        );
        const pincode = cleanPin(postalComp?.long_name);
        const primary =
          pred.structured_formatting?.main_text?.trim() ||
          result?.name?.trim() ||
          pred.description.split(",")[0]?.trim() ||
          pred.description;
        const secondaryBase =
          pred.structured_formatting?.secondary_text?.trim() ||
          result?.formatted_address ||
          "";
        return {
          id: `g:${pred.place_id}`,
          primaryLabel: primary,
          secondaryLabel: pincode && !secondaryBase.includes(pincode)
            ? `${secondaryBase} · ${pincode}`
            : secondaryBase,
          pincode,
          lat: result?.geometry?.location?.lat,
          lon: result?.geometry?.location?.lng,
        };
      } catch {
        return null;
      }
    }),
  );

  return detailed.filter(
    (item): item is NonNullable<typeof item> => item !== null,
  );
}

async function fetchFromPhotonAndNominatim(
  query: string,
): Promise<Omit<PlaceSuggestionPayload, "serviceable" | "matchedArea">[]> {
  try {
    const photonUrl = new URL("https://photon.komoot.io/api/");
    photonUrl.searchParams.set("q", `${query}`);
    photonUrl.searchParams.set("limit", "7");
    photonUrl.searchParams.set("lang", "en");
    // Gentle bias toward Varanasi launch hub without restricting all-India matches
    photonUrl.searchParams.set("lat", "25.3176");
    photonUrl.searchParams.set("lon", "82.9739");

    const res = await fetch(photonUrl, {
      headers: {
        "User-Agent": "BAKINFY-Storefront/1.0 (https://www.bakinfy.com)",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });

    if (res.ok) {
      const json = (await res.json()) as PhotonResponse;
      const indianFeatures = (json.features ?? []).filter((f) => {
        const cc = f.properties?.countrycode?.toUpperCase();
        const country = f.properties?.country?.toLowerCase();
        return cc === "IN" || country === "india";
      });

      const mapped = indianFeatures
        .map((f, idx) => {
          const p = f.properties ?? {};
          const primaryLabel =
            p.name?.trim() ||
            p.street?.trim() ||
            p.locality?.trim() ||
            p.district?.trim() ||
            p.city?.trim() ||
            "";
          if (!primaryLabel) return null;
          const pincode = cleanPin(p.postcode);
          const locality = p.locality || p.district || "";
          const city = p.city || p.county || "";
          const state = p.state || "";
          const parts = [locality, city, state]
            .map((part) => part.trim())
            .filter(
              (part, i, arr) =>
                part.length > 0 &&
                part.toLowerCase() !== primaryLabel.toLowerCase() &&
                arr.findIndex((x) => x.toLowerCase() === part.toLowerCase()) === i,
            );
          const secondaryBase = parts.join(", ") || "India";
          const coords = f.geometry?.coordinates;
          return {
            id: `osm:p:${p.osm_id ?? idx}:${primaryLabel}`,
            primaryLabel,
            secondaryLabel:
              pincode && !secondaryBase.includes(pincode)
                ? `${secondaryBase} · ${pincode}`
                : secondaryBase,
            pincode,
            lon: coords?.[0],
            lat: coords?.[1],
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      const deduped: typeof mapped = [];
      const seen = new Set<string>();
      for (const entry of mapped) {
        const key = `${entry.primaryLabel.toLowerCase()}::${entry.pincode}`;
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(entry);
        }
      }
      if (deduped.length > 0) {
        return deduped.slice(0, 5);
      }
    }
  } catch {
    // Fall through to Nominatim
  }

  try {
    const nomUrl = new URL("https://nominatim.openstreetmap.org/search");
    nomUrl.searchParams.set("format", "jsonv2");
    nomUrl.searchParams.set("countrycodes", "in");
    nomUrl.searchParams.set("addressdetails", "1");
    nomUrl.searchParams.set("limit", "5");
    nomUrl.searchParams.set("q", query);

    const res = await fetch(nomUrl, {
      headers: {
        "User-Agent": "BAKINFY-Storefront/1.0 (https://www.bakinfy.com)",
        "Accept-Language": "en-IN,en;q=0.9",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const items = (await res.json()) as NominatimSearchItem[];
    return items
      .map((item, idx) => {
        const addr = item.address ?? {};
        const primaryLabel =
          item.name?.trim() ||
          addr.neighbourhood?.trim() ||
          addr.suburb?.trim() ||
          addr.road?.trim() ||
          addr.city?.trim() ||
          item.display_name?.split(",")[0]?.trim() ||
          "";
        if (!primaryLabel) return null;
        const pincode = cleanPin(addr.postcode);
        const city = addr.city || addr.town || addr.village || addr.city_district || "";
        const state = addr.state || "";
        const secondaryParts = [addr.suburb, city, state].filter(
          (v): v is string =>
            Boolean(v?.trim()) &&
            v!.trim().toLowerCase() !== primaryLabel.toLowerCase(),
        );
        const secondaryBase =
          secondaryParts.filter((v, i, arr) => arr.indexOf(v) === i).join(", ") ||
          "India";
        return {
          id: `osm:n:${item.place_id ?? idx}`,
          primaryLabel,
          secondaryLabel:
            pincode && !secondaryBase.includes(pincode)
              ? `${secondaryBase} · ${pincode}`
              : secondaryBase,
          pincode,
          lat: item.lat ? Number(item.lat) : undefined,
          lon: item.lon ? Number(item.lon) : undefined,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .slice(0, 5);
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const limited = enforceRouteRateLimit(request, "location/search", 30, 60_000);
  if (limited) return limited;
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();

  if (query.length < 3) {
    return NextResponse.json({
      ok: true,
      data: { source: "osm", suggestions: [] },
    });
  }

  const now = Date.now();
  const cacheKey = query.toLowerCase();
  const cached = PLACE_CACHE.get(cacheKey);

  let source: "google" | "osm" = "osm";
  let rawPlaces: Omit<PlaceSuggestionPayload, "serviceable" | "matchedArea">[] =
    [];

  if (cached && cached.expiresAt > now) {
    source = cached.source;
    rawPlaces = cached.places;
  } else {
    const googleKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
    if (googleKey) {
      const googleResults = await fetchFromGooglePlaces(query, googleKey);
      if (googleResults && googleResults.length > 0) {
        source = "google";
        rawPlaces = googleResults;
      }
    }
    if (rawPlaces.length === 0) {
      source = "osm";
      rawPlaces = await fetchFromPhotonAndNominatim(query);
    }

    if (PLACE_CACHE.size >= 200) {
      const oldestKey = PLACE_CACHE.keys().next().value;
      if (oldestKey) PLACE_CACHE.delete(oldestKey);
    }
    PLACE_CACHE.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      source,
      places: rawPlaces,
    });
  }

  // Cross-reference Admin serviceable delivery pincodes dynamically
  let activeAreas: ServiceAreaItem[] = [];
  try {
    const backendRes = await getBakinfyEngine().dispatch({
      method: "GET",
      path: "/delivery/options",
      clientKey: "cache",
    });
    if (backendRes.kind === "json" && backendRes.status === 200) {
      const dataObj = (
        backendRes.payload as { data?: { areas?: ServiceAreaItem[] } }
      )?.data;
      activeAreas = dataObj?.areas ?? [];
    }
  } catch {
    activeAreas = [];
  }

  const suggestions: PlaceSuggestionPayload[] = rawPlaces.map((place) => {
    if (!place.pincode) {
      return { ...place, serviceable: null };
    }
    const matchedArea = activeAreas.find(
      (area) => area.pincodePrefix === place.pincode,
    );
    if (matchedArea) {
      return {
        ...place,
        serviceable: true,
        matchedArea: {
          id: matchedArea.id,
          label: matchedArea.label,
          pincodePrefix: matchedArea.pincodePrefix,
          deliveryFeePaise: matchedArea.deliveryFeePaise,
          freeAbovePaise: matchedArea.freeAbovePaise ?? null,
        },
      };
    }
    return { ...place, serviceable: false };
  });

  return NextResponse.json({
    ok: true,
    data: {
      source,
      suggestions,
    },
  });
}
