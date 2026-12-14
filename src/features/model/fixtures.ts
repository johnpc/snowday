import type { ForecastBundle, HourlyPoint, WeatherAlert } from "@/features/forecast/types";

const TZ = "America/Detroit";

/** Build an hourly series from Detroit-local 2026-12-13 06:00 for `hours` hours. */
export function makeHourly(hours: number, fn: (i: number, iso: string) => Partial<HourlyPoint>): HourlyPoint[] {
  const start = Date.parse("2026-12-13T11:00:00Z"); // 6 AM EST Dec 13
  return Array.from({ length: hours }, (_, i) => {
    const time = new Date(start + i * 3_600_000).toISOString();
    return { time, tempC: -3, windChillC: -6, snowMm: 0, iceMm: 0, popPct: 10, windSpeedKmh: 10, windGustKmh: 20, ...fn(i, time) };
  });
}

export function makeBundle(hourly: HourlyPoint[], alerts: WeatherAlert[] = []): ForecastBundle {
  return {
    location: {
      lat: 42,
      lon: -84,
      city: "Tecumseh",
      state: "MI",
      timeZone: TZ,
      gridId: "DTX",
      gridX: 37,
      gridY: 16,
      forecastZone: "MIZ082",
      county: "MIC091",
    },
    sources: { points: "p", grid: "g", alerts: "a" },
    updateTime: "2026-12-13T12:00:00Z",
    fetchedAt: "2026-12-13T12:00:00Z",
    hourly,
    alerts,
  };
}

export const advisory: WeatherAlert = {
  id: "wwa",
  event: "Winter Weather Advisory",
  severity: "Moderate",
  headline: "Winter Weather Advisory",
  onset: "2026-12-13T20:00:00Z",
  ends: "2026-12-14T15:00:00Z",
  expires: "2026-12-14T15:00:00Z",
  areaDesc: "Lenawee",
  sender: "NWS Detroit/Pontiac MI",
  description: "Snow expected.",
};
