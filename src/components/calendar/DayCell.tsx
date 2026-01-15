import { useMemo } from "react";
import { useCalendarContext } from "../../context/CalendarContext";
import { TideGraph } from "../tide/TideGraph";
import { TideInfo } from "../tide/TideInfo";
import { MoonPhase } from "../astro/MoonPhase";
import { SunTimes } from "../astro/SunTimes";
import { getSunMoonData, getMoonPhaseName } from "../../hooks/useSunMoon";
import "./DayCell.css";

interface DayCellProps {
  day: {
    date: Date;
    dayOfMonth: number;
    isCurrentMonth: boolean;
    dateKey: string;
  };
}

export function DayCell({ day }: DayCellProps) {
  const {
    predictions,
    hiLo,
    minTide,
    maxTide,
    selectedStation,
  } = useCalendarContext();

  const dayPredictions = predictions.get(day.dateKey) || [];
  const dayHiLo = hiLo.get(day.dateKey) || [];

  const sunMoonData = useMemo(() => {
    if (!selectedStation) return null;
    return getSunMoonData(day.date, selectedStation.lat, selectedStation.lng);
  }, [day.date, selectedStation]);

  const moonPhaseName = sunMoonData
    ? getMoonPhaseName(sunMoonData.moonPhase)
    : null;

  return (
    <div
      className={`day-cell ${day.isCurrentMonth ? "" : "other-month"}`}
    >
      <div className="day-header">
        {moonPhaseName && <MoonPhase phase={moonPhaseName} />}
        <span className="day-number">{day.dayOfMonth}</span>
      </div>

      <div className="day-content">
        {dayPredictions.length > 0 ? (
          <TideGraph
            predictions={dayPredictions}
            minTide={minTide}
            maxTide={maxTide}
            sunrise={sunMoonData?.sunrise}
            sunset={sunMoonData?.sunset}
          />
        ) : (
          <div className="no-data">No tide data</div>
        )}
      </div>

      <div className="day-footer">
        {dayHiLo.length > 0 && <TideInfo hiLo={dayHiLo} />}
        {sunMoonData && <SunTimes data={sunMoonData} />}
      </div>
    </div>
  );
}
