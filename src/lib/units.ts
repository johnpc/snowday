export const mmToIn = (mm: number): number => mm / 25.4;
export const cToF = (c: number): number => (c * 9) / 5 + 32;
export const kmhToMph = (kmh: number): number => kmh / 1.609344;

export function round(n: number, places = 1): number {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}

export function fmtIn(mm: number | null): string {
  return mm === null ? "n/a" : `${round(mmToIn(mm), 1)} in`;
}

export function fmtF(c: number | null): string {
  return c === null ? "n/a" : `${Math.round(cToF(c))}°F`;
}

export function fmtMph(kmh: number | null): string {
  return kmh === null ? "n/a" : `${Math.round(kmhToMph(kmh))} mph`;
}

export function fmtPts(points: number): string {
  const r = round(points, 2);
  return r > 0 ? `+${r.toFixed(2)}` : r.toFixed(2);
}

export function fmtPct(p: number): string {
  return `${Math.round(p * 100)}%`;
}
