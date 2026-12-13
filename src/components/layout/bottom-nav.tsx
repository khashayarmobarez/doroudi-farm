"use client";

import { Link } from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboardIcon,
  RefrigeratorIcon,
  SunIcon,
  TruckIcon,
  PercentIcon,
  BarChart3Icon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BottomNavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

const navItems: BottomNavItem[] = [
  { href: "/", label: "داشبورد", icon: LayoutDashboardIcon },
  { href: "/cold-storage", label: "سردخانه", icon: RefrigeratorIcon },
  { href: "/greenhouse", label: "گلخانه", icon: SunIcon },
  { href: "/distribution", label: "توزيع", icon: TruckIcon },
  { href: "/sales", label: "فروش", icon: PercentIcon },
  { href: "/reports", label: "گزارشات", icon: BarChart3Icon },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 flex h-16 items-center justify-center border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-3 pb-2">
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl transition-colors"
            aria-current={isActive ? "page" : undefined}
          >
            <item.icon className={`size-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
            <span className={`text-[0.7rem] font-medium leading-none ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
