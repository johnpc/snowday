"use client";
import type { ReactElement } from "react";
import { LoadState } from "@/components/LoadState";
import type { Place } from "@/features/districts/types";
import type { Receipt } from "@/features/model/types";
import { fmtPct } from "@/lib/units";
import { TwinsMethod } from "./TwinsMethod";
import { TwinsTable } from "./TwinsTable";
import { summarize } from "./twinQuery";
import { useTwins } from "./useTwins";
import type { TwinsResponse } from "./types";

function Summary({ data, receipt, place }: { data: TwinsResponse; receipt: Receipt; place: Place }): ReactElement {
  const s = summarize(data.twins);
  const seasons = data.coverage.length;
  const first = data.coverage[0]?.season_start;
  const closures = data.coverage.reduce((a, c) => a + c.closed, 0);
  if (data.twins.length === 0) {
    return (
      <p className="text-sm text-slate-500" data-testid="twins-summary">
        No history rows are loaded for this district yet.
      </p>
    );
  }
  return (
    <div className="space-y-1" data-testid="twins-summary">
      {s.known > 0 ? (
        <p className="text-lg">
          On the <strong>{data.twins.length}</strong> most similar past mornings with a record, {place.label.replace(" Public Schools", "")}{" "}
          closed <strong>{s.closed}</strong> time{s.closed === 1 ? "" : "s"}
          {s.delayed > 0 && <> and delayed {s.delayed}</>}: an observed rate of <strong>{fmtPct(s.rate ?? 0)}</strong>, next to the
          model&apos;s {fmtPct(receipt.probability)}.
        </p>
      ) : (
        <p className="text-lg">
          The {data.twins.length} most similar past mornings are below, but no closure record is loaded for them yet, so there is no
          observed rate to compare with the model&apos;s {fmtPct(receipt.probability)}.
        </p>
      )}
      <p className="text-sm text-slate-600 dark:text-slate-400">
        History covers {seasons} winters since {first}, {closures} recorded closures.{" "}
        {data.includesUnknown && "Rows marked “no record” are seasons whose decisions have not been collected."}
      </p>
    </div>
  );
}

export function TwinsPanel({ receipt, place }: { receipt: Receipt; place: Place }): ReactElement {
  const twins = useTwins(receipt, place.slug);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" data-testid="twins">
      <h2 className="text-xl font-semibold">Twin days: what actually happened</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        The same five inputs the model scores, looked up against every past school morning in this district&apos;s history. Not a model: a
        record.
      </p>
      {place.slug === null ? (
        <p className="mt-3 text-sm text-slate-500" data-testid="twins-none">
          No decision history is loaded for this location. Preset districts have one; a ZIP code does not yet.
        </p>
      ) : (
        <div className="mt-3 space-y-4">
          <LoadState isLoading={twins.isLoading} error={twins.error} loadingLabel="Searching past winters…">
            {twins.data && (
              <>
                <Summary data={twins.data} receipt={receipt} place={place} />
                <TwinsTable twins={twins.data.twins} />
                <TwinsMethod query={twins.data.query} />
              </>
            )}
          </LoadState>
        </div>
      )}
    </section>
  );
}
