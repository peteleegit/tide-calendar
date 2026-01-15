import type { HiLoTide } from "../../types";
import "./TideInfo.css";

interface TideInfoProps {
  hiLo: HiLoTide[];
}

export function TideInfo({ hiLo }: TideInfoProps) {
  if (hiLo.length === 0) return null;

  return (
    <div className="tide-info">
      {hiLo.map((tide, index) => {
        const time = new Date(tide.t);
        const timeStr = time.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
        const height = parseFloat(tide.v).toFixed(1);
        const isHigh = tide.type === "H";

        return (
          <div key={index} className={`tide-item ${isHigh ? "high" : "low"}`}>
            <span className="tide-type">{isHigh ? "H" : "L"}</span>
            <span className="tide-time">{timeStr}</span>
            <span className="tide-height">{height}ft</span>
          </div>
        );
      })}
    </div>
  );
}
