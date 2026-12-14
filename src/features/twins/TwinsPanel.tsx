"use client";
import { useState, type ReactElement } from "react";
import { LoadState } from "@/components/LoadState";
import type { Place } from "@/features/districts/types";
import type { Receipt } from "@/features/model/types";
import { TwinsMethod } from "./TwinsMethod";
import { TwinsSummary } from "./TwinsSummary";
import { TwinsTable } from "./TwinsTable";
import type { TwinScope } from "./types";
import { useTwins } from "./useTwins";

export function TwinsPanel({ receipt, place }: { receipt: Receipt; place: Place }): ReactElement {
  const [scope, setScope] = useState<TwinScope>("complete");
  const twins = useTwins(receipt, place.slug, scope);
  const data = twins.data;
  const canToggle = (data?.completeSeasons.length ?? 0) > 0;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" data-testid="twins">
      <h2 className="text-xl font-semibold">Twin days: what actually happened</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        The same five inputs the model scores, looked up against past school mornings in this district&apos;s history. Not a model: a
        record.
      </p>
      {place.slug === null ? (
        <p className="mt-3 text-sm text-slate-500" data-testid="twins-none">
          No decision history is loaded for this location. Preset districts have one; a ZIP code does not yet.
        </p>
      ) : (
        <div className="mt-3 space-y-4">
          <LoadState isLoading={twins.isLoading} error={twins.error} loadingLabel="Searching past winters…">
            {data && (
              <>
                <TwinsSummary data={data} receipt={receipt} place={place} />
                {canToggle && (
                  <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label="Which winters to search">
                    <button
                      type="button"
                      data-testid="scope-complete"
                      aria-pressed={data.scope === "complete"}
                      onClick={() => setScope("complete")}
                      className={`rounded-full border px-3 py-1 ${data.scope === "complete" ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 dark:border-slate-700"}`}
                    >
                      Fully checked winters only ({data.completeSeasons.length})
                    </button>
                    <button
                      type="button"
                      data-testid="scope-all"
                      aria-pressed={data.scope === "all"}
                      onClick={() => setScope("all")}
                      className={`rounded-full border px-3 py-1 ${data.scope === "all" ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 dark:border-slate-700"}`}
                    >
                      All winters on file ({data.coverage.length})
                    </button>
                  </div>
                )}
                <TwinsTable twins={data.twins} />
                <TwinsMethod query={data.query} />
              </>
            )}
          </LoadState>
        </div>
      )}
    </section>
  );
}
