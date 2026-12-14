import type { ReactElement } from "react";
import type { Assumptions, Receipt } from "@/features/model/types";
import { fmtPct, fmtPts, round } from "@/lib/units";

function Row({
  label,
  observed,
  points,
  formula,
  why,
}: {
  label: string;
  observed: string;
  points: number;
  formula: string;
  why: string;
}): ReactElement {
  const tone = points > 0 ? "text-emerald-700 dark:text-emerald-400" : points < 0 ? "text-rose-700 dark:text-rose-400" : "text-slate-400";
  return (
    <li className="grid gap-1 py-3 sm:grid-cols-[1fr_auto]">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">{observed}</p>
        <p className="font-mono text-xs text-slate-500">{formula}</p>
        <p className="text-xs italic text-slate-500">{why}</p>
      </div>
      <p className={`font-mono text-lg tabular-nums sm:text-right ${tone}`}>{fmtPts(points)}</p>
    </li>
  );
}

export function FactorReceipt({ receipt, assumptions }: { receipt: Receipt; assumptions: Assumptions }): ReactElement {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" data-testid="receipt">
      <h2 className="text-xl font-semibold">How we got {fmtPct(receipt.probability)}</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        The model is additive in log-odds. Start from the district base rate, add each factor&apos;s points, then convert with the logistic
        function. Every line below is one term of that sum.
      </p>
      <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
        <Row
          label="Base rate"
          observed={`${fmtPct(assumptions.baseRate)} chance of a snow day on an average winter school day here`}
          points={receipt.baseLogit}
          formula={`ln(${assumptions.baseRate} ÷ ${round(1 - assumptions.baseRate, 3)})`}
          why="Where the odds sit before looking at any forecast. Roughly 3 snow days across a 90-day winter."
        />
        {receipt.factors.map((f) => (
          <Row key={f.id} {...f} />
        ))}
      </ul>
      <div className="mt-4 rounded-lg bg-slate-100 p-4 font-mono text-sm dark:bg-slate-800" data-testid="formula">
        <p>
          total log-odds = {round(receipt.baseLogit, 2)}{" "}
          {receipt.factors.map((f) => `${f.points >= 0 ? "+" : "−"} ${Math.abs(round(f.points, 2))}`).join(" ")} ={" "}
          <strong>{round(receipt.logit, 2)}</strong>
        </p>
        <p className="mt-1">
          probability = 1 ÷ (1 + e<sup>−{round(receipt.logit, 2)}</sup>) = <strong>{fmtPct(receipt.probabilityRaw)}</strong>
          {receipt.capped && ` → shown as ${fmtPct(receipt.probability)} (clamped to 1%–95%)`}
        </p>
      </div>
    </section>
  );
}
