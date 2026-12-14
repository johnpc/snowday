import { twinQueryToParams } from "./twinQuery";
import type { TwinQuery, TwinsResponse } from "./types";

export const twinsKey = (q: TwinQuery): readonly [string, string] => ["twins", twinQueryToParams(q).toString()];

export async function fetchTwins(q: TwinQuery): Promise<TwinsResponse> {
  const res = await fetch(`/api/twins?${twinQueryToParams(q)}`);
  const body: unknown = await res.json();
  if (!res.ok) {
    const message = typeof body === "object" && body && "error" in body ? String(body.error) : res.statusText;
    throw new Error(message);
  }
  return body as TwinsResponse;
}
