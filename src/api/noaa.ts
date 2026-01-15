import type { Station, TidePrediction, HiLoTide } from "../types";

const STATIONS_URL =
  "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions";
const DATA_URL = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter";

interface NOAAStationResponse {
  stations: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
    state: string;
    timezone: string;
    timezonecorr: number;
  }>;
}

interface NOAAPredictionsResponse {
  predictions?: TidePrediction[];
}

export async function fetchAllStations(): Promise<Station[]> {
  const response = await fetch(STATIONS_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch stations: ${response.status}`);
  }
  const data: NOAAStationResponse = await response.json();
  return data.stations.map((s) => ({
    id: s.id,
    name: s.name,
    lat: s.lat,
    lng: s.lng,
    state: s.state || "",
    timezone: s.timezone || "",
    timezonecorr: s.timezonecorr || 0,
  }));
}

export async function fetchTidePredictions(
  stationId: string,
  beginDate: string, // YYYYMMDD
  endDate: string
): Promise<TidePrediction[]> {
  const params = new URLSearchParams({
    station: stationId,
    begin_date: beginDate,
    end_date: endDate,
    product: "predictions",
    datum: "MLLW",
    units: "english",
    time_zone: "lst_ldt",
    interval: "h", // hourly intervals
    format: "json",
    application: "TideCalendar",
  });

  const response = await fetch(`${DATA_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch predictions: ${response.status}`);
  }
  const data: NOAAPredictionsResponse = await response.json();
  return data.predictions || [];
}

export async function fetchHiLoTides(
  stationId: string,
  beginDate: string,
  endDate: string
): Promise<HiLoTide[]> {
  const params = new URLSearchParams({
    station: stationId,
    begin_date: beginDate,
    end_date: endDate,
    product: "predictions",
    datum: "MLLW",
    units: "english",
    time_zone: "lst_ldt",
    interval: "hilo",
    format: "json",
    application: "TideCalendar",
  });

  const response = await fetch(`${DATA_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch hi/lo tides: ${response.status}`);
  }
  const data = await response.json();
  return data.predictions || [];
}

// Format date to YYYYMMDD for NOAA API
export function formatDateForNOAA(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

// Get first and last day of month
export function getMonthDateRange(
  year: number,
  month: number
): { beginDate: string; endDate: string } {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  return {
    beginDate: formatDateForNOAA(firstDay),
    endDate: formatDateForNOAA(lastDay),
  };
}
