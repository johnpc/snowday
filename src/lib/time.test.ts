import { describe, expect, it } from "vitest";
import { addDays, formatIsoDate, weekdayOf, zonedParts, zonedToUtc } from "./time";

const TZ = "America/Detroit";

describe("time", () => {
  it("zonedParts converts UTC to Detroit wall clock", () => {
    const p = zonedParts(new Date("2026-12-14T03:30:00Z"), TZ);
    expect(p).toMatchObject({ year: 2026, month: 12, day: 13, hour: 22, minute: 30, weekday: 0, isoDate: "2026-12-13" });
  });

  it("zonedToUtc is the inverse of zonedParts (EST)", () => {
    const d = zonedToUtc("2026-12-14", 6, TZ);
    expect(d.toISOString()).toBe("2026-12-14T11:00:00.000Z");
  });

  it("zonedToUtc handles daylight time", () => {
    expect(zonedToUtc("2027-04-05", 6, TZ).toISOString()).toBe("2027-04-05T10:00:00.000Z");
  });

  it("midnight is not reported as hour 24", () => {
    expect(zonedParts(new Date("2026-12-14T05:00:00Z"), TZ).hour).toBe(0);
  });

  it("addDays and weekdayOf work across month ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(weekdayOf("2026-12-14")).toBe(1);
    expect(formatIsoDate("2026-12-14")).toBe("Monday, December 14");
  });
});
