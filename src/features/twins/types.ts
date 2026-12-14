import type { Database } from "@/lib/database.types";

type Generated = Database["public"]["Functions"]["twin_days"]["Returns"][number];

/** Generated function columns are typed non-null; these really are nullable. */
export type TwinDay = Omit<
  Generated,
  | "snow_in"
  | "snow_depth_in"
  | "prior_high_f"
  | "min_f"
  | "min_wind_chill_f"
  | "alert_event"
  | "decision_reason"
  | "decision_note"
  | "decision_source"
  | "decision_confidence"
> & {
  snow_in: number | null;
  snow_depth_in: number | null;
  prior_high_f: number | null;
  min_f: number | null;
  min_wind_chill_f: number | null;
  alert_event: string | null;
  decision_reason: string | null;
  decision_note: string | null;
  decision_source: string | null;
  decision_confidence: string | null;
};

export type Decision = "open" | "closed" | "delayed" | "early_dismissal" | "remote" | "unknown";

export interface SeasonCoverage {
  season_start: number;
  school_days: number;
  closed: number;
  delayed: number;
  early_dismissal: number;
  remote: number;
  unknown: number;
}

/** What today's forecast looks like in the history table's terms. */
export interface TwinQuery {
  district: string;
  snowIn: number;
  alertPoints: number;
  minWindChillF: number;
  priorHighF: number;
  weekday: number;
}

export type TwinScope = "complete" | "all";

export interface TwinsResponse {
  query: TwinQuery;
  /** "complete": only winters where every morning has a known decision; "all": every winter on file. */
  scope: TwinScope;
  completeSeasons: number[];
  /** Closest morning in scope that was a closure, even if outside the top twins. */
  nearestClosure: TwinDay | null;
  twins: TwinDay[];
  coverage: SeasonCoverage[];
  /** True when some rows have decision "unknown" because the record for that season is not loaded. */
  includesUnknown: boolean;
}

export const TWIN_COUNT = 8;
