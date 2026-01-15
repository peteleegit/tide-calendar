import { useMemo } from "react";
import { useCalendarContext } from "../../context/CalendarContext";
import { DayCell } from "./DayCell";
import "./CalendarGrid.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarDay {
  date: Date;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  dateKey: string; // YYYY-MM-DD format for data lookup
}

export function CalendarGrid() {
  const { selectedMonth, selectedYear } = useCalendarContext();

  const calendarDays = useMemo(() => {
    const days: CalendarDay[] = [];
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);

    // Fill in days from previous month
    const startDayOfWeek = firstDay.getDay();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(selectedYear, selectedMonth, -i);
      days.push({
        date,
        dayOfMonth: date.getDate(),
        isCurrentMonth: false,
        dateKey: formatDateKey(date),
      });
    }

    // Fill in days of current month
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const date = new Date(selectedYear, selectedMonth, d);
      days.push({
        date,
        dayOfMonth: d,
        isCurrentMonth: true,
        dateKey: formatDateKey(date),
      });
    }

    // Fill in days from next month to complete the grid
    const remaining = 7 - (days.length % 7);
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        const date = new Date(selectedYear, selectedMonth + 1, i);
        days.push({
          date,
          dayOfMonth: i,
          isCurrentMonth: false,
          dateKey: formatDateKey(date),
        });
      }
    }

    return days;
  }, [selectedMonth, selectedYear]);

  return (
    <div className="calendar-grid-container">
      <div className="weekday-header">
        {WEEKDAYS.map((day) => (
          <div key={day} className="weekday-cell">
            {day}
          </div>
        ))}
      </div>
      <div className="calendar-grid">
        {calendarDays.map((day) => (
          <DayCell key={day.dateKey} day={day} />
        ))}
      </div>
    </div>
  );
}

function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
