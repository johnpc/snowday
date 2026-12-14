import type { WeatherAlert } from "@/features/forecast/types";

/** Log-odds points for an NWS product that overlaps the decision window. Only the strongest one counts. */
export const ALERT_POINTS: Record<string, number> = {
  "Blizzard Warning": 4.0,
  "Ice Storm Warning": 4.0,
  "Winter Storm Warning": 2.5,
  "Extreme Cold Warning": 2.5,
  "Wind Chill Warning": 2.5,
  "Lake Effect Snow Warning": 2.5,
  "Winter Weather Advisory": 1.0,
  "Winter Storm Watch": 0.8,
  "Cold Weather Advisory": 0.5,
  "Wind Chill Advisory": 0.5,
  "Freezing Rain Advisory": 1.2,
  "Extreme Cold Watch": 0.5,
};

export function alertOverlapsWindow(alert: WeatherAlert, windowStart: string, windowEnd: string): boolean {
  const start = alert.onset ? Date.parse(alert.onset) : -Infinity;
  const end = Date.parse(alert.ends ?? alert.expires ?? "") || Infinity;
  return start < Date.parse(windowEnd) && end > Date.parse(windowStart);
}

export function strongestAlert(
  alerts: WeatherAlert[],
  windowStart: string,
  windowEnd: string,
): { alert: WeatherAlert; points: number } | null {
  let best: { alert: WeatherAlert; points: number } | null = null;
  for (const alert of alerts) {
    const points = ALERT_POINTS[alert.event];
    if (points === undefined || !alertOverlapsWindow(alert, windowStart, windowEnd)) continue;
    if (!best || points > best.points) best = { alert, points };
  }
  return best;
}
