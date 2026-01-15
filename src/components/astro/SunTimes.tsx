import type { SunMoonData } from "../../hooks/useSunMoon";
import { formatTime } from "../../hooks/useSunMoon";
import "./SunTimes.css";

interface SunTimesProps {
  data: SunMoonData;
}

export function SunTimes({ data }: SunTimesProps) {
  return (
    <div className="sun-times">
      <span className="sunrise" title="Sunrise">
        <svg viewBox="0 0 24 24" width="12" height="12">
          <circle cx="12" cy="14" r="5" fill="#ffa500" />
          <line x1="12" y1="2" x2="12" y2="6" stroke="#ffa500" strokeWidth="2" />
          <line x1="4" y1="14" x2="8" y2="14" stroke="#ffa500" strokeWidth="2" />
          <line x1="16" y1="14" x2="20" y2="14" stroke="#ffa500" strokeWidth="2" />
          <line x1="6" y1="8" x2="8.5" y2="10.5" stroke="#ffa500" strokeWidth="2" />
          <line x1="18" y1="8" x2="15.5" y2="10.5" stroke="#ffa500" strokeWidth="2" />
          <line x1="2" y1="20" x2="22" y2="20" stroke="#666" strokeWidth="1" />
        </svg>
        {formatTime(data.sunrise)}
      </span>
      <span className="sunset" title="Sunset">
        <svg viewBox="0 0 24 24" width="12" height="12">
          <circle cx="12" cy="14" r="5" fill="#ff6347" />
          <line x1="12" y1="6" x2="12" y2="2" stroke="#ff6347" strokeWidth="2" />
          <line x1="4" y1="14" x2="8" y2="14" stroke="#ff6347" strokeWidth="2" />
          <line x1="16" y1="14" x2="20" y2="14" stroke="#ff6347" strokeWidth="2" />
          <line x1="6" y1="8" x2="8.5" y2="10.5" stroke="#ff6347" strokeWidth="2" />
          <line x1="18" y1="8" x2="15.5" y2="10.5" stroke="#ff6347" strokeWidth="2" />
          <line x1="2" y1="20" x2="22" y2="20" stroke="#666" strokeWidth="1" />
        </svg>
        {formatTime(data.sunset)}
      </span>
    </div>
  );
}
