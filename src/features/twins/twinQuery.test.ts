import { describe, expect, it } from "vitest";
import { computeReceipt } from "@/features/model/model";
import { advisory, makeBundle, makeHourly } from "@/features/model/fixtures";
import {
  hasCompleteSeason,
  summarize,
  twinQueryFromParams,
  twinQueryFromReceipt,
  twinQueryToParams,
  DEFAULT_PRIOR_HIGH_F,
  DEFAULT_WIND_CHILL_F,
} from "./twinQuery";

const a = { thresholdIn: 4, baseRate: 0.035, snowDaysUsed: 0 };
const now = new Date("2026-12-13T20:00:00Z");

describe("twinQuery", () => {
  it("maps a receipt to the history table's units", () => {
    const hourly = makeHourly(48, (i) => ({ snowMm: i >= 14 && i < 26 ? 25.4 / 4 : 0, windChillC: -15, tempC: i < 12 ? 5 : -3 }));
    const r = computeReceipt(makeBundle(hourly, [advisory]), "2026-12-14", a, now);
    const q = twinQueryFromReceipt(r, "tecumseh-mi");
    expect(q).toEqual({ district: "tecumseh-mi", snowIn: 3, alertPoints: 1, minWindChillF: 5, priorHighF: 41, weekday: 1 });
  });

  it("falls back when the grid has no temperatures", () => {
    const r = computeReceipt(makeBundle([]), "2026-12-14", a, now);
    const q = twinQueryFromReceipt(r, "x");
    expect(q.minWindChillF).toBe(DEFAULT_WIND_CHILL_F);
    expect(q.priorHighF).toBe(DEFAULT_PRIOR_HIGH_F);
  });

  it("round-trips through URL params and rejects bad input", () => {
    const q = { district: "tecumseh-mi", snowIn: 1.5, alertPoints: 1, minWindChillF: 20, priorHighF: 38, weekday: 2 };
    expect(twinQueryFromParams(twinQueryToParams(q))).toEqual(q);
    expect(twinQueryFromParams(new URLSearchParams("d=tecumseh-mi"))).toBeNull();
    expect(twinQueryFromParams(new URLSearchParams("d=../x&snow=1&alert=0&chill=1&high=1&wd=1"))).toBeNull();
    expect(twinQueryFromParams(new URLSearchParams("d=a&snow=1&alert=0&chill=1&high=1&wd=9"))).toBeNull();
  });

  it("summarizes known decisions, with a rate only when a season is complete and enough twins are known", () => {
    const twins = [
      { decision: "closed" },
      { decision: "open" },
      { decision: "unknown" },
      { decision: "delayed" },
      { decision: "open" },
      { decision: "closed" },
    ];
    expect(summarize(twins, true)).toEqual({ known: 5, closed: 2, delayed: 1, remote: 0, rate: 2 / 5 });
    expect(summarize(twins, false).rate).toBeNull();
    expect(summarize(twins.slice(0, 4), true).rate).toBeNull();
    expect(hasCompleteSeason([{ school_days: 80, unknown: 80 }])).toBe(false);
    expect(hasCompleteSeason([{ school_days: 80, unknown: 0 }])).toBe(true);
  });
});
