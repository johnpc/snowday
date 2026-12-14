import { describe, expect, it } from "vitest";
import { breakFor, isSchoolDay, upcomingSchoolDays } from "./schoolDay";

const TZ = "America/Detroit";

describe("schoolDay", () => {
  it("skips weekends and breaks", () => {
    expect(isSchoolDay("2026-12-12")).toBe(false); // Saturday
    expect(isSchoolDay("2026-12-14")).toBe(true); // Monday
    expect(isSchoolDay("2026-12-25")).toBe(false);
    expect(breakFor("2026-12-25")).toBe("Winter break");
    expect(breakFor("2026-12-14")).toBeNull();
  });

  it("Sunday evening → Monday, Tuesday, Wednesday", () => {
    const sundayEvening = new Date("2026-12-14T00:30:00Z"); // Sun Dec 13, 7:30 PM Detroit
    expect(upcomingSchoolDays(sundayEvening, TZ)).toEqual(["2026-12-14", "2026-12-15", "2026-12-16"]);
  });

  it("before 6 AM the same day is still in play; after, it is not", () => {
    expect(upcomingSchoolDays(new Date("2026-12-14T10:00:00Z"), TZ)[0]).toBe("2026-12-14"); // 5 AM
    expect(upcomingSchoolDays(new Date("2026-12-14T11:30:00Z"), TZ)[0]).toBe("2026-12-15"); // 6:30 AM
  });

  it("jumps over winter break", () => {
    expect(upcomingSchoolDays(new Date("2026-12-19T00:00:00Z"), TZ, 2)).toEqual(["2027-01-04", "2027-01-05"]);
  });
});
