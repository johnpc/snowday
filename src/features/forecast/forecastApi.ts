import type { ForecastBundle } from "./types";
import type { GeocodeResult } from "@/app/api/geocode/route";

export const forecastKey = (lat: number, lon: number): readonly [string, number, number] => [
  "forecast",
  Number(lat.toFixed(4)),
  Number(lon.toFixed(4)),
];

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body: unknown = await res.json();
  if (!res.ok) {
    const message = typeof body === "object" && body && "error" in body ? String(body.error) : res.statusText;
    throw new Error(message);
  }
  return body as T;
}

export const fetchForecast = (lat: number, lon: number): Promise<ForecastBundle> =>
  getJson(`/api/forecast?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`);

export const fetchGeocode = (zip: string): Promise<GeocodeResult> => getJson(`/api/geocode?zip=${zip}`);
