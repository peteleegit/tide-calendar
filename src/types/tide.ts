export interface TidePrediction {
  t: string; // timestamp "YYYY-MM-DD HH:mm"
  v: string; // value (water level in feet)
}

export interface HiLoTide {
  t: string; // timestamp
  v: string; // value
  type: "H" | "L"; // High or Low
}

export interface TideDataByDay {
  predictions: TidePrediction[];
  hiLo: HiLoTide[];
}
