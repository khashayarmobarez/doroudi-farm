"use client";

import { useMemo, useState } from "react";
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
import { useFarmEvents } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import { canAccessRoute, ROLE_LABELS } from "@/lib/auth/permissions";
import {
  getGreenhouseBatchSummaries,
  getOverdueReceivablesSummary,
} from "@/lib/domain/ledger";
import { formatPersianNumber } from "@/lib/format/persian";
import { cn } from "@/lib/utils";
import { ClimateWidget } from "./climate-widget";
import { NAV_GROUPS, NAV_ITEMS, isRouteActive } from "./nav-items";

interface NavBadgeInfo {
  count: number;
  label: string;
  tone: "overdue" | "pending";
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const { data: events = [] } = useFarmEvents();
  const todayIso = useTehranToday();

  const visibleItems = useMemo(
    () => NAV_ITEMS.filter((item) => canAccessRoute(user?.role, item.href)),
    [user?.role]
  );

  const groupedSections = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: visibleItems.filter((item) => item.group === group.key),
      })).filter((group) => group.items.length > 0),
    [visibleItems]
  );

  const navBadges = useMemo<Record<string, NavBadgeInfo>>(() => {
    const badges: Record<string, NavBadgeInfo> = {};
    if (events.length === 0) {
      return badges;
    }

    const { transferBatches } = getGreenhouseBatchSummaries(events);
    const awaitingPlantCount = transferBatches.filter(
      (b) => b.remainingQty > 0
    ).length;
    if (awaitingPlantCount > 0) {
      badges["/greenhouse"] = {
        count: awaitingPlantCount,
        label: `${formatPersianNumber(awaitingPlantCount)} سری در انتظار کاشت`,
        tone: "pending",
      };
    }

    if (todayIso) {
      const overdue = getOverdueReceivablesSummary(events, todayIso);
      if (overdue.count > 0) {
        badges["/sales"] = {
          count: overdue.count,
          label: `${formatPersianNumber(overdue.count)} فاکتور معوق`,
          tone: "overdue",
        };
      }
    }

    return badges;
  }, [events, todayIso]);

  const roleLabel = user ? ROLE_LABELS[user.role] : "مهمان";

  return (
    <aside
      aria-label="منوی اصلی دسکتاپ"
      className={cn(
        "sticky top-0 z-20 hidden h-dvh shrink-0 p-3 pe-0 transition-[width] duration-200 md:block",
        collapsed ? "w-[84px]" : "w-[268px]"
      )}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-background/85 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.14)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/75 dark:border-white/12 dark:shadow-[0_12px_32px_-8px_rgb(0_0_0/0.55)]">
        {/* Brand header & collapse toggle */}
      <div
        className={cn(
          "flex h-14 items-center border-b border-sidebar-border/80 px-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <Link href="/" className="flex min-w-0 items-center gap-2.5 text-start">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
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

      {/* Grouped navigation links with soft-tinted active rail */}
      <nav
        className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3"
        aria-label="بخش‌های سامانه"
      >
        <TooltipProvider>
          {groupedSections.map((section, sectionIndex) => (
            <div key={section.key} className="space-y-1">
              {!collapsed ? (
                <p className="px-3 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground/75 text-start">
                  {section.label}
                </p>
              ) : (
                sectionIndex > 0 && (
                  <Separator className="mx-auto my-2 w-8 bg-sidebar-border/80" />
                )
              )}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  const badge = navBadges[item.href];

                  const linkElement = (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-150",
                        collapsed ? "justify-center px-0" : "justify-between text-start",
                        active
                          ? "bg-primary/10 font-semibold text-primary dark:bg-primary/15"
                          : "font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
                      )}
                    >
                      {/* Start-edge accent rail on active item */}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2 start-0 w-[3px] rounded-e-full bg-primary shadow-[0_0_8px_rgb(114_76_160/0.45)]"
                        />
                      )}

                      <span className="flex min-w-0 items-center gap-3">
                        <item.icon
                          className={cn(
                            "size-4 shrink-0 transition-colors",
                            active
                              ? "text-primary"
                              : "text-muted-foreground group-hover:text-sidebar-foreground"
                          )}
                        />
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>

                      {/* Subtle count pill (expanded) or dot (collapsed) */}
                      {!collapsed && badge && (
                        <span
                          title={badge.label}
                          className={cn(
                            "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums",
                            badge.tone === "overdue"
                              ? "border-stage-overdue/30 bg-stage-overdue-bg text-stage-overdue"
                              : "border-stage-greenhouse/30 bg-stage-greenhouse-bg text-stage-greenhouse"
                          )}
                        >
                          {formatPersianNumber(badge.count)}
                        </span>
                      )}

                      {collapsed && badge && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute top-2 end-2 size-2 rounded-full ring-2 ring-sidebar",
                            badge.tone === "overdue"
                              ? "bg-stage-overdue"
                              : "bg-stage-greenhouse"
                          )}
                        />
                      )}
                    </Link>
                  );

                  if (!collapsed) {
                    return linkElement;
                  }

                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger render={linkElement} />
                      <TooltipContent side="left" className="text-xs">
                        <span>{item.label}</span>
                        {badge && (
                          <span className="ms-1.5 opacity-80 tabular-nums">
                            ({badge.label})
                          </span>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </TooltipProvider>
      </nav>

      {/* Climate Widget */}
      <div className="p-2.5">
        <ClimateWidget collapsed={collapsed} />
      </div>

      <Separator className="bg-sidebar-border/80" />

      {/* User profile & role badge */}
      <div
        className={cn(
          "flex items-center gap-2.5 p-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/15">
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
      </div>
    </aside>
  );
}
