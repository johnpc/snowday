import { describe, expect, it } from "vitest";
import { cToF, fmtF, fmtIn, fmtMph, fmtPct, fmtPts, kmhToMph, mmToIn, round } from "./units";

describe("units", () => {
  it("converts", () => {
    expect(round(mmToIn(25.4), 2)).toBe(1);
    expect(cToF(0)).toBe(32);
    expect(round(kmhToMph(1.609344), 3)).toBe(1);
  });
  it("formats", () => {
    expect(fmtIn(50.8)).toBe("2 in");
    expect(fmtIn(null)).toBe("n/a");
    expect(fmtF(-20)).toBe("-4°F");
    expect(fmtF(null)).toBe("n/a");
    expect(fmtMph(48.28)).toBe("30 mph");
    expect(fmtMph(null)).toBe("n/a");
    expect(fmtPts(1.234)).toBe("+1.23");
    expect(fmtPts(-0.5)).toBe("-0.50");
    expect(fmtPts(0)).toBe("0.00");
    expect(fmtPct(0.456)).toBe("46%");
  });
});
