import { NextResponse } from "next/server";
import { fetchForecastBundle } from "@/features/forecast/nws";

function parseCoord(raw: string | null, min: number, max: number): number | null {
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const lat = parseCoord(searchParams.get("lat"), 24, 50);
  const lon = parseCoord(searchParams.get("lon"), -125, -66);
  if (lat === null || lon === null) {
    return NextResponse.json({ error: "lat and lon (continental US) are required" }, { status: 400 });
  }
  try {
    const bundle = await fetchForecastBundle(lat, lon);
    return NextResponse.json(bundle, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "forecast unavailable";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
