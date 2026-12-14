import type { Receipt } from "@/features/model/types";
import { weekdayOf } from "@/lib/time";
import { cToF, mmToIn, round } from "@/lib/units";
import type { TwinQuery } from "./types";

/** Fallbacks when the forecast grid has no value: a mild morning, a seasonable prior day. */
export const DEFAULT_WIND_CHILL_F = 25;
export const DEFAULT_PRIOR_HIGH_F = 32;

export function twinQueryFromReceipt(receipt: Receipt, district: string): TwinQuery {
  const w = receipt.window;
  const alert = receipt.factors.find((f) => f.id === "alert");
  return {
    district,
    snowIn: round(mmToIn(w.snowMm), 2),
    alertPoints: alert?.points ?? 0,
    minWindChillF: w.minWindChillC === null ? DEFAULT_WIND_CHILL_F : Math.round(cToF(w.minWindChillC)),
    priorHighF: w.priorDayMaxTempC === null ? DEFAULT_PRIOR_HIGH_F : Math.round(cToF(w.priorDayMaxTempC)),
    weekday: weekdayOf(receipt.schoolDay),
  };
}

export function twinQueryToParams(q: TwinQuery): URLSearchParams {
  return new URLSearchParams({
    d: q.district,
    snow: String(q.snowIn),
    alert: String(q.alertPoints),
    chill: String(q.minWindChillF),
    high: String(q.priorHighF),
    wd: String(q.weekday),
  });
}

export function twinQueryFromParams(p: URLSearchParams): TwinQuery | null {
  const num = (k: string): number | null => {
    const v = Number(p.get(k));
    return p.has(k) && Number.isFinite(v) ? v : null;
  };
  const district = p.get("d");
  const snowIn = num("snow");
  const alertPoints = num("alert");
  const minWindChillF = num("chill");
  const priorHighF = num("high");
  const weekday = num("wd");
  if (!district || snowIn === null || alertPoints === null || minWindChillF === null || priorHighF === null || weekday === null) {
    return null;
  }
  if (!/^[a-z0-9-]{1,40}$/.test(district) || weekday < 0 || weekday > 6) return null;
  return { district, snowIn, alertPoints, minWindChillF, priorHighF, weekday };
}

/** Empirical closure rate among twins with a known decision. */
export function summarize(twins: { decision: string }[]): { known: number; closed: number; delayed: number; rate: number | null } {
  const known = twins.filter((t) => t.decision !== "unknown");
  const closed = known.filter((t) => t.decision === "closed").length;
  const delayed = known.filter((t) => t.decision === "delayed").length;
  return { known: known.length, closed, delayed, rate: known.length ? closed / known.length : null };
}
