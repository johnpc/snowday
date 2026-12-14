import { NextResponse } from "next/server";

interface ZippopotamResponse {
  places: { "place name": string; state: string; "state abbreviation": string; latitude: string; longitude: string }[];
}

export interface GeocodeResult {
  lat: number;
  lon: number;
  city: string;
  state: string;
  zip: string;
}

export async function GET(request: Request): Promise<NextResponse> {
  const zip = new URL(request.url).searchParams.get("zip") ?? "";
  if (!/^\d{5}$/.test(zip)) return NextResponse.json({ error: "zip must be 5 digits" }, { status: 400 });
  const res = await fetch(`https://api.zippopotam.us/us/${zip}`, { next: { revalidate: 86400 } });
  if (res.status === 404) return NextResponse.json({ error: "unknown ZIP code" }, { status: 404 });
  if (!res.ok) return NextResponse.json({ error: "geocoder unavailable" }, { status: 502 });
  const data = (await res.json()) as ZippopotamResponse;
  const place = data.places[0];
  const result: GeocodeResult = {
    lat: Number(place.latitude),
    lon: Number(place.longitude),
    city: place["place name"],
    state: place["state abbreviation"],
    zip,
  };
  return NextResponse.json(result);
}
