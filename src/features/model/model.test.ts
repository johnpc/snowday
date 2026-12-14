import { describe, expect, it } from "vitest";
import { computeReceipt, confidenceFor, sigmoid } from "./model";
import { advisory, makeBundle, makeHourly } from "./fixtures";
import { PROBABILITY_CAP } from "./types";

const a = { thresholdIn: 4, baseRate: 0.035, snowDaysUsed: 0 };
const now = new Date("2026-12-13T20:00:00Z");

describe("model", () => {
  it("clear night stays near the base rate", () => {
    const r = computeReceipt(makeBundle(makeHourly(48, () => ({}))), "2026-12-14", a, now);
    expect(r.probability).toBeLessThan(0.08);
    expect(r.factors).toHaveLength(10);
    expect(r.logit).toBeCloseTo(r.baseLogit + r.factors.reduce((s, f) => s + f.points, 0), 9);
    expect(sigmoid(r.logit)).toBeCloseTo(r.probabilityRaw, 9);
  });

  it("a foot of snow with an advisory pins and caps the display", () => {
    const hourly = makeHourly(48, (i) => ({ snowMm: i >= 14 && i < 26 ? 25.4 : 0 }));
    const r = computeReceipt(makeBundle(hourly, [advisory]), "2026-12-14", a, now);
    expect(r.probabilityRaw).toBeGreaterThan(0.99);
    expect(r.probability).toBe(PROBABILITY_CAP);
    expect(r.capped).toBe(true);
  });

  it("threshold snow alone, midweek, is roughly a coin flip", () => {
    const hourly = makeHourly(72, (i) => ({ snowMm: i >= 36 && i < 44 ? (4 * 25.4) / 8 : 0, tempC: -5 }));
    const r = computeReceipt(makeBundle(hourly), "2026-12-15", a, now);
    const snow = r.factors.find((f) => f.id === "snow");
    expect(snow?.points).toBeCloseTo(-r.baseLogit, 6);
    expect(r.probability).toBeGreaterThan(0.45);
    expect(r.probability).toBeLessThan(0.75);
  });

  it("confidence follows coverage and lead time", () => {
    const w = { start: "2026-12-13T23:00:00Z", end: "2026-12-14T14:00:00Z", hoursCovered: 15, hoursExpected: 15 };
    const full = {
      ...w,
      snowMm: 0,
      morningSnowMm: 0,
      iceMm: 0,
      minWindChillC: null,
      maxTempDuringSnowC: null,
      priorDayMaxTempC: null,
      maxGustKmh: null,
      maxPopPct: null,
    };
    expect(confidenceFor(full, now).level).toBe("high");
    expect(confidenceFor(full, new Date("2026-12-12T20:00:00Z")).level).toBe("medium");
    expect(confidenceFor(full, new Date("2026-12-10T20:00:00Z")).level).toBe("low");
    expect(confidenceFor({ ...full, hoursCovered: 3 }, now).level).toBe("low");
  });
});
