import type { ForecastBundle } from "@/features/forecast/types";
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
import { PROBABILITY_CAP, PROBABILITY_FLOOR, type Assumptions, type Receipt, type WindowMetrics } from "./types";
import { computeWindow } from "./window";

export const sigmoid = (x: number): number => 1 / (1 + Math.exp(-x));

export function confidenceFor(w: WindowMetrics, now: Date): { level: Receipt["confidence"]; why: string } {
  const coverage = w.hoursExpected ? w.hoursCovered / w.hoursExpected : 0;
  const leadHours = (Date.parse(w.start) - now.getTime()) / 3_600_000;
  if (coverage < 0.8) return { level: "low", why: `NWS grid covers only ${Math.round(coverage * 100)}% of the window hours` };
  if (leadHours > 48) return { level: "low", why: `window starts in ${Math.round(leadHours)} h; snow totals swing a lot past 2 days out` };
  if (leadHours > 18) return { level: "medium", why: `window starts in ${Math.round(leadHours)} h; totals usually firm up inside a day` };
  return { level: "high", why: "window is less than 18 h away, forecast totals are mostly locked in" };
}

/** The whole model: base rate + additive log-odds factors → logistic probability. */
export function computeReceipt(bundle: ForecastBundle, schoolDay: string, a: Assumptions, now: Date): Receipt {
  const window = computeWindow(bundle.hourly, schoolDay, bundle.location.timeZone);
  const baseLogit = logit(a.baseRate);
  const factors = [
    snowFactor(window, a, baseLogit),
    iceFactor(window),
    windChillFactor(window),
    alertFactor(bundle.alerts, window),
    timingFactor(window),
    warmGroundFactor(window),
    wetSnowFactor(window),
    windFactor(window),
    calendarFactor(schoolDay),
    budgetFactor(a),
  ];
  const total = baseLogit + factors.reduce((acc, f) => acc + f.points, 0);
  const probabilityRaw = sigmoid(total);
  const probability = Math.min(PROBABILITY_CAP, Math.max(PROBABILITY_FLOOR, probabilityRaw));
  const confidence = confidenceFor(window, now);
  return {
    schoolDay,
    window,
    baseLogit,
    factors,
    logit: total,
    probabilityRaw,
    probability,
    capped: probability !== probabilityRaw,
    confidence: confidence.level,
    confidenceWhy: confidence.why,
  };
}
