/** One hour of normalized NWS gridpoint data. Accumulations are per-hour amounts. */
export interface HourlyPoint {
  time: string; // ISO instant, top of the hour, UTC
  tempC: number | null;
  windChillC: number | null;
  snowMm: number | null;
  iceMm: number | null;
  popPct: number | null;
  windSpeedKmh: number | null;
  windGustKmh: number | null;
}

export interface WeatherAlert {
  id: string;
  event: string;
  severity: string;
  headline: string;
  onset: string | null;
  ends: string | null;
  expires: string | null;
  areaDesc: string;
  sender: string;
  description: string;
}

export interface ForecastLocation {
  lat: number;
  lon: number;
  city: string;
  state: string;
  timeZone: string;
  gridId: string;
  gridX: number;
  gridY: number;
  forecastZone: string;
  county: string;
}

export interface ForecastSources {
  points: string;
  grid: string;
  alerts: string;
}

export interface ForecastBundle {
  location: ForecastLocation;
  sources: ForecastSources;
  updateTime: string;
  fetchedAt: string;
  hourly: HourlyPoint[];
  alerts: WeatherAlert[];
}
