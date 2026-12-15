import type { LucideIcon } from "lucide-react";
import {
  BarChart3Icon,
  Flower2Icon,
  LayoutDashboardIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  TruckIcon,
} from "lucide-react";

export type NavGroupKey = "overview" | "operations";

export interface NavGroupMeta {
  key: NavGroupKey;
  label: string;
}

export const NAV_GROUPS: NavGroupMeta[] = [
  { key: "overview", label: "پایش و کلان" },
  { key: "operations", label: "زنجیره عملیات" },
];

export interface NavItem {
  href: string;
  label: string;
  pageTitle: string;
  icon: LucideIcon;
  group: NavGroupKey;
  mobilePrimary?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "داشبورد",
    pageTitle: "داشبورد عملیات",
    icon: LayoutDashboardIcon,
    group: "overview",
    mobilePrimary: true,
  },
  {
    href: "/cold-storage",
    label: "سردخانه",
    pageTitle: "مدیریت سردخانه",
    icon: SnowflakeIcon,
    group: "operations",
    mobilePrimary: true,
  },
  {
    href: "/greenhouse",
    label: "گلخانه",
    pageTitle: "مدیریت گلخانه",
    icon: Flower2Icon,
    group: "operations",
    mobilePrimary: true,
  },
  {
    href: "/distribution",
    label: "توزیع",
    pageTitle: "توزیع و ارسال",
    icon: TruckIcon,
    group: "operations",
  },
  {
    href: "/sales",
    label: "فروش",
    pageTitle: "مدیریت فروش",
    icon: ShoppingBagIcon,
    group: "operations",
    mobilePrimary: true,
  },
  {
    href: "/reports",
    label: "گزارشات",
    pageTitle: "گزارشات و تحلیل",
    icon: BarChart3Icon,
    group: "overview",
  },
];

export function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getPageTitleByPath(pathname: string): string {
  const match = NAV_ITEMS.find((item) => isRouteActive(pathname, item.href));
  return match?.pageTitle ?? "مزرعه درودی";
}
