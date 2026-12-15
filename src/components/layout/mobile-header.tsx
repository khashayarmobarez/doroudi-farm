"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, ThermometerIcon } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useClimateReadings } from "@/hooks/useFarmData";
import { canAccessRoute, ROLE_LABELS } from "@/lib/auth/permissions";
import { formatPersianNumber } from "@/lib/format/persian";
import { cn } from "@/lib/utils";
import { ClimateWidget } from "./climate-widget";
import { NAV_ITEMS, isRouteActive } from "./nav-items";
import { UserMenu } from "./user-menu";

interface MobileHeaderProps {
  title: string;
  showClimatePill?: boolean;
}

export function MobileHeader({
  title,
  showClimatePill = true,
}: MobileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const { data: readings = [] } = useClimateReadings();

  const climateSummary = useMemo(() => {
    const cold = readings.find((r) => r.zone === "cold_storage");
    const greenhouse = readings.find((r) => r.zone === "greenhouse");
    const primary = cold ?? greenhouse;
    const tempDisplay =
      primary && Number.isFinite(primary.temperature_c)
        ? formatPersianNumber(primary.temperature_c)
        : "—";

    return {
      tempDisplay,
      cold,
      greenhouse,
      hasAlert: Boolean(cold?.alert_active || greenhouse?.alert_active),
    };
  }, [readings]);

  const visibleItems = NAV_ITEMS.filter((item) =>
    canAccessRoute(user?.role, item.href)
  );
  const roleLabel = user ? ROLE_LABELS[user.role] : "مهمان";

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden">
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="size-11 shrink-0"
              aria-label="باز کردن منو"
            >
              <MenuIcon className="size-5" />
            </Button>
          }
        />
        <SheetContent
          side="right"
          className="flex w-72 flex-col bg-sidebar p-0"
        >
          <SheetHeader className="border-b border-sidebar-border px-4 py-4 text-start">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BrandLogo tone="on-primary" className="size-6" />
              </div>
              <div className="min-w-0">
                <SheetTitle className="text-sm font-bold text-sidebar-foreground">
                  مزرعه درودی
                </SheetTitle>
                <SheetDescription className="text-[11px] font-medium tracking-wider text-muted-foreground">
                  DOROUDI FARM
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          <nav
            className="flex-1 space-y-1 overflow-y-auto p-3"
            aria-label="منوی موبایل"
          >
            {visibleItems.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  }`}
                >
                  <item.icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-3 pt-0">
            <ClimateWidget />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-2 p-3">
            <div className="min-w-0 text-start">
              <p className="truncate text-xs font-semibold text-foreground">
                {user?.name ?? "کاربر سیستم"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user?.email ?? ""}
              </p>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px]">
              {roleLabel}
            </Badge>
          </div>
        </SheetContent>
      </Sheet>

      <h1 className="min-w-0 flex-1 truncate text-start text-sm font-bold text-foreground">
        {title}
      </h1>

      {showClimatePill && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "min-h-[44px] shrink-0 gap-1.5 rounded-full px-2.5 text-xs",
                  climateSummary.hasAlert && "border-stage-warning/50 bg-stage-warning-bg/60"
                )}
                aria-label="وضعیت دمای سردخانه و گلخانه"
              >
                <ThermometerIcon
                  className={cn(
                    "size-3.5",
                    climateSummary.hasAlert ? "text-stage-warning" : "text-primary"
                  )}
                />
                <span className="tabular-nums text-foreground" dir="ltr">
                  {climateSummary.tempDisplay} °C
                </span>
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      climateSummary.cold
                        ? climateSummary.cold.alert_active
                          ? "bg-stage-overdue motion-safe:animate-pulse"
                          : "bg-sky-500"
                        : "bg-amber-400/75"
                    )}
                  />
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      climateSummary.greenhouse
                        ? climateSummary.greenhouse.alert_active
                          ? "bg-stage-overdue motion-safe:animate-pulse"
                          : "bg-emerald-500"
                        : "bg-amber-400/75"
                    )}
                  />
                </span>
              </Button>
            }
          />
          <PopoverContent align="end" className="w-64 p-2">
            <ClimateWidget />
          </PopoverContent>
        </Popover>
      )}

      <UserMenu compact />
    </header>
  );
}
