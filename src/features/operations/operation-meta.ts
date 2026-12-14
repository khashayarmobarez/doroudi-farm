import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRightIcon,
  Flower2Icon,
  PackagePlusIcon,
  ScissorsIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "lucide-react";
import type { EventKind } from "@/lib/domain/types";

export interface OperationMeta {
  kind: EventKind;
  title: string;
  submitLabel: string;
  description: string;
  unit: "پیاز" | "شاخه";
  icon: LucideIcon;
  badgeClass: string;
}

export const OPERATION_META: Record<EventKind, OperationMeta> = {
  receive: {
    kind: "receive",
    title: "ورود پیاز به سردخانه",
    submitLabel: "ثبت ورود پیاز به سردخانه",
    description: "ثبت محموله جدید پیاز لیلیوم",
    unit: "پیاز",
    icon: PackagePlusIcon,
    badgeClass: "bg-stage-cold-storage-bg text-stage-cold-storage",
  },
  transfer: {
    kind: "transfer",
    title: "انتقال به گلخانه",
    submitLabel: "ثبت انتقال به گلخانه",
    description: "خروج پیاز از سردخانه و ارسال برای کاشت",
    unit: "پیاز",
    icon: ArrowLeftRightIcon,
    badgeClass: "bg-stage-cold-storage-bg text-stage-cold-storage",
  },
  plant: {
    kind: "plant",
    title: "ثبت کاشت",
    submitLabel: "ثبت کاشت",
    description: "کاشت پیاز از سری انتقال‌یافته",
    unit: "پیاز",
    icon: Flower2Icon,
    badgeClass: "bg-stage-greenhouse-bg text-stage-greenhouse",
  },
  harvest: {
    kind: "harvest",
    title: "ثبت برداشت",
    submitLabel: "ثبت برداشت",
    description: "برداشت شاخه گل از دسته کاشته‌شده",
    unit: "شاخه",
    icon: ScissorsIcon,
    badgeClass: "bg-stage-greenhouse-bg text-stage-greenhouse",
  },
  dispatch: {
    kind: "dispatch",
    title: "ارسال به مرکز پخش",
    submitLabel: "ثبت ارسال به مرکز پخش",
    description: "ارسال شاخه‌های آماده برای فروش",
    unit: "شاخه",
    icon: TruckIcon,
    badgeClass: "bg-stage-distribution-bg text-stage-distribution",
  },
  sale: {
    kind: "sale",
    title: "ثبت فروش",
    submitLabel: "ثبت فروش",
    description: "ثبت فاکتور نقدی یا اعتباری و پورسانت",
    unit: "شاخه",
    icon: ShoppingBagIcon,
    badgeClass: "bg-stage-sales-bg text-stage-sales",
  },
};
