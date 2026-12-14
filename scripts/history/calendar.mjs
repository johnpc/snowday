/** Minimal school calendar + time zone helpers for the loader (mirrors src/features/model/schoolDay.ts rules, generalized per year). */

export function utcToLocalParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
  });
  const m = {};
  for (const p of fmt.formatToParts(date)) m[p.type] = p.value;
  return {
    year: +m.year,
    month: +m.month,
    day: +m.day,
    hour: +m.hour % 24,
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(m.weekday),
  };
}

export function localToUtcMs(isoDate, hour, timeZone) {
  const [y, mo, d] = isoDate.split("-").map(Number);
  let guess = Date.UTC(y, mo - 1, d, hour);
  for (let i = 0; i < 2; i++) {
    const p = utcToLocalParts(new Date(guess), timeZone);
    guess += Date.UTC(y, mo - 1, d, hour) - Date.UTC(p.year, p.month - 1, p.day, p.hour);
  }
  return guess;
}

/** nth weekday (0=Sun) of a month, e.g. nthWeekday(2026, 11, 4, 4) = 4th Thursday of November. */
function nthWeekday(year, month, weekday, n) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function shift(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Common US K-12 closures for the winter that starts in `year`. Approximate; verify against the district calendar. */
export function breaks(year) {
  const thanksgiving = nthWeekday(year, 11, 4, 4);
  const mlk = nthWeekday(year + 1, 1, 1, 3);
  const presidents = nthWeekday(year + 1, 2, 1, 3);
  return [
    [shift(thanksgiving, -1), shift(thanksgiving, 1)],
    [`${year}-12-22`, `${year + 1}-01-02`],
    [mlk, mlk],
    [presidents, shift(presidents, 1)],
    [`${year + 1}-03-29`, `${year + 1}-04-02`],
  ];
}

export function isSchoolDay(iso) {
  const wd = new Date(`${iso}T00:00:00Z`).getUTCDay();
  if (wd === 0 || wd === 6) return false;
  const year = Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 7 ? 1 : 0);
  return !breaks(year).some(([a, b]) => iso >= a && iso <= b);
}
