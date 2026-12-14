/** Everything the user can change about how the probability is computed. */
export interface Assumptions {
  /** Inches of window snow at which this district is a coin flip on its own. */
  thresholdIn: number;
  /** Base rate: chance of a snow day on a random winter school day with no weather signal. */
  baseRate: number;
  /** Snow days the district has already used this school year. */
  snowDaysUsed: number;
}

export interface Factor {
  id: string;
  label: string;
  /** Human-readable raw observation, e.g. "2.3 in between 6 PM and 9 AM". */
  observed: string;
  /** Contribution to the log-odds. Positive raises the probability. */
  points: number;
  /** The exact arithmetic that produced `points`. */
  formula: string;
  why: string;
}

export interface WindowMetrics {
  start: string;
  end: string;
  hoursCovered: number;
  hoursExpected: number;
  snowMm: number;
  morningSnowMm: number; // snow falling midnight to 9 AM local
  iceMm: number;
  minWindChillC: number | null; // during bus window
  maxTempDuringSnowC: number | null;
  priorDayMaxTempC: number | null;
  maxGustKmh: number | null;
  maxPopPct: number | null;
}

export interface Receipt {
  schoolDay: string; // YYYY-MM-DD
  window: WindowMetrics;
  baseLogit: number;
  factors: Factor[];
  logit: number;
  probabilityRaw: number;
  probability: number;
  capped: boolean;
  confidence: "low" | "medium" | "high";
  confidenceWhy: string;
}

export const PROBABILITY_CAP = 0.95;
export const PROBABILITY_FLOOR = 0.01;
