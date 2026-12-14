import { mockAdapter } from "./mockAdapter";
import { pocketbaseAdapter } from "./pocketbaseAdapter";
import type { FarmApiAdapter } from "./types";

export const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export const farmApi: FarmApiAdapter = USE_MOCK_API
  ? mockAdapter
  : pocketbaseAdapter;

export type { EventFilters, FarmApiAdapter } from "./types";
