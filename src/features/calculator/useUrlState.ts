"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export interface UrlState {
  district: string | null;
  zip: string | null;
  day: number;
  thresholdIn: number | null;
  baseRate: number | null;
  snowDaysUsed: number | null;
}

type Patch = Partial<Record<keyof UrlState, string | number | null>>;

function num(v: string | null): number | null {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** All calculator state lives in the URL so any result can be shared or bookmarked. */
export function useUrlState(): { state: UrlState; update: (patch: Patch) => void } {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const state: UrlState = {
    district: params.get("d"),
    zip: params.get("zip"),
    day: num(params.get("day")) ?? 0,
    thresholdIn: num(params.get("t")),
    baseRate: num(params.get("b")),
    snowDaysUsed: num(params.get("u")),
  };

  const update = useCallback(
    (patch: Patch) => {
      const next = new URLSearchParams(params.toString());
      const keys: Record<keyof UrlState, string> = {
        district: "d",
        zip: "zip",
        day: "day",
        thresholdIn: "t",
        baseRate: "b",
        snowDaysUsed: "u",
      };
      for (const [k, v] of Object.entries(patch) as [keyof UrlState, string | number | null][]) {
        if (v === null || v === "") next.delete(keys[k]);
        else next.set(keys[k], String(v));
      }
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );

  return { state, update };
}
