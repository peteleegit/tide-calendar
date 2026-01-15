import { forwardRef, useMemo } from "react";
import { useCalendarContext } from "../../context/CalendarContext";
import { TideGraph } from "../tide/TideGraph";
import { TideInfo } from "../tide/TideInfo";
import { MoonPhase } from "../astro/MoonPhase";
import { SunTimes } from "../astro/SunTimes";
import { getSunMoonData, getMoonPhaseName } from "../../hooks/useSunMoon";
import "./PrintableCalendar.css";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface PrintableCalendarProps {
  bannerImageUrl?: string | null;
}

export const PrintableCalendar = forwardRef<HTMLDivElement, PrintableCalendarProps>(
  ({ bannerImageUrl }, ref) => {
  const {
    selectedMonth,
    selectedYear,
    selectedStation,
    predictions,
    hiLo,
    minTide,
    maxTide,
  } = useCalendarContext();

  const days = useMemo(() => {
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
    const startPadding = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const result = [];

    // Previous month padding
    for (let i = 0; i < startPadding; i++) {
      const date = new Date(selectedYear, selectedMonth, -startPadding + i + 1);
      result.push({
        date,
        dayOfMonth: date.getDate(),
        isCurrentMonth: false,
        dateKey: formatDateKey(date),
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(selectedYear, selectedMonth, i);
      result.push({
        date,
        dayOfMonth: i,
        isCurrentMonth: true,
        dateKey: formatDateKey(date),
      });
    }

    // Next month padding
    const remaining = 7 - (result.length % 7);
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        const date = new Date(selectedYear, selectedMonth + 1, i);
        result.push({
          date,
          dayOfMonth: i,
          isCurrentMonth: false,
          dateKey: formatDateKey(date),
        });
      }
    }

    return result;
  }, [selectedYear, selectedMonth]);

  const weeks = useMemo(() => {
    const result = [];
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7));
    }
    return result;
  }, [days]);

  return (
    <div ref={ref} className="printable-calendar">
      <div
        className="printable-banner"
        style={bannerImageUrl ? {
          backgroundImage: `url(${bannerImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        } : undefined}
      >
        <div className="printable-banner-overlay">
          <h1 className="printable-title">
            {selectedStation?.name || "Tide Calendar"}
          </h1>
          <h2 className="printable-month">
            {MONTH_NAMES[selectedMonth]} {selectedYear}
          </h2>
        </div>
      </div>

      <table className="printable-grid">
        <thead>
          <tr>
            {DAY_NAMES.map((day) => (
              <th key={day} className="printable-day-header">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIdx) => (
            <tr key={weekIdx}>
              {week.map((day) => (
                <PrintableDay
                  key={day.dateKey}
                  day={day}
                  predictions={predictions}
                  hiLo={hiLo}
                  minTide={minTide}
                  maxTide={maxTide}
                  station={selectedStation}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

PrintableCalendar.displayName = "PrintableCalendar";

interface PrintableDayProps {
  day: {
    date: Date;
    dayOfMonth: number;
    isCurrentMonth: boolean;
    dateKey: string;
  };
  predictions: Map<string, { t: string; v: string }[]>;
  hiLo: Map<string, { t: string; v: string; type: "H" | "L" }[]>;
  minTide: number;
  maxTide: number;
  station: { lat: number; lng: number } | null;
}

function PrintableDay({ day, predictions, hiLo, minTide, maxTide, station }: PrintableDayProps) {
  const dayPredictions = predictions.get(day.dateKey) || [];
  const dayHiLo = hiLo.get(day.dateKey) || [];

  const sunMoonData = useMemo(() => {
    if (!station) return null;
    return getSunMoonData(day.date, station.lat, station.lng);
  }, [day.date, station]);

  const moonPhaseName = sunMoonData ? getMoonPhaseName(sunMoonData.moonPhase) : null;

  return (
    <td className={`printable-day ${day.isCurrentMonth ? "" : "other-month"}`}>
      <div className="printable-day-cell-header">
        {moonPhaseName && <MoonPhase phase={moonPhaseName} />}
        <span className="printable-day-number">{day.dayOfMonth}</span>
      </div>

      <div className="printable-day-content">
        {dayPredictions.length > 0 ? (
          <TideGraph
            predictions={dayPredictions}
            minTide={minTide}
            maxTide={maxTide}
            sunrise={sunMoonData?.sunrise}
            sunset={sunMoonData?.sunset}
          />
        ) : (
          <div className="no-data">No data</div>
        )}
      </div>

      <div className="printable-day-footer">
        {dayHiLo.length > 0 && <TideInfo hiLo={dayHiLo} />}
        {sunMoonData && <SunTimes data={sunMoonData} />}
      </div>
    </td>
  );
}

function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
