import { describe, expect, it } from "vitest";
import { durationHours, expandSeries, normalizeAlerts, normalizeHourly } from "./nwsParse";

describe("nwsParse", () => {
  it("parses ISO durations", () => {
    expect(durationHours("PT1H")).toBe(1);
    expect(durationHours("PT6H")).toBe(6);
    expect(durationHours("P1D")).toBe(24);
    expect(durationHours("P1DT6H")).toBe(30);
    expect(durationHours("PT30M")).toBe(0.5);
    expect(durationHours("garbage")).toBe(1);
  });

  it("spreads accumulations and repeats instantaneous values", () => {
    const series = {
      values: [
        { validTime: "2026-12-14T00:00:00+00:00/PT6H", value: 12 },
        { validTime: "2026-12-14T06:00:00+00:00/PT1H", value: null },
      ],
    };
    const spread = expandSeries(series, "spread");
    expect(spread.size).toBe(6);
    expect(spread.get(Date.parse("2026-12-14T03:00:00Z"))).toBe(2);
    const repeat = expandSeries(series, "repeat");
    expect(repeat.get(Date.parse("2026-12-14T05:00:00Z"))).toBe(12);
    expect(expandSeries(undefined, "repeat").size).toBe(0);
  });

  it("normalizes to one row per hour with nulls for gaps", () => {
    const rows = normalizeHourly({
      updateTime: "x",
      temperature: { values: [{ validTime: "2026-12-14T00:00:00+00:00/PT2H", value: -2 }] },
      snowfallAmount: { values: [{ validTime: "2026-12-14T01:00:00+00:00/PT2H", value: 10 }] },
      apparentTemperature: { values: [{ validTime: "2026-12-14T00:00:00+00:00/PT1H", value: -8 }] },
    });
    expect(rows.map((r) => r.time)).toEqual(["2026-12-14T00:00:00.000Z", "2026-12-14T01:00:00.000Z", "2026-12-14T02:00:00.000Z"]);
    expect(rows[0]).toMatchObject({ tempC: -2, snowMm: null, windChillC: -8, iceMm: null });
    expect(rows[1]).toMatchObject({ tempC: -2, snowMm: 5 });
    expect(rows[2]).toMatchObject({ tempC: null, snowMm: 5, windChillC: null });
  });

  it("normalizes alerts", () => {
    const [a] = normalizeAlerts([
      {
        id: "id1",
        properties: {
          event: "Winter Weather Advisory",
          severity: "Moderate",
          headline: null,
          onset: "2026-12-14T15:00:00Z",
          ends: null,
          expires: "2026-12-15T00:00:00Z",
          areaDesc: "Lenawee",
          senderName: "NWS",
          description: "snow",
        },
      },
    ]);
    expect(a).toMatchObject({ id: "id1", headline: "Winter Weather Advisory", ends: null, sender: "NWS" });
  });
});
