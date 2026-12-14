import type { ReactElement } from "react";
import type { TwinQuery } from "./types";

export function TwinsMethod({ query }: { query: TwinQuery }): ReactElement {
  return (
    <details className="text-sm text-slate-600 dark:text-slate-400" data-testid="twins-method">
      <summary className="cursor-pointer font-medium text-slate-800 dark:text-slate-200">How twins are chosen</summary>
      <p className="mt-2">
        Today&apos;s forecast becomes one point: snow {query.snowIn} in, alert weight {query.alertPoints}, bus-hour wind chill{" "}
        {query.minWindChillF}°F, prior-day high {query.priorHighF}°F,{" "}
        {query.weekday === 1 || query.weekday === 5 ? "a Monday/Friday" : "a midweek day"}. Every past school morning is another point,
        built from observations rather than forecasts: snowfall in the 24 h ending at the 8 AM co-op reading, the coldest airport feels-like
        temperature between 4 and 9 AM, the archived NWS products for the zone, and the previous afternoon&apos;s high. Distance is a
        weighted Euclidean norm, computed in the database:
      </p>
      <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-100 p-3 font-mono text-xs dark:bg-slate-800">{`distance = sqrt( 1.0 × ((snow − ${query.snowIn}) / 2 in)²
              + 0.8 × ((alert − ${query.alertPoints}) / 1.5 pts)²
              + 0.6 × ((wind chill − ${query.minWindChillF}) / 10 °F)²
              + 0.4 × ((prior high − ${query.priorHighF}) / 10 °F)²
              + 0.3 if one day is a Monday/Friday and the other is not )`}</pre>
      <p className="mt-2">
        Smaller is closer; under 0.5 is a near-twin, over 1.5 is a stretch. Days with no snowfall reading are skipped. The decision column
        is a published announcement (link on each row); &ldquo;Open&rdquo; means the season&apos;s record was collected and that day is not
        in it. Data: NOAA GHCN-Daily stations USC00208080 (Tecumseh) and USC00200032 (Adrian), IEM ASOS archive for KADG, IEM NWS VTEC
        archive for MIZ082. Loader: <code>scripts/history/</code> in the repo.
      </p>
    </details>
  );
}
