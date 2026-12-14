"use client";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { fetchForecast, forecastKey } from "./forecastApi";
import type { ForecastBundle } from "./types";

export function useForecast(lat: number, lon: number): UseQueryResult<ForecastBundle, Error> {
  return useQuery({
    queryKey: forecastKey(lat, lon),
    queryFn: () => fetchForecast(lat, lon),
    staleTime: 5 * 60_000,
    refetchInterval: 10 * 60_000,
  });
}
