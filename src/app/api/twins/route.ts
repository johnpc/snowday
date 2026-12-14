import { NextResponse } from "next/server";
import { twinQueryFromParams } from "@/features/twins/twinQuery";
import { TWIN_COUNT, type SeasonCoverage, type TwinDay, type TwinsResponse } from "@/features/twins/types";
import { serverBackend } from "@/lib/backend";

export async function GET(request: Request): Promise<NextResponse> {
  const query = twinQueryFromParams(new URL(request.url).searchParams);
  if (!query) return NextResponse.json({ error: "d, snow, alert, chill, high and wd are required" }, { status: 400 });

  const backend = serverBackend();
  const args = {
    p_district: query.district,
    p_snow_in: query.snowIn,
    p_alert_points: query.alertPoints,
    p_min_wind_chill_f: query.minWindChillF,
    p_prior_high_f: query.priorHighF,
    p_weekday: query.weekday,
    p_limit: TWIN_COUNT,
  };

  const [known, coverage] = await Promise.all([
    backend.rpc("twin_days", { ...args, p_include_unknown: false }),
    backend
      .from("history_coverage")
      .select("season_start, school_days, closed, delayed, early_dismissal, unknown")
      .eq("district_slug", query.district)
      .order("season_start"),
  ]);
  if (known.error) return NextResponse.json({ error: known.error.message }, { status: 502 });
  if (coverage.error) return NextResponse.json({ error: coverage.error.message }, { status: 502 });

  let twins = known.data as TwinDay[];
  let includesUnknown = false;
  if (twins.length < TWIN_COUNT) {
    const all = await backend.rpc("twin_days", { ...args, p_include_unknown: true });
    if (all.error) return NextResponse.json({ error: all.error.message }, { status: 502 });
    twins = all.data as TwinDay[];
    includesUnknown = twins.some((t) => t.decision === "unknown");
  }

  const body: TwinsResponse = { query, twins, coverage: coverage.data as SeasonCoverage[], includesUnknown };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=300" } });
}
