import type { GeocodingResult } from "../types";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export async function geocodeAddress(
  address: string
): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    q: address,
    format: "json",
    countrycodes: "us",
    limit: "5",
  });

  const response = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: {
      "User-Agent": "TideCalendar/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Geocoding failed: ${response.status}`);
  }

  return response.json();
}
