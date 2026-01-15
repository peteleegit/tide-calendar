export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  state: string;
  timezone: string;
  timezonecorr: number;
}

export interface GeocodingResult {
  lat: string;
  lon: string;
  display_name: string;
  boundingbox: string[];
}

export interface UserLocation {
  lat: number;
  lng: number;
  address: string;
}
