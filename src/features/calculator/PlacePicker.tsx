"use client";
import { useState, type FormEvent, type ReactElement } from "react";
import { DISTRICTS } from "@/features/districts/districts";
import type { Place } from "@/features/districts/types";
import type { UrlState } from "./useUrlState";

interface Props {
  place: Place;
  state: UrlState;
  update: (patch: Partial<Record<keyof UrlState, string | number | null>>) => void;
}

export function PlacePicker({ place, state, update }: Props): ReactElement {
  const [zip, setZip] = useState(state.zip ?? "");
  const onZip = (e: FormEvent): void => {
    e.preventDefault();
    if (/^\d{5}$/.test(zip)) update({ zip, district: null, thresholdIn: null, baseRate: null, snowDaysUsed: null, day: null });
  };
  return (
    <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">School district</span>
        <select
          data-testid="district-select"
          className="rounded-md border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
          value={place.slug ?? ""}
          onChange={(e) =>
            update({ district: e.target.value || null, zip: null, thresholdIn: null, baseRate: null, snowDaysUsed: null, day: null })
          }
        >
          {DISTRICTS.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name} ({d.state})
            </option>
          ))}
          {place.slug === null && <option value="">{place.label}</option>}
        </select>
      </label>
      <form onSubmit={onZip} className="flex flex-col gap-1 text-sm">
        <span className="font-medium">…or any US ZIP code</span>
        <div className="flex gap-2">
          <input
            data-testid="zip-input"
            inputMode="numeric"
            pattern="\d{5}"
            placeholder="49286"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
          />
          <button type="submit" className="rounded-md bg-sky-600 px-3 py-2 font-medium text-white hover:bg-sky-700">
            Go
          </button>
        </div>
      </form>
      <p className="text-sm text-slate-600 sm:col-span-2 dark:text-slate-400" data-testid="place-profile">
        <strong>{place.label}.</strong> {place.profile}
      </p>
    </section>
  );
}
