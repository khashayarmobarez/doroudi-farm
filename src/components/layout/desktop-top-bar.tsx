"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangleIcon,
  BellIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  PlusIcon,
  ShieldCheckIcon,
  ThermometerIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { OPERATION_META } from "@/features/operations/operation-meta";
import { useClimateReadings, useFarmEvents } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import { canAccessRoute, getAllowedOperations } from "@/lib/auth/permissions";
import { getOverdueReceivablesSummary } from "@/lib/domain/ledger";
import type { EventKind } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";
import { cn } from "@/lib/utils";
import { UserMenu } from "./user-menu";

interface DesktopTopBarProps {
  title: string;
  onOpenOperation: (kind?: EventKind) => void;
}

const ROUTE_PRIMARY_OPERATION: Record<string, EventKind | undefined> = {
  "/cold-storage": "receive",
  "/greenhouse": "plant",
  "/distribution": "dispatch",
  "/sales": "sale",
};

function resolvePrimaryOperation(
  pathname: string,
  allowedOps: EventKind[]
): EventKind | undefined {
  if (allowedOps.length === 0) {
    return undefined;
  }
  if (allowedOps.length === 1) {
    return allowedOps[0];
  }

  const matchedEntry = Object.entries(ROUTE_PRIMARY_OPERATION).find(([route]) =>
    pathname === route || pathname.startsWith(`${route}/`)
  );
  const routeKind = matchedEntry?.[1];
  if (routeKind && allowedOps.includes(routeKind)) {
    return routeKind;
  }
  return undefined;
}

export function DesktopTopBar({
  title,
  onOpenOperation,
}: DesktopTopBarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const todayIso = useTehranToday();
  const { data: events = [] } = useFarmEvents();
  const { data: climateReadings = [] } = useClimateReadings();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const allowedOps = useMemo(
    () => getAllowedOperations(user?.role),
    [user?.role]
  );

  const primaryKind = useMemo(
    () => resolvePrimaryOperation(pathname, allowedOps),
    [pathname, allowedOps]
  );

  const canViewSales = canAccessRoute(user?.role, "/sales");

  const { overdueSummary, climateAlerts, totalAlerts } = useMemo(() => {
    const overdue =
      canViewSales && todayIso && events.length > 0
        ? getOverdueReceivablesSummary(events, todayIso)
        : { count: 0, totalAmount: 0 };

    const activeClimateAlerts = climateReadings.filter((r) => r.alert_active);
    const total = (overdue.count > 0 ? 1 : 0) + activeClimateAlerts.length;

    return {
      overdueSummary: overdue,
      climateAlerts: activeClimateAlerts,
      totalAlerts: total,
    };
  }, [canViewSales, climateReadings, events, todayIso]);

  const isDashboard = pathname === "/";
  const primaryLabel = primaryKind
    ? OPERATION_META[primaryKind].title
    : "ثبت عملیات";

  return (
    <header className="sticky top-0 z-30 hidden h-15 shrink-0 items-center justify-between gap-4 border-b border-border/70 bg-background/85 px-6 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 md:flex">
      {/* Start: Breadcrumb / Title & Today Jalali Chip */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex min-w-0 items-center gap-1.5 text-start">
          {!isDashboard && (
            <>
              <Link
                href="/"
                className="shrink-0 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                مزرعه درودی
              </Link>
              <ChevronLeftIcon
                className="size-3.5 shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              />
            </>
          )}
          <h1 className="truncate text-base font-bold text-foreground">
            {title}
          </h1>
        </div>

        {todayIso && (
          <div className="hidden items-center gap-1.5 rounded-full border border-border/70 bg-muted/45 px-2.5 py-1 text-[11px] font-medium text-muted-foreground tabular-nums lg:inline-flex">
            <CalendarIcon className="size-3 shrink-0 text-primary" />
            <span>{isoToJalali(todayIso, "long")}</span>
          </div>
        )}
      </div>

      {/* End: Alert Bell, Contextual Split Action Button & User Menu */}
      <div className="flex shrink-0 items-center gap-2.5">
        <Popover open={alertsOpen} onOpenChange={setAlertsOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={
                  totalAlerts > 0
                    ? `اعلان‌ها (${formatPersianNumber(totalAlerts)} مورد فعال)`
                    : "اعلان‌ها"
                }
                className="relative size-10 rounded-xl border-border/80 bg-background/80"
              >
                <BellIcon className="size-4 text-muted-foreground" />
                {totalAlerts > 0 && (
                  <span className="absolute top-1.5 end-1.5 flex size-2.5">
                    <span className="absolute inline-flex size-full rounded-full bg-stage-overdue opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-stage-overdue ring-2 ring-background" />
                  </span>
                )}
              </Button>
            }
          />
          <PopoverContent align="end" className="w-80 p-3">
            <div className="space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-foreground">
                  وضعیت هشدارها و پیگیری‌ها
                </p>
                {totalAlerts > 0 && (
                  <Badge
                    variant="outline"
                    className="border-stage-overdue/30 bg-stage-overdue-bg text-[10px] text-stage-overdue tabular-nums"
                  >
                    {formatPersianNumber(totalAlerts)} مورد
                  </Badge>
                )}
              </div>

              {totalAlerts === 0 ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-muted/35 p-3">
                  <ShieldCheckIcon className="size-4 shrink-0 text-stage-greenhouse" />
                  <p className="text-xs text-muted-foreground">
                    همه شاخص‌ها و سررسیدها در وضعیت مطلوب است.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {overdueSummary.count > 0 && (
                    <div className="space-y-2 rounded-xl border border-stage-overdue/30 bg-stage-overdue-bg p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-stage-overdue" />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-bold text-stage-overdue">
                            {formatPersianNumber(overdueSummary.count)} فاکتور
                            سررسید گذشته
                          </p>
                          <p className="text-[11px] text-foreground/85 tabular-nums">
                            مجموع مطالبات:{" "}
                            {formatToman(overdueSummary.totalAmount)}
                          </p>
                        </div>
                      </div>
                      <Button
                        render={<Link href="/sales?filter=overdue" />}
                        nativeButton={false}
                        size="sm"
                        onClick={() => setAlertsOpen(false)}
                        className="min-h-[36px] w-full bg-stage-overdue text-xs text-white hover:bg-stage-overdue/90"
                      >
                        مشاهده و پیگیری در بخش فروش
                      </Button>
                    </div>
                  )}

                  {climateAlerts.map((reading) => (
                    <div
                      key={reading.id ?? reading.zone}
                      className="flex items-center justify-between gap-2 rounded-xl border border-stage-warning/30 bg-stage-warning-bg p-2.5 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-stage-warning">
                        <ThermometerIcon className="size-4 shrink-0" />
                        <span>
                          هشدار دمای{" "}
                          {reading.zone === "cold_storage"
                            ? "سردخانه"
                            : "گلخانه"}
                        </span>
                      </span>
                      <span
                        dir="ltr"
                        className="font-bold text-foreground tabular-nums"
                      >
                        {formatPersianNumber(reading.temperature_c)} °C
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        {allowedOps.length > 0 && (
          <div className="inline-flex items-center overflow-hidden rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Button
              type="button"
              onClick={() => onOpenOperation(primaryKind)}
              className="min-h-[40px] gap-1.5 rounded-none bg-transparent px-3.5 text-xs font-semibold text-primary-foreground shadow-none hover:bg-white/10"
            >
              <PlusIcon className="size-4 shrink-0" />
              <span>{primaryLabel}</span>
            </Button>

            {allowedOps.length > 1 && (
              <>
                <span
                  aria-hidden="true"
                  className="h-5 w-px bg-primary-foreground/25"
                />
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        aria-label="انتخاب سایر عملیات"
                        className="min-h-[40px] rounded-none bg-transparent px-2 text-primary-foreground shadow-none hover:bg-white/10"
                      >
                        <ChevronDownIcon className="size-4" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="text-start">
                        ثبت عملیات سریع
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {allowedOps.map((kind) => {
                        const meta = OPERATION_META[kind];
                        const Icon = meta.icon;
                        return (
                          <DropdownMenuItem
                            key={kind}
                            onClick={() => onOpenOperation(kind)}
                            className="flex min-h-[44px] cursor-pointer items-center gap-2.5 py-2 text-start"
                          >
                            <span
                              className={cn(
                                "flex size-7 shrink-0 items-center justify-center rounded-lg",
                                meta.badgeClass
                              )}
                            >
                              <Icon className="size-3.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-foreground">
                                {meta.title}
                              </span>
                              <span className="block truncate text-[10px] text-muted-foreground">
                                {meta.description}
                              </span>
                            </span>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        )}

        <UserMenu />
      </div>
    </header>
  );
}
