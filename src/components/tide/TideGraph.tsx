import { useMemo } from "react";
import type { TidePrediction } from "../../types";
import "./TideGraph.css";

interface TideGraphProps {
  predictions: TidePrediction[];
  minTide: number;
  maxTide: number;
  width?: number;
  height?: number;
  sunrise?: Date;
  sunset?: Date;
}

export function TideGraph({
  predictions,
  minTide,
  maxTide,
  width = 140,
  height = 70,
  sunrise,
  sunset,
}: TideGraphProps) {
  const padding = { top: 2, right: 2, bottom: 2, left: 2 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;

  const { areaPath, linePath, zeroLineY } = useMemo(() => {
    if (!predictions.length) {
      return { areaPath: "", linePath: "", zeroLineY: 0 };
    }

    const xScale = (minuteOfDay: number) =>
      (minuteOfDay / (24 * 60)) * graphWidth + padding.left;

    const yScale = (tideHeight: number) =>
      graphHeight -
      ((tideHeight - minTide) / (maxTide - minTide)) * graphHeight +
      padding.top;

    const linePoints: string[] = [];

    predictions.forEach((pred, index) => {
      const time = new Date(pred.t);
      const minuteOfDay = time.getHours() * 60 + time.getMinutes();
      const x = xScale(minuteOfDay);
      const y = yScale(parseFloat(pred.v));

      const command = index === 0 ? "M" : "L";
      linePoints.push(`${command}${x.toFixed(1)},${y.toFixed(1)}`);
    });

    // Create closed area path (fill from bottom)
    const firstX = padding.left;
    const lastX = graphWidth + padding.left;
    const bottomY = graphHeight + padding.top;

    const areaPath = `${linePoints.join(" ")} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
    const linePath = linePoints.join(" ");
    const zeroLineY = yScale(0);

    return { areaPath, linePath, zeroLineY };
  }, [predictions, graphWidth, graphHeight, minTide, maxTide, padding.left, padding.top]);

  if (!predictions.length) {
    return null;
  }

  return (
    <svg
      className="tide-graph"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      {/* Background grid lines */}
      {/* Horizontal lines for tide levels */}
      {Array.from({ length: Math.ceil((maxTide - minTide) / 2) + 1 }, (_, i) => {
        const tide = Math.ceil(minTide / 2) * 2 + i * 2;
        if (tide > maxTide) return null;
        const y =
          graphHeight -
          ((tide - minTide) / (maxTide - minTide)) * graphHeight +
          padding.top;
        return (
          <line
            key={`h-${tide}`}
            x1={padding.left}
            y1={y}
            x2={graphWidth + padding.left}
            y2={y}
            stroke={tide === 0 ? "#999" : "#ddd"}
            strokeWidth={tide === 0 ? 0.75 : 0.5}
            strokeDasharray={tide === 0 ? "none" : "2,2"}
          />
        );
      })}

      {/* Vertical lines for time (6h, 12h, 18h) */}
      {[6, 12, 18].map((hour) => {
        const x = (hour / 24) * graphWidth + padding.left;
        return (
          <line
            key={`v-${hour}`}
            x1={x}
            y1={padding.top}
            x2={x}
            y2={graphHeight + padding.top}
            stroke="#eee"
            strokeWidth="0.5"
          />
        );
      })}

      {/* Filled tide area */}
      <path d={areaPath} fill="rgba(65, 145, 205, 0.6)" stroke="none" />

      {/* Tide curve line */}
      <path
        d={linePath}
        fill="none"
        stroke="rgba(30, 100, 170, 1)"
        strokeWidth="1.5"
      />

      {/* Sunrise marker */}
      {sunrise && (() => {
        const minuteOfDay = sunrise.getHours() * 60 + sunrise.getMinutes();
        const x = (minuteOfDay / (24 * 60)) * graphWidth + padding.left;
        return (
          <line
            x1={x}
            y1={padding.top}
            x2={x}
            y2={graphHeight + padding.top}
            stroke="#ffa500"
            strokeWidth="1.5"
            strokeDasharray="3,2"
          />
        );
      })()}

      {/* Sunset marker */}
      {sunset && (() => {
        const minuteOfDay = sunset.getHours() * 60 + sunset.getMinutes();
        const x = (minuteOfDay / (24 * 60)) * graphWidth + padding.left;
        return (
          <line
            x1={x}
            y1={padding.top}
            x2={x}
            y2={graphHeight + padding.top}
            stroke="#ff6347"
            strokeWidth="1.5"
            strokeDasharray="3,2"
          />
        );
      })()}

      {/* Zero tide reference line */}
      {zeroLineY > padding.top && zeroLineY < graphHeight + padding.top && (
        <line
          x1={padding.left}
          y1={zeroLineY}
          x2={graphWidth + padding.left}
          y2={zeroLineY}
          stroke="#666"
          strokeWidth="0.75"
        />
      )}
    </svg>
  );
}
