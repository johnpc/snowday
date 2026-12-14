import type { ReactElement } from "react";
import type { Receipt } from "@/features/model/types";
import { formatIsoDate } from "@/lib/time";
import { fmtPct } from "@/lib/units";

interface Props {
  receipts: Receipt[];
  selected: number;
  onSelect: (i: number) => void;
  timeZone: string;
}

export function DayTabs({ receipts, selected, onSelect }: Props): ReactElement {
  return (
    <nav aria-label="School day" className="flex flex-wrap gap-2" data-testid="day-tabs">
      {receipts.map((r, i) => (
        <button
          key={r.schoolDay}
          type="button"
          aria-pressed={i === selected}
          onClick={() => onSelect(i)}
          className={`rounded-full border px-4 py-1.5 text-sm transition ${
            i === selected
              ? "border-sky-600 bg-sky-600 text-white"
              : "border-slate-300 hover:border-sky-400 dark:border-slate-700"
          }`}
        >
          {formatIsoDate(r.schoolDay)} · {fmtPct(r.probability)}
        </button>
      ))}
    </nav>
  );
}
