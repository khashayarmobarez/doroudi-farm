"use client";

import { useSyncExternalStore } from "react";
import { getTehranTodayIso } from "@/lib/format/persian";

const emptySubscribe = () => () => {};

/**
 * Returns today's ISO YYYY-MM-DD string in Asia/Tehran on the client,
 * and "" during SSR/prerender so Next.js Cache Components never evaluates
 * `new Date()` during prerendering.
 */
export function useTehranToday(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => getTehranTodayIso(),
    () => ""
  );
}
