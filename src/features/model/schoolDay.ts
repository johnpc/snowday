import { addDays, weekdayOf, zonedParts } from "@/lib/time";

/** Common US K-12 closures. Approximate; a district's own calendar wins. */
export const BREAKS: { from: string; to: string; label: string }[] = [
  { from: "2026-11-25", to: "2026-11-27", label: "Thanksgiving break" },
  { from: "2026-12-21", to: "2027-01-01", label: "Winter break" },
  { from: "2027-01-18", to: "2027-01-18", label: "MLK Day" },
  { from: "2027-02-15", to: "2027-02-16", label: "Mid-winter break" },
  { from: "2027-03-29", to: "2027-04-02", label: "Spring break" },
];

/** Decisions are made before buses roll; after this hour the day is settled and we look at the next one. */
export const DECISION_HOUR = 6;

export function breakFor(isoDate: string): string | null {
  const b = BREAKS.find((x) => isoDate >= x.from && isoDate <= x.to);
  return b ? b.label : null;
}

export function isSchoolDay(isoDate: string): boolean {
  const wd = weekdayOf(isoDate);
  return wd !== 0 && wd !== 6 && breakFor(isoDate) === null;
}

/** The next `count` school days that can still be called off, in the district's time zone. */
export function upcomingSchoolDays(now: Date, timeZone: string, count = 3): string[] {
  const local = zonedParts(now, timeZone);
  let cursor = local.hour < DECISION_HOUR ? local.isoDate : addDays(local.isoDate, 1);
  const out: string[] = [];
  for (let guard = 0; guard < 60 && out.length < count; guard++) {
    if (isSchoolDay(cursor)) out.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return out;
}
