import { twinQueryToParams } from "./twinQuery";
import type { TwinQuery, TwinScope, TwinsResponse } from "./types";

export const twinsKey = (q: TwinQuery, scope: TwinScope): readonly [string, string, TwinScope] => [
  "twins",
  twinQueryToParams(q).toString(),
  scope,
];

export async function fetchTwins(q: TwinQuery, scope: TwinScope): Promise<TwinsResponse> {
  const params = twinQueryToParams(q);
  if (scope === "all") params.set("scope", "all");
  const res = await fetch(`/api/twins?${params}`);
  const body: unknown = await res.json();
  if (!res.ok) {
    const message = typeof body === "object" && body && "error" in body ? String(body.error) : res.statusText;
    throw new Error(message);
  }
  return body as TwinsResponse;
}
