import type { EventKind } from "@/lib/domain/types";

export const KIND_BADGE_CLASSES: Record<EventKind, string> = {
  receive:
    "border-stage-cold-storage/30 bg-stage-cold-storage-bg text-stage-cold-storage",
  transfer:
    "border-stage-cold-storage/30 bg-stage-cold-storage-bg text-stage-cold-storage",
  plant:
    "border-stage-greenhouse/30 bg-stage-greenhouse-bg text-stage-greenhouse",
  harvest:
    "border-stage-greenhouse/30 bg-stage-greenhouse-bg text-stage-greenhouse",
  dispatch:
    "border-stage-distribution/30 bg-stage-distribution-bg text-stage-distribution",
  sale: "border-stage-sales/30 bg-stage-sales-bg text-stage-sales",
};

export function getEventUnit(kind: EventKind): "پیاز" | "شاخه" {
  if (kind === "receive" || kind === "transfer" || kind === "plant") {
    return "پیاز";
  }
  return "شاخه";
}
