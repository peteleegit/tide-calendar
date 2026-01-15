import SunCalc from "suncalc";

export interface SunMoonData {
  sunrise: Date;
  sunset: Date;
  moonPhase: number; // 0-1: 0=new, 0.5=full
  moonIllumination: number;
}

export function getSunMoonData(
  date: Date,
  lat: number,
  lng: number
): SunMoonData {
  const times = SunCalc.getTimes(date, lat, lng);
  const moonIllum = SunCalc.getMoonIllumination(date);

  return {
    sunrise: times.sunrise,
    sunset: times.sunset,
    moonPhase: moonIllum.phase,
    moonIllumination: moonIllum.fraction,
  };
}

export type MoonPhaseName =
  | "new-moon"
  | "first-quarter"
  | "full-moon"
  | "last-quarter"
  | null;

// Determine if a significant moon phase icon should be shown
export function getMoonPhaseName(phase: number): MoonPhaseName {
  // phase: 0 = new moon, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
  if (phase < 0.03 || phase > 0.97) return "new-moon";
  if (phase > 0.22 && phase < 0.28) return "first-quarter";
  if (phase > 0.47 && phase < 0.53) return "full-moon";
  if (phase > 0.72 && phase < 0.78) return "last-quarter";
  return null;
}

// Format time as HH:MM AM/PM
export function formatTime(date: Date): string {
  if (isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
