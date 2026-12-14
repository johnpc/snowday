import type { ReactElement } from "react";
import type { Place } from "@/features/districts/types";
import type { Receipt } from "@/features/model/types";
import { formatIsoDate } from "@/lib/time";
import { fmtPct } from "@/lib/units";
import { hasCompleteSeason, summarize } from "./twinQuery";
import type { TwinsResponse } from "./types";

const seasonLabel = (start: number): string => `${start}-${String(start + 1).slice(2)}`;

export function TwinsSummary({ data, receipt, place }: { data: TwinsResponse; receipt: Receipt; place: Place }): ReactElement {
  if (data.twins.length === 0) {
    return (
      <p className="text-sm text-slate-500" data-testid="twins-summary">
        No history rows are loaded for this district yet.
      </p>
    );
  }
  const s = summarize(data.twins, hasCompleteSeason(data.coverage));
  const short = place.label.replace(" Public Schools", "");
  const first = data.coverage[0]?.season_start;
  const closures = data.coverage.reduce((a, c) => a + c.closed, 0);
  const delays = data.coverage.reduce((a, c) => a + c.delayed, 0);
  const remotes = data.coverage.reduce((a, c) => a + c.remote, 0);
  const nearest = data.nearestClosure;
  const far = data.twins[0] && data.twins[0].distance > 1;
  return (
    <div className="space-y-1" data-testid="twins-summary">
      {data.scope === "complete" && s.rate !== null ? (
        <p className="text-lg">
          Across the {data.completeSeasons.length} winters checked morning by morning ({data.completeSeasons.map(seasonLabel).join(", ")}),
          the <strong>{data.twins.length}</strong> most similar mornings saw {short} close <strong>{s.closed}</strong> time
          {s.closed === 1 ? "" : "s"}
          {s.delayed > 0 && <>, delay {s.delayed}</>}
          {s.remote > 0 && <>, go remote {s.remote}</>}: an observed closure rate of <strong>{fmtPct(s.rate)}</strong>, next to the
          model&apos;s {fmtPct(receipt.probability)}.
          {far && " These neighbours are not very close (distance above 1), so read the rate loosely."}
        </p>
      ) : (
        <p className="text-lg">
          Of the <strong>{data.twins.length}</strong> most similar past mornings on file, <strong>{s.known}</strong>{" "}
          {s.known === 1 ? "has" : "have"} a known outcome
          {s.known > 0 && (
            <>
              : {s.closed} closed{s.delayed > 0 && <>, {s.delayed} delayed</>}
              {s.remote > 0 && <>, {s.remote} remote</>}
            </>
          )}
          . Mornings from unverified winters are &ldquo;no record&rdquo;, not open, so no observed rate is shown here.
        </p>
      )}
      {nearest && (
        <p className="text-sm text-slate-700 dark:text-slate-300" data-testid="nearest-closure">
          Nearest closure in this set:{" "}
          <strong>
            {formatIsoDate(nearest.day)}, {nearest.day.slice(0, 4)}
          </strong>{" "}
          at distance {nearest.distance.toFixed(2)}
          {nearest.snow_in !== null && <> ({nearest.snow_in.toFixed(1)} in snow</>}
          {nearest.min_wind_chill_f !== null && <>, {Math.round(nearest.min_wind_chill_f)}°F wind chill</>}
          {nearest.alert_event && <>, {nearest.alert_event}</>}
          {nearest.snow_in !== null && <>)</>}
          {nearest.decision_reason && <>, reason: {nearest.decision_reason}</>}.
        </p>
      )}
      <p className="text-sm text-slate-600 dark:text-slate-400">
        History covers {data.coverage.length} winters since {first}: {closures} closures, {delays} delays and {remotes} remote days on file,
        from the district&apos;s own announcement feed plus archived news and TV closing lists.{" "}
        {data.completeSeasons.length > 0
          ? `“Open” appears only in the fully checked winters; other winters show “no record” for mornings nobody has verified.`
          : "No winter has been checked day by day yet, so a morning with no record is “no record”, never “open”."}
      </p>
    </div>
  );
}
