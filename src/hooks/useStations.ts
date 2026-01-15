import { useState, useEffect } from "react";
import type { Station } from "../types";
import { fetchAllStations } from "../api/noaa";

interface UseStationsResult {
  stations: Station[];
  loading: boolean;
  error: string | null;
}

export function useStations(): UseStationsResult {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStations() {
      try {
        // Try to load from localStorage cache first
        const cached = localStorage.getItem("noaa-stations");
        const cacheTime = localStorage.getItem("noaa-stations-time");

        if (cached && cacheTime) {
          const age = Date.now() - parseInt(cacheTime, 10);
          // Cache for 7 days
          if (age < 7 * 24 * 60 * 60 * 1000) {
            if (!cancelled) {
              setStations(JSON.parse(cached));
              setLoading(false);
            }
            return;
          }
        }

        const data = await fetchAllStations();
        if (!cancelled) {
          setStations(data);
          // Cache the stations
          localStorage.setItem("noaa-stations", JSON.stringify(data));
          localStorage.setItem("noaa-stations-time", Date.now().toString());
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load stations");
          setLoading(false);
        }
      }
    }

    loadStations();
    return () => {
      cancelled = true;
    };
  }, []);

  return { stations, loading, error };
}
