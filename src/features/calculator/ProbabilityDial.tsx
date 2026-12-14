import type { ReactElement } from "react";
import type { Place } from "@/features/districts/types";
import type { Receipt } from "@/features/model/types";
import { formatIsoDate } from "@/lib/time";
import { fmtPct } from "@/lib/units";

function verdict(p: number): string {
  if (p >= 0.8) return "Sleep in. Probably.";
  if (p >= 0.55) return "Better than even.";
  if (p >= 0.3) return "Real chance. Set an alarm anyway.";
  if (p >= 0.1) return "Unlikely, but watch the overnight.";
  return "School is on.";
}

export function ProbabilityDial({ receipt, place }: { receipt: Receipt; place: Place }): ReactElement {
  const pct = Math.round(receipt.probability * 100);
  const hue = Math.round(200 + receipt.probability * 60); // sky → violet as it rises
  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"
      aria-live="polite"
    >
      <p className="text-sm uppercase tracking-wide text-slate-500">
        {place.label} · {formatIsoDate(receipt.schoolDay)}
      </p>
      <p className="my-2 text-7xl font-black tabular-nums" style={{ color: `hsl(${hue} 80% 45%)` }} data-testid="probability">
        {fmtPct(receipt.probability)}
      </p>
      <p className="text-lg font-medium">{verdict(receipt.probability)}</p>
      <p className="mt-2 text-sm text-slate-500" data-testid="confidence">
        Confidence <strong className="uppercase">{receipt.confidence}</strong>: {receipt.confidenceWhy}.
        {receipt.capped &&
          ` Raw model output was ${fmtPct(receipt.probabilityRaw)}; we cap the display because a single human makes this call.`}
      </p>
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full rounded-full bg-sky-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </section>
  );
}
