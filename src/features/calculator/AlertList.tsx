import type { ReactElement } from "react";
import type { WeatherAlert } from "@/features/forecast/types";
import { alertOverlapsWindow, ALERT_POINTS } from "@/features/model/alertWeights";
import type { WindowMetrics } from "@/features/model/types";

export function AlertList({ alerts, window }: { alerts: WeatherAlert[]; window: WindowMetrics }): ReactElement | null {
  if (alerts.length === 0) return null;
  return (
    <section className="space-y-2" data-testid="alerts">
      {alerts.map((a) => {
        const overlaps = alertOverlapsWindow(a, window.start, window.end);
        const weighted = ALERT_POINTS[a.event] !== undefined;
        return (
          <details
            key={a.id}
            className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
          >
            <summary className="cursor-pointer font-medium">
              ⚠️ {a.headline}
              <span className="ml-2 text-xs font-normal opacity-80">
                {!weighted
                  ? "not a winter product, ignored"
                  : overlaps
                    ? "overlaps the decision window"
                    : "outside the decision window, ignored"}
              </span>
            </summary>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-sm">{a.description}</pre>
          </details>
        );
      })}
    </section>
  );
}
