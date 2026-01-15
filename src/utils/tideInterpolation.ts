import type { TidePrediction, HiLoTide } from "../types";

/**
 * Interpolates hourly tide predictions from hi/lo data using sinusoidal interpolation.
 * Tides follow a roughly sinusoidal pattern between highs and lows.
 */
export function interpolateFromHiLo(hiLoData: HiLoTide[]): TidePrediction[] {
  if (hiLoData.length < 2) {
    return [];
  }

  // Sort by time
  const sorted = [...hiLoData].sort(
    (a, b) => parseTimestamp(a.t).getTime() - parseTimestamp(b.t).getTime()
  );

  const predictions: TidePrediction[] = [];

  // Interpolate between each pair of hi/lo points
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i];
    const end = sorted[i + 1];

    const startTime = parseTimestamp(start.t);
    const endTime = parseTimestamp(end.t);
    const startValue = parseFloat(start.v);
    const endValue = parseFloat(end.v);

    // Generate hourly points using cosine interpolation
    const hourlyPoints = interpolateSegment(
      startTime,
      endTime,
      startValue,
      endValue
    );

    // Add points, avoiding duplicates at segment boundaries
    for (const point of hourlyPoints) {
      const lastPrediction = predictions[predictions.length - 1];
      if (!lastPrediction || lastPrediction.t !== point.t) {
        predictions.push(point);
      }
    }
  }

  return predictions;
}

/**
 * Parse timestamp string "YYYY-MM-DD HH:mm" to Date
 */
function parseTimestamp(timestamp: string): Date {
  const [datePart, timePart] = timestamp.split(" ");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

/**
 * Format Date to "YYYY-MM-DD HH:mm"
 */
function formatTimestamp(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

/**
 * Interpolate between two points using cosine interpolation.
 * This creates a smooth sinusoidal curve typical of tidal patterns.
 */
function interpolateSegment(
  startTime: Date,
  endTime: Date,
  startValue: number,
  endValue: number
): TidePrediction[] {
  const points: TidePrediction[] = [];
  const startMs = startTime.getTime();
  const endMs = endTime.getTime();
  const duration = endMs - startMs;

  // Generate points at hourly intervals
  const hourMs = 60 * 60 * 1000;

  // Start from the beginning of the hour at or after startTime
  let currentMs = Math.ceil(startMs / hourMs) * hourMs;

  // Include the start point if it's close to an hour boundary
  if (startMs === currentMs || Math.abs(startMs - currentMs + hourMs) < 60000) {
    points.push({
      t: formatTimestamp(startTime),
      v: startValue.toFixed(3),
    });
    if (startMs === currentMs) {
      currentMs += hourMs;
    }
  }

  // Generate hourly points
  while (currentMs < endMs) {
    const progress = (currentMs - startMs) / duration;

    // Cosine interpolation: creates smooth curve between high and low
    // Uses (1 - cos(π * t)) / 2 which goes from 0 to 1 smoothly
    const smoothProgress = (1 - Math.cos(Math.PI * progress)) / 2;
    const value = startValue + (endValue - startValue) * smoothProgress;

    points.push({
      t: formatTimestamp(new Date(currentMs)),
      v: value.toFixed(3),
    });

    currentMs += hourMs;
  }

  return points;
}
