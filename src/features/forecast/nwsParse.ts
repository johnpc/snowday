import type { HourlyPoint, WeatherAlert } from "./types";

/** NWS gridpoint series entry: "2026-12-13T15:00:00+00:00/PT6H". */
export interface GridValue {
  validTime: string;
  value: number | null;
}

export interface GridSeries {
  uom?: string;
  values: GridValue[];
}

export interface GridProperties {
  updateTime: string;
  temperature?: GridSeries;
  windChill?: GridSeries;
  apparentTemperature?: GridSeries;
  probabilityOfPrecipitation?: GridSeries;
  snowfallAmount?: GridSeries;
  iceAccumulation?: GridSeries;
  windSpeed?: GridSeries;
  windGust?: GridSeries;
}

const HOUR_MS = 3_600_000;

/** Parse an ISO 8601 duration like P1DT6H / PT30M into hours. */
export function durationHours(d: string): number {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(d);
  if (!m) return 1;
  return Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0) + Number(m[3] ?? 0) / 60;
}

/** Expand a gridpoint series into a per-hour map. Accumulations are spread evenly across the period. */
export function expandSeries(series: GridSeries | undefined, mode: "repeat" | "spread"): Map<number, number> {
  const out = new Map<number, number>();
  if (!series) return out;
  for (const { validTime, value } of series.values) {
    if (value === null) continue;
    const [start, dur] = validTime.split("/");
    const hours = Math.max(1, Math.round(durationHours(dur ?? "PT1H")));
    const startMs = Math.floor(new Date(start).getTime() / HOUR_MS) * HOUR_MS;
    const perHour = mode === "spread" ? value / hours : value;
    for (let i = 0; i < hours; i++) out.set(startMs + i * HOUR_MS, perHour);
  }
  return out;
}

export function normalizeHourly(props: GridProperties): HourlyPoint[] {
  const temp = expandSeries(props.temperature, "repeat");
  const chill = expandSeries(props.windChill ?? props.apparentTemperature, "repeat");
  const snow = expandSeries(props.snowfallAmount, "spread");
  const ice = expandSeries(props.iceAccumulation, "spread");
  const pop = expandSeries(props.probabilityOfPrecipitation, "repeat");
  const wind = expandSeries(props.windSpeed, "repeat");
  const gust = expandSeries(props.windGust, "repeat");
  const keys = new Set<number>();
  for (const m of [temp, chill, snow, ice, pop, wind, gust]) for (const k of m.keys()) keys.add(k);
  return [...keys]
    .sort((a, b) => a - b)
    .map((ms) => ({
      time: new Date(ms).toISOString(),
      tempC: temp.get(ms) ?? null,
      windChillC: chill.get(ms) ?? null,
      snowMm: snow.get(ms) ?? null,
      iceMm: ice.get(ms) ?? null,
      popPct: pop.get(ms) ?? null,
      windSpeedKmh: wind.get(ms) ?? null,
      windGustKmh: gust.get(ms) ?? null,
    }));
}

interface AlertFeature {
  id: string;
  properties: {
    event: string;
    severity: string;
    headline: string | null;
    onset: string | null;
    ends: string | null;
    expires: string | null;
    areaDesc: string;
    senderName: string;
    description: string;
  };
}

export function normalizeAlerts(features: AlertFeature[]): WeatherAlert[] {
  return features.map((f) => ({
    id: f.id,
    event: f.properties.event,
    severity: f.properties.severity,
    headline: f.properties.headline ?? f.properties.event,
    onset: f.properties.onset,
    ends: f.properties.ends,
    expires: f.properties.expires,
    areaDesc: f.properties.areaDesc,
    sender: f.properties.senderName,
    description: f.properties.description,
  }));
}
