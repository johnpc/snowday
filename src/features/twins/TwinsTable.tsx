import type { ReactElement } from "react";
import { formatIsoDate } from "@/lib/time";
import type { TwinDay } from "./types";

const BADGE: Record<string, string> = {
  closed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  delayed: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  early_dismissal: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  remote: "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-100",
  open: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  unknown: "bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-500",
};
const LABEL: Record<string, string> = {
  closed: "Closed",
  delayed: "Delayed",
  early_dismissal: "Early out",
  remote: "Remote",
  open: "Open",
  unknown: "no record",
};

const f = (v: number | null, unit: string, digits = 0): string => (v === null ? "n/a" : `${v.toFixed(digits)}${unit}`);

export function TwinsTable({ twins }: { twins: TwinDay[] }): ReactElement {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm tabular-nums" data-testid="twins-table">
        <thead className="text-left text-slate-500">
          <tr>
            <th className="py-1 pr-3">Morning</th>
            <th className="py-1 pr-3">Snow</th>
            <th className="py-1 pr-3">On ground</th>
            <th className="py-1 pr-3">Wind chill</th>
            <th className="py-1 pr-3">Prior high</th>
            <th className="py-1 pr-3">Alert</th>
            <th className="py-1 pr-3">Decision</th>
            <th className="py-1 pr-3">Distance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {twins.map((t) => (
            <tr key={t.day}>
              <td className="py-1.5 pr-3 whitespace-nowrap">
                {formatIsoDate(t.day)}, {t.day.slice(0, 4)}
              </td>
              <td className="py-1.5 pr-3">{f(t.snow_in, " in", 1)}</td>
              <td className="py-1.5 pr-3">{f(t.snow_depth_in, " in")}</td>
              <td className="py-1.5 pr-3">{f(t.min_wind_chill_f, "°F")}</td>
              <td className="py-1.5 pr-3">{f(t.prior_high_f, "°F")}</td>
              <td className="py-1.5 pr-3">{t.alert_event ?? "—"}</td>
              <td className="py-1.5 pr-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[t.decision] ?? BADGE.unknown}`}>
                  {LABEL[t.decision] ?? t.decision}
                </span>
                {t.decision_source && (
                  <a
                    className="ml-1 text-xs text-sky-700 underline dark:text-sky-400"
                    href={t.decision_source}
                    title={t.decision_note ?? undefined}
                  >
                    source
                  </a>
                )}
              </td>
              <td className="py-1.5 pr-3 font-mono">{t.distance.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
