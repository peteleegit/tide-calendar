import type { Station } from "../types";
import { haversineDistance } from "./geo";

export interface NearestStationResult {
  station: Station;
  distance: number; // in kilometers
}

export function findNearestStation(
  lat: number,
  lng: number,
  stations: Station[],
  maxDistanceKm: number = 150
): NearestStationResult | null {
  let nearest: Station | null = null;
  let minDistance = Infinity;

  for (const station of stations) {
    const distance = haversineDistance(lat, lng, station.lat, station.lng);
    if (distance < minDistance && distance <= maxDistanceKm) {
      minDistance = distance;
      nearest = station;
    }
  }

  if (nearest) {
    return { station: nearest, distance: minDistance };
  }
  return null;
}
