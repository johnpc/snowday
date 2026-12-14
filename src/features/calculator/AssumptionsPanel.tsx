"use client";
import type { ReactElement } from "react";
import type { Place } from "@/features/districts/types";
import type { Assumptions } from "@/features/model/types";
import type { UrlState } from "./useUrlState";

interface Props {
  place: Place;
  assumptions: Assumptions;
  update: (patch: Partial<Record<keyof UrlState, string | number | null>>) => void;
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}): ReactElement {
  return (
    <label className="grid gap-1 text-sm" htmlFor={id}>
      <span className="flex justify-between">
        <span className="font-medium">{label}</span>
        <span className="font-mono">{display}</span>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-sky-600"
      />
    </label>
  );
}

export function AssumptionsPanel({ place, assumptions, update }: Props): ReactElement {
  const isDefault =
    assumptions.thresholdIn === place.assumptions.thresholdIn &&
    assumptions.baseRate === place.assumptions.baseRate &&
    assumptions.snowDaysUsed === place.assumptions.snowDaysUsed;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" data-testid="assumptions">
      <h2 className="text-xl font-semibold">Assumptions you can change</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        These are our estimates for {place.label}, not measured history. Disagree? Move them; the receipt above recomputes and the URL keeps
        your version.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Slider
          id="threshold"
          label="Coin-flip snowfall"
          value={assumptions.thresholdIn}
          min={2}
          max={10}
          step={0.5}
          display={`${assumptions.thresholdIn} in`}
          onChange={(v) => update({ thresholdIn: v })}
        />
        <Slider
          id="base"
          label="Base rate"
          value={assumptions.baseRate}
          min={0.005}
          max={0.1}
          step={0.005}
          display={`${(assumptions.baseRate * 100).toFixed(1)}%`}
          onChange={(v) => update({ baseRate: v })}
        />
        <Slider
          id="used"
          label="Snow days used"
          value={assumptions.snowDaysUsed}
          min={0}
          max={9}
          step={1}
          display={String(assumptions.snowDaysUsed)}
          onChange={(v) => update({ snowDaysUsed: v })}
        />
      </div>
      {!isDefault && (
        <button
          type="button"
          onClick={() => update({ thresholdIn: null, baseRate: null, snowDaysUsed: null })}
          className="mt-3 text-sm text-sky-700 underline dark:text-sky-400"
        >
          Reset to our defaults for {place.label}
        </button>
      )}
    </section>
  );
}
