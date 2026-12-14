import type { Assumptions } from "@/features/model/types";
import type { District, Place } from "./types";

export const GENERIC_ASSUMPTIONS: Assumptions = { thresholdIn: 5, baseRate: 0.03, snowDaysUsed: 0 };

export const DISTRICTS: District[] = [
  {
    slug: "tecumseh-mi",
    name: "Tecumseh Public Schools",
    short: "Tecumseh",
    state: "MI",
    lat: 42.0039,
    lon: -83.9449,
    assumptions: { thresholdIn: 4, baseRate: 0.035, snowDaysUsed: 0 },
    profile:
      "Lenawee County. Large rural bus footprint with many gravel township roads that drift shut, so the district tends to call at lower totals than Ann Arbor. Forecast zone MIZ082 (NWS Detroit/Pontiac).",
  },
  {
    slug: "adrian-mi",
    name: "Adrian Public Schools",
    short: "Adrian",
    state: "MI",
    lat: 41.8975,
    lon: -84.0372,
    assumptions: { thresholdIn: 4.5, baseRate: 0.03, snowDaysUsed: 0 },
    profile: "Lenawee County seat; more paved in-town routes than Tecumseh, slightly higher tolerance.",
  },
  {
    slug: "clinton-mi",
    name: "Clinton Community Schools",
    short: "Clinton",
    state: "MI",
    lat: 42.0717,
    lon: -83.9716,
    assumptions: { thresholdIn: 4, baseRate: 0.035, snowDaysUsed: 0 },
    profile: "Small rural district just north of Tecumseh; usually closes in step with Tecumseh.",
  },
  {
    slug: "saline-mi",
    name: "Saline Area Schools",
    short: "Saline",
    state: "MI",
    lat: 42.1667,
    lon: -83.7816,
    assumptions: { thresholdIn: 5, baseRate: 0.03, snowDaysUsed: 0 },
    profile: "Washtenaw County; mixed suburban and rural routes.",
  },
  {
    slug: "ann-arbor-mi",
    name: "Ann Arbor Public Schools",
    short: "Ann Arbor",
    state: "MI",
    lat: 42.2808,
    lon: -83.743,
    assumptions: { thresholdIn: 6, baseRate: 0.025, snowDaysUsed: 0 },
    profile: "Urban, well-plowed, many walkers. Historically one of the last in the area to close.",
  },
];

export const DEFAULT_DISTRICT = DISTRICTS[0];

export function districtBySlug(slug: string | null): District | undefined {
  return DISTRICTS.find((d) => d.slug === slug);
}

export function placeFromDistrict(d: District): Place {
  return { label: d.name, lat: d.lat, lon: d.lon, assumptions: d.assumptions, profile: d.profile, slug: d.slug };
}

export function placeFromZip(city: string, state: string, zip: string, lat: number, lon: number): Place {
  return {
    label: `${city}, ${state} ${zip}`,
    lat,
    lon,
    assumptions: GENERIC_ASSUMPTIONS,
    profile: "No district profile for this ZIP. Generic Midwest assumptions; adjust the sliders below.",
    slug: null,
  };
}
