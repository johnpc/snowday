import { describe, expect, it } from "vitest";
import { computeWindow, windowHours } from "./window";
import { makeHourly } from "./fixtures";

const TZ = "America/Detroit";
// Index 0 = Dec 13 06:00 EST. Window for school day Dec 14 = Dec 13 18:00 (i=12) → Dec 14 09:00 (i=27). Midnight = i=18, bus start = i=23.

describe("computeWindow", () => {
  it("sums snow inside the window only and splits the morning share", () => {
    const hourly = makeHourly(40, (i) => ({ snowMm: i >= 10 && i < 22 ? 5 : 0 })); // 5 mm/h from 16:00 to 03:59
    const w = computeWindow(hourly, "2026-12-14", TZ);
    expect(w.start).toBe("2026-12-13T23:00:00.000Z");
    expect(w.end).toBe("2026-12-14T14:00:00.000Z");
    expect(w.hoursExpected).toBe(15);
    expect(w.hoursCovered).toBe(15);
    expect(w.snowMm).toBe(50); // i=12..21 → 10 h × 5
    expect(w.morningSnowMm).toBe(20); // i=18..21 → 4 h × 5
  });

  it("takes wind chill minimum only during bus hours and prior-day high from the day before", () => {
    const hourly = makeHourly(40, (i) => ({ windChillC: i === 20 ? -40 : i === 24 ? -25 : -5, tempC: i === 3 ? 8 : -3 }));
    const w = computeWindow(hourly, "2026-12-14", TZ);
    expect(w.minWindChillC).toBe(-25);
    expect(w.priorDayMaxTempC).toBe(8);
  });

  it("reports nulls when there is no data", () => {
    const w = computeWindow([], "2026-12-14", TZ);
    expect(w).toMatchObject({
      snowMm: 0,
      iceMm: 0,
      minWindChillC: null,
      priorDayMaxTempC: null,
      maxGustKmh: null,
      maxPopPct: null,
      hoursCovered: 0,
    });
    expect(windowHours([], w)).toEqual([]);
  });

  it("falls back to temperature when wind chill is missing and tracks temp while snowing", () => {
    const hourly = makeHourly(40, (i) => ({
      windChillC: null,
      tempC: i === 25 ? -12 : 1,
      snowMm: i === 20 ? 2 : 0,
      windGustKmh: null,
      windSpeedKmh: 55,
    }));
    const w = computeWindow(hourly, "2026-12-14", TZ);
    expect(w.minWindChillC).toBe(-12);
    expect(w.maxTempDuringSnowC).toBe(1);
    expect(w.maxGustKmh).toBe(55);
    expect(windowHours(hourly, w)).toHaveLength(15);
  });
});
