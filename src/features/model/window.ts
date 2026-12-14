import type { HourlyPoint } from "@/features/forecast/types";
import { addDays, zonedToUtc } from "@/lib/time";
import type { WindowMetrics } from "./types";

/** Decision window: 6 PM the evening before through 9 AM on the school day. */
export const WINDOW_START_HOUR = 18;
export const WINDOW_END_HOUR = 9;
/** Buses and walkers are out 5 AM to 9 AM; wind chill is judged there. */
export const BUS_START_HOUR = 5;

const HOUR_MS = 3_600_000;

function between(ms: number, start: Date, end: Date): boolean {
  return ms >= start.getTime() && ms < end.getTime();
}

function maxOf(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v !== null);
  return nums.length ? Math.max(...nums) : null;
}

function minOf(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v !== null);
  return nums.length ? Math.min(...nums) : null;
}

export function computeWindow(hourly: HourlyPoint[], schoolDay: string, timeZone: string): WindowMetrics {
  const prevDay = addDays(schoolDay, -1);
  const start = zonedToUtc(prevDay, WINDOW_START_HOUR, timeZone);
  const end = zonedToUtc(schoolDay, WINDOW_END_HOUR, timeZone);
  const midnight = zonedToUtc(schoolDay, 0, timeZone);
  const busStart = zonedToUtc(schoolDay, BUS_START_HOUR, timeZone);
  const priorStart = zonedToUtc(prevDay, 6, timeZone);

  const inWindow = hourly.filter((h) => between(Date.parse(h.time), start, end));
  const morning = inWindow.filter((h) => Date.parse(h.time) >= midnight.getTime());
  const bus = inWindow.filter((h) => Date.parse(h.time) >= busStart.getTime());
  const prior = hourly.filter((h) => between(Date.parse(h.time), priorStart, start));
  const snowing = inWindow.filter((h) => (h.snowMm ?? 0) > 0);

  const sum = (rows: HourlyPoint[], key: "snowMm" | "iceMm"): number =>
    rows.reduce((acc, h) => acc + (h[key] ?? 0), 0);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
    hoursCovered: inWindow.filter((h) => h.tempC !== null).length,
    hoursExpected: Math.round((end.getTime() - start.getTime()) / HOUR_MS),
    snowMm: sum(inWindow, "snowMm"),
    morningSnowMm: sum(morning, "snowMm"),
    iceMm: sum(inWindow, "iceMm"),
    minWindChillC: minOf(bus.map((h) => h.windChillC ?? h.tempC)),
    maxTempDuringSnowC: maxOf(snowing.map((h) => h.tempC)),
    priorDayMaxTempC: maxOf(prior.map((h) => h.tempC)),
    maxGustKmh: maxOf(inWindow.map((h) => h.windGustKmh ?? h.windSpeedKmh)),
    maxPopPct: maxOf(inWindow.map((h) => h.popPct)),
  };
}

/** Hours of the window, for the transparency table. */
export function windowHours(hourly: HourlyPoint[], window: WindowMetrics): HourlyPoint[] {
  const start = Date.parse(window.start);
  const end = Date.parse(window.end);
  return hourly.filter((h) => {
    const t = Date.parse(h.time);
    return t >= start && t < end;
  });
}
