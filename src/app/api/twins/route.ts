import { NextResponse } from "next/server";
import { twinQueryFromParams } from "@/features/twins/twinQuery";
import { TWIN_COUNT, type SeasonCoverage, type TwinDay, type TwinScope, type TwinsResponse } from "@/features/twins/types";
import { serverBackend } from "@/lib/backend";

export async function GET(request: Request): Promise<NextResponse> {
  const params = new URL(request.url).searchParams;
  const query = twinQueryFromParams(params);
  if (!query) return NextResponse.json({ error: "d, snow, alert, chill, high and wd are required" }, { status: 400 });
  const wantAll = params.get("scope") === "all";

  const backend = serverBackend();
  const coverage = await backend
    .from("history_coverage")
    .select("season_start, school_days, closed, delayed, early_dismissal, remote, unknown")
    .eq("district_slug", query.district)
    .order("season_start");
  if (coverage.error) return NextResponse.json({ error: coverage.error.message }, { status: 502 });
  const rows = coverage.data as SeasonCoverage[];
  const completeSeasons = rows.filter((c) => c.school_days > 0 && c.unknown === 0).map((c) => c.season_start);

  // Default to fully checked winters: there every neighbour has a real outcome ("open" included), so the
  // observed rate is unbiased. Partial winters record closures only, so they are opt-in via ?scope=all.
  const scope: TwinScope = wantAll || completeSeasons.length === 0 ? "all" : "complete";
  const args = {
    p_district: query.district,
    p_snow_in: query.snowIn,
    p_alert_points: query.alertPoints,
    p_min_wind_chill_f: query.minWindChillF,
    p_prior_high_f: query.priorHighF,
    p_weekday: query.weekday,
    p_include_unknown: scope === "all",
    p_complete_only: scope === "complete",
  };
  // One wider query: the first TWIN_COUNT rows are the twins; the rest tell us how far the nearest closure is.
  const result = await backend.rpc("twin_days", { ...args, p_limit: 50 });
  if (result.error) return NextResponse.json({ error: result.error.message }, { status: 502 });

  const all = result.data as TwinDay[];
  const twins = all.slice(0, TWIN_COUNT);
  const nearestClosure = all.find((t) => t.decision === "closed") ?? null;
  const body: TwinsResponse = {
    query,
    scope,
    completeSeasons,
    twins,
    nearestClosure,
    coverage: rows,
    includesUnknown: twins.some((t) => t.decision === "unknown"),
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=300" } });
}
