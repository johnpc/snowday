import type { ReactElement } from "react";
import type { ForecastBundle } from "@/features/forecast/types";
import { formatLocal } from "@/lib/time";

export function DataSources({ bundle }: { bundle: ForecastBundle }): ReactElement {
  const tz = bundle.location.timeZone;
  const when = (iso: string): string => formatLocal(iso, tz, { dateStyle: "medium", timeStyle: "short" });
  const { location: loc, sources } = bundle;
  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 text-sm dark:border-slate-800 dark:bg-slate-900"
      data-testid="sources"
    >
      <h2 className="text-xl font-semibold">Data sources</h2>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Everything comes from the free National Weather Service API, fetched for {loc.city}, {loc.state} ({loc.lat}, {loc.lon}). Grid{" "}
        {loc.gridId} {loc.gridX},{loc.gridY} · zone {loc.forecastZone} · county {loc.county}. Forecast issued {when(bundle.updateTime)};
        fetched {when(bundle.fetchedAt)}. Refreshes every 10 minutes.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 break-all">
        <li>
          <a className="text-sky-700 underline dark:text-sky-400" href={sources.points}>
            {sources.points}
          </a>{" "}
          (grid lookup)
        </li>
        <li>
          <a className="text-sky-700 underline dark:text-sky-400" href={sources.grid}>
            {sources.grid}
          </a>{" "}
          (hourly snow, ice, temperature, wind)
        </li>
        <li>
          <a className="text-sky-700 underline dark:text-sky-400" href={sources.alerts}>
            {sources.alerts}
          </a>{" "}
          (active alerts)
        </li>
      </ul>
    </section>
  );
}
