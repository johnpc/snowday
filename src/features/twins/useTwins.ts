"use client";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { Receipt } from "@/features/model/types";
import { twinQueryFromReceipt } from "./twinQuery";
import { fetchTwins, twinsKey } from "./twinsApi";
import type { TwinScope, TwinsResponse } from "./types";

export function useTwins(receipt: Receipt, district: string | null, scope: TwinScope): UseQueryResult<TwinsResponse, Error> {
  const query = twinQueryFromReceipt(receipt, district ?? "");
  return useQuery({
    queryKey: twinsKey(query, scope),
    queryFn: () => fetchTwins(query, scope),
    enabled: district !== null,
    staleTime: 10 * 60_000,
  });
}
