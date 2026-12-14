"use client";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_DISTRICT, districtBySlug, placeFromDistrict, placeFromZip } from "@/features/districts/districts";
import type { Place } from "@/features/districts/types";
import { fetchGeocode } from "@/features/forecast/forecastApi";
import type { ForecastBundle } from "@/features/forecast/types";
import { useForecast } from "@/features/forecast/useForecast";
import { computeReceipt } from "@/features/model/model";
import { upcomingSchoolDays } from "@/features/model/schoolDay";
import type { Assumptions, Receipt } from "@/features/model/types";
import { useUrlState, type UrlState } from "./useUrlState";

export interface CalculatorView {
  place: Place;
  assumptions: Assumptions;
  bundle: ForecastBundle | undefined;
  receipts: Receipt[];
  selected: Receipt | undefined;
  dayIndex: number;
  isLoading: boolean;
  error: Error | null;
  now: Date;
  state: UrlState;
  update: ReturnType<typeof useUrlState>["update"];
}

/** Wall clock, refreshed each minute so the "next school day" rolls over without a reload. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function useCalculator(): CalculatorView {
  const { state, update } = useUrlState();
  const now = useNow();
  const district = districtBySlug(state.district) ?? (state.zip ? undefined : DEFAULT_DISTRICT);

  const geo = useQuery({
    queryKey: ["geocode", state.zip],
    queryFn: () => fetchGeocode(state.zip ?? ""),
    enabled: !district && /^\d{5}$/.test(state.zip ?? ""),
    staleTime: Infinity,
  });

  const place: Place = district
    ? placeFromDistrict(district)
    : geo.data
      ? placeFromZip(geo.data.city, geo.data.state, geo.data.zip, geo.data.lat, geo.data.lon)
      : placeFromDistrict(DEFAULT_DISTRICT);

  const assumptions: Assumptions = {
    thresholdIn: state.thresholdIn ?? place.assumptions.thresholdIn,
    baseRate: state.baseRate ?? place.assumptions.baseRate,
    snowDaysUsed: state.snowDaysUsed ?? place.assumptions.snowDaysUsed,
  };

  const forecast = useForecast(place.lat, place.lon);
  const bundle = forecast.data;

  const { thresholdIn, baseRate, snowDaysUsed } = assumptions;
  const receipts = useMemo(() => {
    if (!bundle) return [];
    const a: Assumptions = { thresholdIn, baseRate, snowDaysUsed };
    return upcomingSchoolDays(now, bundle.location.timeZone).map((day) => computeReceipt(bundle, day, a, now));
  }, [bundle, thresholdIn, baseRate, snowDaysUsed, now]);

  const dayIndex = Math.min(Math.max(0, state.day), Math.max(0, receipts.length - 1));

  return {
    place,
    assumptions,
    bundle,
    receipts,
    selected: receipts[dayIndex],
    dayIndex,
    isLoading: forecast.isLoading || (geo.isLoading && !district),
    error: forecast.error ?? geo.error ?? null,
    now,
    state,
    update,
  };
}
