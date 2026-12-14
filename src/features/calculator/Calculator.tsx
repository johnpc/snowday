"use client";
import type { ReactElement } from "react";
import { LoadState } from "@/components/LoadState";
import { AlertList } from "./AlertList";
import { AssumptionsPanel } from "./AssumptionsPanel";
import { DataSources } from "./DataSources";
import { DayTabs } from "./DayTabs";
import { FactorReceipt } from "./FactorReceipt";
import { Methodology } from "./Methodology";
import { PlacePicker } from "./PlacePicker";
import { ProbabilityDial } from "./ProbabilityDial";
import { WindowTable } from "./WindowTable";
import { TwinsPanel } from "@/features/twins/TwinsPanel";
import { useCalculator } from "./useCalculator";

export function Calculator(): ReactElement {
  const view = useCalculator();
  const { place, bundle, selected, receipts } = view;
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">❄️ Snow Day Calculator</h1>
        <p className="text-slate-600 dark:text-slate-400">
          One probability, every input shown. Live National Weather Service data, a stated model, editable assumptions.
        </p>
      </header>

      <PlacePicker place={place} state={view.state} update={view.update} />

      <LoadState isLoading={view.isLoading} error={view.error}>
        {bundle && selected && (
          <>
            <DayTabs
              receipts={receipts}
              selected={view.dayIndex}
              onSelect={(day) => view.update({ day })}
              timeZone={bundle.location.timeZone}
            />
            <ProbabilityDial receipt={selected} place={place} />
            <AlertList alerts={bundle.alerts} window={selected.window} />
            <FactorReceipt receipt={selected} assumptions={view.assumptions} />
            <TwinsPanel receipt={selected} place={place} />
            <AssumptionsPanel place={place} assumptions={view.assumptions} update={view.update} />
            <WindowTable bundle={bundle} receipt={selected} />
            <DataSources bundle={bundle} />
          </>
        )}
      </LoadState>

      <Methodology />
    </div>
  );
}
