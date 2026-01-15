import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import type { Station, UserLocation, TidePrediction, HiLoTide } from "../types";
import { useStations, useTideData } from "../hooks";
import { findNearestStation } from "../utils/stationFinder";

interface CalendarContextValue {
  // Location & Station
  userLocation: UserLocation | null;
  setUserLocation: (location: UserLocation | null) => void;
  selectedStation: Station | null;
  stationDistance: number | null;
  stations: Station[];
  stationsLoading: boolean;
  stationsError: string | null;

  // Date Selection
  selectedMonth: number;
  selectedYear: number;
  setSelectedMonth: (month: number) => void;
  setSelectedYear: (year: number) => void;

  // Tide Data
  predictions: Map<string, TidePrediction[]>;
  hiLo: Map<string, HiLoTide[]>;
  tideLoading: boolean;
  tideError: string | null;
  minTide: number;
  maxTide: number;
}

const CalendarContext = createContext<CalendarContextValue | null>(null);

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  // Current date for defaults
  const now = new Date();

  // Location & Station state
  const [userLocation, setUserLocation] = useState<UserLocation | null>(() => {
    const saved = localStorage.getItem("tide-calendar-location");
    return saved ? JSON.parse(saved) : null;
  });

  // Date state
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // Load stations
  const { stations, loading: stationsLoading, error: stationsError } = useStations();

  // Find nearest station
  const { selectedStation, stationDistance } = useMemo(() => {
    if (!userLocation || stations.length === 0) {
      return { selectedStation: null, stationDistance: null };
    }
    const result = findNearestStation(userLocation.lat, userLocation.lng, stations);
    return {
      selectedStation: result?.station || null,
      stationDistance: result?.distance || null,
    };
  }, [userLocation, stations]);

  // Fetch tide data
  const {
    data: tideData,
    loading: tideLoading,
    error: tideError,
    minTide,
    maxTide,
  } = useTideData(selectedStation?.id || null, selectedYear, selectedMonth);

  // Persist location
  useEffect(() => {
    if (userLocation) {
      localStorage.setItem("tide-calendar-location", JSON.stringify(userLocation));
    } else {
      localStorage.removeItem("tide-calendar-location");
    }
  }, [userLocation]);

  const value: CalendarContextValue = {
    userLocation,
    setUserLocation,
    selectedStation,
    stationDistance,
    stations,
    stationsLoading,
    stationsError,
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
    predictions: tideData.predictions,
    hiLo: tideData.hiLo,
    tideLoading,
    tideError,
    minTide,
    maxTide,
  };

  return (
    <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>
  );
}

export function useCalendarContext() {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error("useCalendarContext must be used within CalendarProvider");
  }
  return context;
}
