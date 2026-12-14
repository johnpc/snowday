import { describe, expect, it } from "vitest";
import { ALERT_POINTS, alertOverlapsWindow, strongestAlert } from "./alertWeights";
import {
  alertFactor,
  budgetFactor,
  calendarFactor,
  iceFactor,
  logit,
  snowFactor,
  timingFactor,
  warmGroundFactor,
  wetSnowFactor,
  windChillFactor,
  windFactor,
} from "./factors";
import { advisory } from "./fixtures";
import type { Assumptions, WindowMetrics } from "./types";

const base: WindowMetrics = {
  start: "2026-12-13T23:00:00.000Z",
  end: "2026-12-14T14:00:00.000Z",
  hoursCovered: 15,
  hoursExpected: 15,
  snowMm: 0,
  morningSnowMm: 0,
  iceMm: 0,
  minWindChillC: -5,
  maxTempDuringSnowC: null,
  priorDayMaxTempC: 0,
  maxGustKmh: 20,
  maxPopPct: 50,
};
const a: Assumptions = { thresholdIn: 4, baseRate: 0.035, snowDaysUsed: 0 };

describe("factors", () => {
  it("snow at the threshold exactly cancels the base logit (coin flip)", () => {
    const b = logit(a.baseRate);
    const f = snowFactor({ ...base, snowMm: 4 * 25.4 }, a, b);
    expect(f.points + b).toBeCloseTo(0, 6);
    expect(snowFactor(base, a, b).points).toBe(0);
    expect(snowFactor({ ...base, snowMm: 100 * 25.4 }, a, b).points).toBeCloseTo(-b * 2.5, 6); // capped
  });

  it("ice is steep and capped", () => {
    expect(iceFactor({ ...base, iceMm: 0.1 * 25.4 }).points).toBeCloseTo(2, 6);
    expect(iceFactor({ ...base, iceMm: 25.4 }).points).toBe(6);
  });

  it("wind chill ramps from -10°F to -25°F", () => {
    expect(windChillFactor({ ...base, minWindChillC: -20 }).points).toBe(0); // -4°F
    expect(windChillFactor({ ...base, minWindChillC: -28.9 }).points).toBeCloseTo(3, 1); // -20°F
    expect(windChillFactor({ ...base, minWindChillC: -40 }).points).toBe(4.5);
    expect(windChillFactor({ ...base, minWindChillC: null }).points).toBe(0);
  });

  it("alerts: strongest overlapping one counts", () => {
    expect(alertOverlapsWindow(advisory, base.start, base.end)).toBe(true);
    expect(alertOverlapsWindow({ ...advisory, onset: "2026-12-20T00:00:00Z", ends: null, expires: null }, base.start, base.end)).toBe(
      false,
    );
    const warning = { ...advisory, id: "w", event: "Winter Storm Warning" };
    expect(strongestAlert([advisory, warning], base.start, base.end)?.points).toBe(ALERT_POINTS["Winter Storm Warning"]);
    expect(strongestAlert([{ ...advisory, event: "Flood Watch" }], base.start, base.end)).toBeNull();
    expect(alertFactor([advisory], base).points).toBe(1);
    expect(alertFactor([], base).points).toBe(0);
  });

  it("timing rewards morning snow once there is enough of it", () => {
    expect(timingFactor({ ...base, snowMm: 4 * 25.4, morningSnowMm: 2 * 25.4 }).points).toBeCloseTo(0.5, 6);
    expect(timingFactor({ ...base, snowMm: 25.4, morningSnowMm: 25.4 }).points).toBeCloseTo(0.5, 6);
    expect(timingFactor(base).points).toBe(0);
  });

  it("warm ground and wet snow subtract, only when snow is forecast", () => {
    expect(warmGroundFactor({ ...base, snowMm: 10, priorDayMaxTempC: 7.8 }).points).toBeCloseTo(-1.0, 1); // 46°F
    expect(warmGroundFactor({ ...base, snowMm: 0, priorDayMaxTempC: 10 }).points).toBe(0);
    expect(warmGroundFactor({ ...base, snowMm: 10, priorDayMaxTempC: null }).points).toBe(0);
    expect(wetSnowFactor({ ...base, maxTempDuringSnowC: 2 }).points).toBe(-0.5);
    expect(wetSnowFactor({ ...base, maxTempDuringSnowC: -1 }).points).toBe(0);
    expect(wetSnowFactor(base).observed).toBe("no snow hours");
  });

  it("wind needs gusts and snow", () => {
    expect(windFactor({ ...base, snowMm: 60, maxGustKmh: 60 }).points).toBe(0.7);
    expect(windFactor({ ...base, snowMm: 10, maxGustKmh: 60 }).points).toBe(0);
    expect(windFactor({ ...base, snowMm: 60, maxGustKmh: null }).points).toBe(0);
  });

  it("calendar and budget", () => {
    expect(calendarFactor("2026-12-18").points).toBe(0.3); // Friday
    expect(calendarFactor("2026-12-14").points).toBe(0.2); // Monday
    expect(calendarFactor("2026-12-16").points).toBe(0);
    expect(budgetFactor({ ...a, snowDaysUsed: 6 }).points).toBe(-1);
    expect(budgetFactor({ ...a, snowDaysUsed: 4 }).points).toBe(-0.4);
    expect(budgetFactor(a).points).toBe(0);
  });
});
