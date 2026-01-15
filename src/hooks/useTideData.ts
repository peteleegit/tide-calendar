import { useState, useEffect, useCallback } from "react";
import type { TidePrediction, HiLoTide } from "../types";
import {
  fetchTidePredictions,
  fetchHiLoTides,
  getMonthDateRange,
} from "../api/noaa";
import { interpolateFromHiLo } from "../utils/tideInterpolation";

interface TideData {
  predictions: Map<string, TidePrediction[]>;
  hiLo: Map<string, HiLoTide[]>;
}

interface UseTideDataResult {
  data: TideData;
  loading: boolean;
  error: string | null;
  minTide: number;
  maxTide: number;
}

// Group predictions by day (YYYY-MM-DD)
function groupByDay<T extends { t: string }>(items: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const day = item.t.split(" ")[0];
    const existing = map.get(day) || [];
    existing.push(item);
    map.set(day, existing);
  }
  return map;
}

// Cache for tide data
const tideCache = new Map<string, { data: TideData; timestamp: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export function useTideData(
  stationId: string | null,
  year: number,
  month: number
): UseTideDataResult {
  const [data, setData] = useState<TideData>({
    predictions: new Map(),
    hiLo: new Map(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [minTide, setMinTide] = useState(-2);
  const [maxTide, setMaxTide] = useState(12);

  const fetchData = useCallback(async () => {
    if (!stationId) return;

    const cacheKey = `${stationId}-${year}-${month}`;
    const cached = tideCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      setData(cached.data);
      calculateMinMax(cached.data.predictions);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { beginDate, endDate } = getMonthDateRange(year, month);

      const [predictions, hiLo] = await Promise.all([
        fetchTidePredictions(stationId, beginDate, endDate),
        fetchHiLoTides(stationId, beginDate, endDate),
      ]);

      // If hourly predictions are empty but hi/lo data exists,
      // interpolate predictions from hi/lo data (for subordinate stations)
      let finalPredictions = predictions;
      if (predictions.length === 0 && hiLo.length > 0) {
        finalPredictions = interpolateFromHiLo(hiLo);
      }

      const predictionsByDay = groupByDay(finalPredictions);
      const hiLoByDay = groupByDay(hiLo);

      const newData = { predictions: predictionsByDay, hiLo: hiLoByDay };
      tideCache.set(cacheKey, { data: newData, timestamp: Date.now() });

      setData(newData);
      calculateMinMax(predictionsByDay);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tide data");
    } finally {
      setLoading(false);
    }
  }, [stationId, year, month]);

  const calculateMinMax = (predictions: Map<string, TidePrediction[]>) => {
    let min = Infinity;
    let max = -Infinity;

    predictions.forEach((dayPredictions) => {
      dayPredictions.forEach((pred) => {
        const value = parseFloat(pred.v);
        if (value < min) min = value;
        if (value > max) max = value;
      });
    });

    if (min !== Infinity && max !== -Infinity) {
      setMinTide(Math.floor(min) - 1);
      setMaxTide(Math.ceil(max) + 1);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, minTide, maxTide };
}
