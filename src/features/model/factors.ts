import type { WeatherAlert } from "@/features/forecast/types";
import { cToF, fmtF, fmtIn, fmtMph, mmToIn, round } from "@/lib/units";
import { strongestAlert } from "./alertWeights";
import type { Assumptions, Factor, WindowMetrics } from "./types";
import { weekdayOf } from "@/lib/time";

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

/** Log-odds of a coin flip minus the base: the lift a threshold-sized snowfall must supply. */
export function logit(p: number): number {
  return Math.log(p / (1 - p));
}

export function snowFactor(w: WindowMetrics, a: Assumptions, baseLogit: number): Factor {
  const inches = mmToIn(w.snowMm);
  const slope = -baseLogit / a.thresholdIn;
  const used = clamp(inches, 0, a.thresholdIn * 2.5);
  const points = slope * used;
  return {
    id: "snow",
    label: "Snow in the decision window",
    observed: `${fmtIn(w.snowMm)} forecast between 6 PM and 9 AM`,
    points,
    formula: `${round(slope, 2)} pts/in × ${round(used, 1)} in (slope = ${round(-baseLogit, 2)} ÷ ${a.thresholdIn} in threshold; capped at ${a.thresholdIn * 2.5} in)`,
    why: `At ${a.thresholdIn} in this district is a coin flip on snow alone; each inch adds the same log-odds lift.`,
  };
}

export function iceFactor(w: WindowMetrics): Factor {
  const inches = mmToIn(w.iceMm);
  const points = clamp(20 * inches, 0, 6);
  return {
    id: "ice",
    label: "Ice accumulation",
    observed: `${fmtIn(w.iceMm)} of ice`,
    points,
    formula: `20 pts/in × ${round(inches, 2)} in, capped at 6`,
    why: "A tenth of an inch of ice closes schools that shrug off a foot of snow. Buses cannot stop on glaze.",
  };
}

export function windChillFactor(w: WindowMetrics): Factor {
  const chillF = w.minWindChillC === null ? null : cToF(w.minWindChillC);
  const points = chillF === null ? 0 : clamp(((-10 - chillF) / 15) * 4.5, 0, 4.5);
  return {
    id: "windchill",
    label: "Wind chill during bus runs",
    observed: `coldest wind chill 5 AM to 9 AM: ${fmtF(w.minWindChillC)}`,
    points,
    formula: chillF === null ? "no data → 0" : `4.5 × (−10 − ${Math.round(chillF)}) ÷ 15, clamped to 0…4.5`,
    why: "Michigan districts start cancelling near −20°F wind chill. Nothing happens above −10°F; −25°F is near-certain.",
  };
}

export function alertFactor(alerts: WeatherAlert[], w: WindowMetrics): Factor {
  const best = strongestAlert(alerts, w.start, w.end);
  return {
    id: "alert",
    label: "NWS alert covering the window",
    observed: best ? `${best.alert.event} (${best.alert.sender})` : "no winter alert active for this zone",
    points: best?.points ?? 0,
    formula: best ? `fixed weight for "${best.alert.event}"` : "none → 0",
    why: "An alert is forecaster confidence plus media pressure on the superintendent. Only the strongest counts, since amounts are already scored above.",
  };
}

export function timingFactor(w: WindowMetrics): Factor {
  const total = mmToIn(w.snowMm);
  const morningShare = w.snowMm > 0 ? w.morningSnowMm / w.snowMm : 0;
  const depthScale = clamp(total / 2, 0, 1);
  const points = 1.0 * morningShare * depthScale;
  return {
    id: "timing",
    label: "Timing: how much falls after midnight",
    observed: `${Math.round(morningShare * 100)}% of window snow falls between midnight and 9 AM`,
    points,
    formula: `1.0 × ${round(morningShare, 2)} share × ${round(depthScale, 2)} depth scale (min(1, inches ÷ 2))`,
    why: "Snow that ends by 10 PM gets plowed. Snow still falling at 5 AM is what buses drive into.",
  };
}

export function warmGroundFactor(w: WindowMetrics): Factor {
  const priorF = w.priorDayMaxTempC === null ? null : cToF(w.priorDayMaxTempC);
  const hasSnow = w.snowMm > 0;
  const points = priorF === null || !hasSnow ? 0 : -clamp((priorF - 36) / 10, 0, 1.5);
  return {
    id: "ground",
    label: "Warm ground the day before",
    observed: `high of ${fmtF(w.priorDayMaxTempC)} the previous day${hasSnow ? "" : " (no snow forecast, so ignored)"}`,
    points,
    formula: priorF === null || !hasSnow ? "not applicable → 0" : `−(${Math.round(priorF)} − 36) ÷ 10, clamped to 0…1.5`,
    why: "Snow onto 40°F pavement melts on contact for the first inch or two. The same storm sticks in January.",
  };
}

export function wetSnowFactor(w: WindowMetrics): Factor {
  const tF = w.maxTempDuringSnowC === null ? null : cToF(w.maxTempDuringSnowC);
  const points = tF !== null && tF > 33 ? -0.5 : 0;
  return {
    id: "wet",
    label: "Snow falling above freezing",
    observed: w.maxTempDuringSnowC === null ? "no snow hours" : `warmest hour while snowing: ${fmtF(w.maxTempDuringSnowC)}`,
    points,
    formula: tF !== null && tF > 33 ? "above 33°F during snow → −0.5" : "at or below 33°F → 0",
    why: "Slushy snow compacts and melts on treated roads instead of accumulating.",
  };
}

export function windFactor(w: WindowMetrics): Factor {
  const gustMph = w.maxGustKmh === null ? 0 : w.maxGustKmh / 1.609344;
  const enough = mmToIn(w.snowMm) >= 2;
  const points = gustMph > 30 && enough ? 0.7 : 0;
  return {
    id: "wind",
    label: "Blowing and drifting",
    observed: `peak gust ${fmtMph(w.maxGustKmh)}${enough ? "" : ", under 2 in of snow so not counted"}`,
    points,
    formula: points ? "gusts > 30 mph with ≥ 2 in snow → +0.7" : "conditions not met → 0",
    why: "Open farm roads drift shut behind the plow. Only matters once there is snow to move.",
  };
}

export function calendarFactor(schoolDay: string): Factor {
  const wd = weekdayOf(schoolDay);
  const points = wd === 5 ? 0.3 : wd === 1 ? 0.2 : 0;
  const name = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][wd];
  return {
    id: "calendar",
    label: "Day of the week",
    observed: name,
    points,
    formula: wd === 5 ? "Friday → +0.3" : wd === 1 ? "Monday → +0.2" : "midweek → 0",
    why: "Superintendents are human. A long weekend is an easier call than a Wednesday.",
  };
}

export function budgetFactor(a: Assumptions): Factor {
  const points = a.snowDaysUsed >= 6 ? -1.0 : a.snowDaysUsed >= 4 ? -0.4 : 0;
  return {
    id: "budget",
    label: "Snow days already used",
    observed: `${a.snowDaysUsed} used this year (Michigan forgives 6, plus up to 3 by waiver)`,
    points,
    formula: a.snowDaysUsed >= 6 ? "6 or more → −1.0" : a.snowDaysUsed >= 4 ? "4 or 5 → −0.4" : "0 to 3 → 0",
    why: "Once the forgiven days are gone, every closure is a June make-up day. Districts get stingy.",
  };
}
