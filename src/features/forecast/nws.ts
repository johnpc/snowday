import { normalizeAlerts, normalizeHourly, type GridProperties } from "./nwsParse";
import type { ForecastBundle } from "./types";

const NWS = "https://api.weather.gov";
const HEADERS = {
  "User-Agent": "(snowday.jpc.io, snowday-calculator)",
  Accept: "application/geo+json",
};
const REVALIDATE_SECONDS = 600;

interface PointsResponse {
  properties: {
    gridId: string;
    gridX: number;
    gridY: number;
    forecastGridData: string;
    forecastZone: string;
    county: string;
    timeZone: string;
    relativeLocation: { properties: { city: string; state: string } };
  };
}

async function nwsGet<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: HEADERS, next: { revalidate: REVALIDATE_SECONDS } });
  if (!res.ok) throw new Error(`NWS ${res.status} for ${url}`);
  return (await res.json()) as T;
}

/** Fetch and normalize everything the model needs for one coordinate. */
export async function fetchForecastBundle(lat: number, lon: number): Promise<ForecastBundle> {
  const pointsUrl = `${NWS}/points/${lat.toFixed(4)},${lon.toFixed(4)}`;
  const points = await nwsGet<PointsResponse>(pointsUrl);
  const p = points.properties;
  const alertsUrl = `${NWS}/alerts/active?point=${lat.toFixed(4)},${lon.toFixed(4)}`;
  const [grid, alerts] = await Promise.all([
    nwsGet<{ properties: GridProperties }>(p.forecastGridData),
    nwsGet<{ features: Parameters<typeof normalizeAlerts>[0] }>(alertsUrl),
  ]);
  return {
    location: {
      lat,
      lon,
      city: p.relativeLocation.properties.city,
      state: p.relativeLocation.properties.state,
      timeZone: p.timeZone,
      gridId: p.gridId,
      gridX: p.gridX,
      gridY: p.gridY,
      forecastZone: p.forecastZone.split("/").pop() ?? p.forecastZone,
      county: p.county.split("/").pop() ?? p.county,
    },
    sources: { points: pointsUrl, grid: p.forecastGridData, alerts: alertsUrl },
    updateTime: grid.properties.updateTime,
    fetchedAt: new Date().toISOString(),
    hourly: normalizeHourly(grid.properties),
    alerts: normalizeAlerts(alerts.features),
  };
}
