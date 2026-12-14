import type { ReactElement } from "react";
import type { ForecastBundle } from "@/features/forecast/types";
import type { Receipt } from "@/features/model/types";
import { windowHours } from "@/features/model/window";
import { formatLocal } from "@/lib/time";
import { fmtF, fmtMph, mmToIn, round } from "@/lib/units";

export function WindowTable({ bundle, receipt }: { bundle: ForecastBundle; receipt: Receipt }): ReactElement {
  const tz = bundle.location.timeZone;
  const rows = windowHours(bundle.hourly, receipt.window);
  const fmt = (iso: string): string => formatLocal(iso, tz, { weekday: "short", hour: "numeric" });
  return (
    <details
      className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      data-testid="window-table"
    >
      <summary className="cursor-pointer text-xl font-semibold">
        Hour by hour: {fmt(receipt.window.start)} → {fmt(receipt.window.end)}
      </summary>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        NWS gridpoint values, normalized to one row per hour (6-hour snow totals are spread evenly). {receipt.window.hoursCovered} of{" "}
        {receipt.window.hoursExpected} hours have data.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-slate-500">
            <tr>
              <th className="py-1 pr-3">Hour</th>
              <th className="py-1 pr-3">Temp</th>
              <th className="py-1 pr-3">Wind chill</th>
              <th className="py-1 pr-3">Snow/hr</th>
              <th className="py-1 pr-3">Ice/hr</th>
              <th className="py-1 pr-3">Precip %</th>
              <th className="py-1 pr-3">Gust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((h) => (
              <tr key={h.time} className={(h.snowMm ?? 0) > 0 ? "bg-sky-50 dark:bg-sky-950/40" : ""}>
                <td className="py-1 pr-3">{fmt(h.time)}</td>
                <td className="py-1 pr-3">{fmtF(h.tempC)}</td>
                <td className="py-1 pr-3">{fmtF(h.windChillC)}</td>
                <td className="py-1 pr-3">{h.snowMm === null ? "n/a" : `${round(mmToIn(h.snowMm), 2)} in`}</td>
                <td className="py-1 pr-3">{h.iceMm === null ? "n/a" : `${round(mmToIn(h.iceMm), 2)} in`}</td>
                <td className="py-1 pr-3">{h.popPct === null ? "n/a" : `${Math.round(h.popPct)}%`}</td>
                <td className="py-1 pr-3">{fmtMph(h.windGustKmh)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
