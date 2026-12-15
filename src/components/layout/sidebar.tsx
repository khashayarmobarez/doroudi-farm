"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  UserIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { canAccessRoute, ROLE_LABELS } from "@/lib/auth/permissions";
import { ClimateWidget } from "./climate-widget";
import { NAV_ITEMS, isRouteActive } from "./nav-items";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  const visibleItems = NAV_ITEMS.filter((item) =>
    canAccessRoute(user?.role, item.href)
  );
  const roleLabel = user ? ROLE_LABELS[user.role] : "مهمان";

  return (
    <aside
      aria-label="منوی اصلی دسکتاپ"
      className={`relative z-20 hidden md:flex md:flex-col shrink-0 border-e border-sidebar-border/80 bg-sidebar/88 backdrop-blur-md transition-[width] duration-200 ${
        collapsed ? "w-[72px]" : "w-64"
      }`}
    >
      {/* Brand header & collapse toggle */}
      <div
        className={`flex h-14 items-center border-b border-sidebar-border px-3 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!collapsed && (
          <Link href="/" className="flex min-w-0 items-center gap-2.5 text-start">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BrandLogo tone="on-primary" className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-sidebar-foreground">
                مزرعه درودی
              </p>
              <p className="truncate text-[10px] font-medium tracking-wider text-muted-foreground">
                DOROUDI FARM
              </p>
            </div>
          </Link>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "باز کردن منوی کناری" : "جمع کردن منوی کناری"}
          className="size-10 shrink-0 text-muted-foreground hover:text-foreground"
        >
          {collapsed ? (
            <PanelRightOpenIcon className="size-4" />
          ) : (
            <PanelRightCloseIcon className="size-4" />
          )}
        </Button>
      </div>

      {/* Navigation links filtered by role */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto p-2.5"
        aria-label="بخش‌های سامانه"
      >
        <TooltipProvider>
          {visibleItems.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const linkElement = (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  collapsed ? "justify-center px-0" : "text-start"
                } ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <item.icon className="size-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );

            if (!collapsed) {
              return linkElement;
            }

            return (
              <Tooltip key={item.href}>
                <TooltipTrigger render={linkElement} />
                <TooltipContent side="left">{item.label}</TooltipContent>
              </Tooltip>
            );
          })}
        </TooltipProvider>
      </nav>

      {/* Climate Widget */}
      <div className="p-2.5">
        <ClimateWidget collapsed={collapsed} />
      </div>

      <Separator className="bg-sidebar-border" />

      {/* User profile & role badge */}
      <div
        className={`flex items-center gap-2.5 p-3 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserIcon className="size-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0 text-start">
              <p className="truncate text-xs font-semibold text-sidebar-foreground">
                {user?.name ?? "کاربر سیستم"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user?.email ?? ""}
              </p>
            </div>
          )}
        </div>
        {!collapsed && (
          <Badge variant="secondary" className="shrink-0 text-[10px]">
            {roleLabel}
          </Badge>
        )}
      </div>
    </aside>
  );
}
