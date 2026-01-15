import { useCalendarContext } from "../../context/CalendarContext";
import { LocationSearch } from "../search/LocationSearch";
import "./CalendarHeader.css";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

interface CalendarHeaderProps {
  onExport: () => void;
  isExporting: boolean;
}

export function CalendarHeader({ onExport, isExporting }: CalendarHeaderProps) {
  const {
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
    selectedStation,
    stationDistance,
    tideLoading,
  } = useCalendarContext();

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  return (
    <header className="calendar-header">
      <div className="header-top">
        <LocationSearch />
      </div>

      <div className="header-main">
        <div className="station-info">
          {selectedStation ? (
            <>
              <h1 className="station-name">{selectedStation.name}</h1>
              {stationDistance && (
                <p className="station-distance">
                  {stationDistance.toFixed(1)} km from selected location
                </p>
              )}
            </>
          ) : (
            <h1 className="station-name">Select a location to view tides</h1>
          )}
        </div>

        <div className="month-nav">
          <button
            className="nav-btn"
            onClick={handlePrevMonth}
            aria-label="Previous month"
          >
            &larr;
          </button>
          <h2 className="month-title">
            {MONTH_NAMES[selectedMonth]} {selectedYear}
          </h2>
          <button
            className="nav-btn"
            onClick={handleNextMonth}
            aria-label="Next month"
          >
            &rarr;
          </button>
        </div>

        <button
          className="export-btn"
          onClick={onExport}
          disabled={!selectedStation || isExporting}
          aria-label="Export calendar as image"
        >
          {isExporting ? "Exporting..." : "Export Image"}
        </button>

        {tideLoading && <p className="loading-indicator">Loading tide data...</p>}
      </div>
    </header>
  );
}
