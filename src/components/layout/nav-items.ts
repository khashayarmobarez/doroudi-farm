import type { LucideIcon } from "lucide-react";
import {
  BarChart3Icon,
  Flower2Icon,
  LayoutDashboardIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  TruckIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  pageTitle: string;
  icon: LucideIcon;
  mobilePrimary?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "داشبورد",
    pageTitle: "داشبورد عملیات",
    icon: LayoutDashboardIcon,
    mobilePrimary: true,
  },
  {
    href: "/cold-storage",
    label: "سردخانه",
    pageTitle: "مدیریت سردخانه",
    icon: SnowflakeIcon,
    mobilePrimary: true,
  },
  {
    href: "/greenhouse",
    label: "گلخانه",
    pageTitle: "مدیریت گلخانه",
    icon: Flower2Icon,
    mobilePrimary: true,
  },
  {
    href: "/distribution",
    label: "توزیع",
    pageTitle: "توزیع و ارسال",
    icon: TruckIcon,
  },
  {
    href: "/sales",
    label: "فروش",
    pageTitle: "مدیریت فروش",
    icon: ShoppingBagIcon,
    mobilePrimary: true,
  },
  {
    href: "/reports",
    label: "گزارشات",
    pageTitle: "گزارشات و تحلیل",
    icon: BarChart3Icon,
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
