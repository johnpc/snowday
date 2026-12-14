import type { Assumptions } from "@/features/model/types";

export interface District {
  slug: string;
  name: string;
  short: string;
  state: string;
  lat: number;
  lon: number;
  /** Our starting assumptions for this district, with the reasoning shown to the user. */
  assumptions: Assumptions;
  profile: string;
}

export interface Place {
  label: string;
  lat: number;
  lon: number;
  assumptions: Assumptions;
  profile: string;
  slug: string | null;
}
