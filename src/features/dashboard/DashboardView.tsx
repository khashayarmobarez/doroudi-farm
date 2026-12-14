"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowLeftIcon,
  Flower2Icon,
  HistoryIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  TruckIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFarmEvents } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import {
  EVENT_KIND_LABELS,
  getColdStorageBalance,
  getDistributionBalance,
  getGreenhouseSummary,
  getOverdueReceivablesSummary,
  getPeriodSalesRevenue,
} from "@/lib/domain/ledger";
import type { EventKind } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";
import { HarvestVsSalesChart } from "./HarvestVsSalesChart";

const KIND_BADGE_CLASS: Record<EventKind, string> = {
  receive: "bg-stage-cold-storage-bg text-stage-cold-storage border-stage-cold-storage/30",
  transfer: "bg-stage-cold-storage-bg text-stage-cold-storage border-stage-cold-storage/30",
  plant: "bg-stage-greenhouse-bg text-stage-greenhouse border-stage-greenhouse/30",
  harvest: "bg-stage-greenhouse-bg text-stage-greenhouse border-stage-greenhouse/30",
  dispatch: "bg-stage-distribution-bg text-stage-distribution border-stage-distribution/30",
  sale: "bg-stage-sales-bg text-stage-sales border-stage-sales/30",
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="در حال بارگذاری داشبورد">
      <Skeleton className="h-20 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-80 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export function DashboardView() {
  const { data: events = [], isLoading, isError, error } = useFarmEvents();
  const todayIso = useTehranToday();

  const summary = useMemo(() => {
    const cold = getColdStorageBalance(events);
    const greenhouse = getGreenhouseSummary(events);
    const distribution = getDistributionBalance(events);
    const sales30dRevenue = todayIso
      ? getPeriodSalesRevenue(events, 30, todayIso)
      : 0;
    const overdue = todayIso
      ? getOverdueReceivablesSummary(events, todayIso)
      : { count: 0, totalAmount: 0 };
    const recent = events.slice(0, 5);

    return {
      cold,
      greenhouse,
      distribution,
      sales30dRevenue,
      overdue,
      recent,
    };
  }, [events, todayIso]);

  if (isLoading || !todayIso) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return (
      <Alert className="border-stage-overdue/40 bg-stage-overdue-bg text-start text-stage-overdue">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>خطا در دریافت اطلاعات داشبورد</AlertTitle>
        <AlertDescription className="text-stage-overdue/90">
          {error instanceof Error
            ? error.message
            : "امکان بارگذاری داده‌های عملیات وجود ندارد."}
        </AlertDescription>
      </Alert>
    );
  }

  const kpis = [
    {
      href: "/cold-storage",
      title: "موجودی سردخانه",
      unit: "پیاز",
      value: formatPersianNumber(summary.cold.totalStock),
      icon: SnowflakeIcon,
      accentText: "text-stage-cold-storage",
      accentBg: "bg-stage-cold-storage-bg",
    },
    {
      href: "/greenhouse",
      title: "کاشت گلخانه",
      unit: "پیاز",
      value: formatPersianNumber(summary.greenhouse.totalPlantedBulbs),
      icon: Flower2Icon,
      accentText: "text-stage-greenhouse",
      accentBg: "bg-stage-greenhouse-bg",
    },
    {
      href: "/distribution",
      title: "موجودی مرکز پخش",
      unit: "شاخه",
      value: formatPersianNumber(summary.distribution.totalStock),
      icon: TruckIcon,
      accentText: "text-stage-distribution",
      accentBg: "bg-stage-distribution-bg",
    },
    {
      href: "/sales",
      title: "فروش ۳۰ روز اخیر",
      unit: "تومان",
      value: formatPersianNumber(summary.sales30dRevenue),
      icon: ShoppingBagIcon,
      accentText: "text-stage-sales",
      accentBg: "bg-stage-sales-bg",
    },
  ];

  const pipelineStages = [
    {
      href: "/cold-storage",
      label: "سردخانه",
      primary: `${formatPersianNumber(summary.cold.totalStock)} پیاز`,
      secondary: `ورودی کل: ${formatPersianNumber(summary.cold.totalReceived)}`,
      icon: SnowflakeIcon,
      badgeClass: "bg-stage-cold-storage-bg text-stage-cold-storage",
    },
    {
      href: "/greenhouse",
      label: "گلخانه",
      primary: `${formatPersianNumber(summary.greenhouse.totalPlantedBulbs)} پیاز کاشته`,
      secondary: `برداشت: ${formatPersianNumber(summary.greenhouse.totalHarvestedStems)} شاخه`,
      icon: Flower2Icon,
      badgeClass: "bg-stage-greenhouse-bg text-stage-greenhouse",
    },
    {
      href: "/distribution",
      label: "مرکز پخش",
      primary: `${formatPersianNumber(summary.distribution.totalStock)} شاخه`,
      secondary: `ارسال کل: ${formatPersianNumber(summary.distribution.totalDispatched)}`,
      icon: TruckIcon,
      badgeClass: "bg-stage-distribution-bg text-stage-distribution",
    },
    {
      href: "/sales",
      label: "فروش",
      primary: `${formatPersianNumber(summary.distribution.totalSold)} شاخه`,
      secondary: formatToman(summary.sales30dRevenue),
      icon: ShoppingBagIcon,
      badgeClass: "bg-stage-sales-bg text-stage-sales",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Overdue Receivables Alert */}
      {summary.overdue.count > 0 && (
        <Alert className="border-stage-overdue/40 bg-stage-overdue-bg p-4 text-start shadow-xs">
          <AlertTriangleIcon className="size-5 text-stage-overdue" />
          <div className="col-start-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <AlertTitle className="text-sm font-bold text-stage-overdue">
                هشدار مطالبات سررسید گذشته
              </AlertTitle>
              <AlertDescription className="text-xs font-medium text-foreground/90 tabular-nums">
                {formatPersianNumber(summary.overdue.count)} فاکتور اعتباری به
                مبلغ کل{" "}
                <span className="font-bold text-stage-overdue">
                  {formatToman(summary.overdue.totalAmount)}
                </span>{" "}
                از سررسید گذشته است.
              </AlertDescription>
            </div>
            <Button
              render={<Link href="/sales?filter=overdue" />}
              nativeButton={false}
              size="sm"
              className="min-h-[44px] shrink-0 bg-stage-overdue text-white hover:bg-stage-overdue/90"
            >
              پیگیری فاکتورهای معوق
            </Button>
          </div>
        </Alert>
      )}

      {/* 2. KPI Metric Grid (2x2 mobile, 4-col desktop) */}
      <section aria-label="شاخص‌های کلیدی عملکرد">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {kpis.map((kpi) => (
            <Link key={kpi.href} href={kpi.href} className="group block">
              <Card className="h-full border-border transition-colors group-hover:border-primary/40">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                    {kpi.title}
                  </CardTitle>
                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${kpi.accentBg} ${kpi.accentText}`}
                  >
                    <kpi.icon className="size-4" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-0.5 text-start">
                  <p className="text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {kpi.unit}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Live Supply-Chain Pipeline */}
      <Card className="border-border">
        <CardHeader className="pb-3 text-start">
          <CardTitle className="text-base font-bold">
            زنجیره جریان محصول
          </CardTitle>
          <CardDescription className="text-xs">
            وضعیت لحظه‌ای موجودی و انتقال در ۴ مرحله تولید تا فروش
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
            {pipelineStages.map((stage, idx) => (
              <div
                key={stage.href}
                className="flex flex-1 flex-col items-center gap-2 md:flex-row"
              >
                <Link
                  href={stage.href}
                  className="flex w-full flex-1 items-center gap-3 rounded-xl border border-border bg-muted/25 p-3 text-start transition-colors hover:border-primary/40 hover:bg-muted/50"
                >
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${stage.badgeClass}`}
                  >
                    <stage.icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      {stage.label}
                    </p>
                    <p className="truncate text-sm font-bold tabular-nums text-foreground">
                      {stage.primary}
                    </p>
                    <p className="truncate text-[11px] tabular-nums text-muted-foreground">
                      {stage.secondary}
                    </p>
                  </div>
                </Link>

                {idx < pipelineStages.length - 1 && (
                  <div
                    className="flex shrink-0 items-center justify-center text-muted-foreground/60"
                    aria-hidden="true"
                  >
                    <ArrowDownIcon className="size-4 md:hidden" />
                    <ArrowLeftIcon className="hidden size-4 md:block" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 4. Harvest vs. Sales Chart */}
      <HarvestVsSalesChart events={events} />

      {/* 5. Recent Operations (last 5 events) */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div className="space-y-1 text-start">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <HistoryIcon className="size-4 text-primary" />
              <span>آخرین عملیات ثبت‌شده</span>
            </CardTitle>
            <CardDescription className="text-xs">
              ۵ رویداد اخیر در کل زنجیره عملیات
            </CardDescription>
          </div>
          <Button
            render={<Link href="/reports" />}
            nativeButton={false}
            variant="outline"
            size="sm"
            className="min-h-[44px] gap-1.5 text-xs"
          >
            <span>همه گزارش‌ها</span>
            <ArrowLeftIcon className="size-3.5" />
          </Button>
        </CardHeader>

        <CardContent>
          {summary.recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 py-10 text-center">
              <HistoryIcon className="size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-muted-foreground">
                هنوز هیچ عملیاتی ثبت نشده است.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile scannable cards */}
              <div className="space-y-2.5 md:hidden">
                {summary.recent.map((ev) => {
                  const totalSale =
                    ev.kind === "sale" && ev.price ? ev.qty * ev.price : null;
                  return (
                    <div
                      key={ev.id}
                      className="rounded-xl border border-border bg-muted/20 p-3 text-start"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className={KIND_BADGE_CLASS[ev.kind]}
                        >
                          {EVENT_KIND_LABELS[ev.kind]}
                        </Badge>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {isoToJalali(ev.day)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {ev.model}
                        </span>
                        <span className="text-sm font-bold tabular-nums text-foreground">
                          {formatPersianNumber(ev.qty)}{" "}
                          {ev.kind === "receive" ||
                          ev.kind === "transfer" ||
                          ev.kind === "plant"
                            ? "پیاز"
                            : "شاخه"}
                        </span>
                      </div>
                      {(ev.customer || totalSale !== null) && (
                        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="truncate">{ev.customer ?? ""}</span>
                          {totalSale !== null && (
                            <span className="font-semibold tabular-nums text-stage-sales">
                              {formatToman(totalSale)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-start">عملیات</TableHead>
                      <TableHead className="text-start">رقم</TableHead>
                      <TableHead className="text-start">تعداد</TableHead>
                      <TableHead className="text-start">تاریخ</TableHead>
                      <TableHead className="text-start">جزئیات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.recent.map((ev) => {
                      const unit =
                        ev.kind === "receive" ||
                        ev.kind === "transfer" ||
                        ev.kind === "plant"
                          ? "پیاز"
                          : "شاخه";
                      const detail =
                        ev.kind === "sale" && ev.customer
                          ? `${ev.customer}${ev.price ? ` — ${formatToman(ev.qty * ev.price)}` : ""}`
                          : (ev.note ?? "—");

                      return (
                        <TableRow key={ev.id}>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={KIND_BADGE_CLASS[ev.kind]}
                            >
                              {EVENT_KIND_LABELS[ev.kind]}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            {ev.model}
                          </TableCell>
                          <TableCell className="font-semibold tabular-nums">
                            {formatPersianNumber(ev.qty)} {unit}
                          </TableCell>
                          <TableCell className="tabular-nums text-muted-foreground">
                            {isoToJalali(ev.day)}
                          </TableCell>
                          <TableCell className="max-w-[260px] truncate text-xs text-muted-foreground tabular-nums">
                            {detail}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
