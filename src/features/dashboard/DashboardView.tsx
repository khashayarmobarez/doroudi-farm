"use client";

import { useId, useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  Flower2Icon,
  HistoryIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  TruckIcon,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { AnimatedPersianNumber } from "@/components/shared/AnimatedPersianNumber";
import { TiltCard } from "@/components/shared/TiltCard";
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
  getCultivarList,
  getDashboardSparklines,
  getDistributionBalance,
  getGreenhouseSummary,
  getOverdueReceivablesSummary,
  getPeriodSalesRevenue,
} from "@/lib/domain/ledger";
import type { EventKind, KpiSparklinePoint } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";
import { cn } from "@/lib/utils";
import { CommandCenterHero } from "./CommandCenterHero";
import { FarmPipeline3D } from "./FarmPipeline3D";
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
      <Skeleton className="h-44 w-full rounded-2xl sm:h-48" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-80 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function KpiSparkline({
  data,
  strokeColor,
  gradientId,
}: {
  data: KpiSparklinePoint[];
  strokeColor: string;
  gradientId: string;
}) {
  if (data.length === 0) {
    return null;
  }

  return (
    <div className="h-10 w-full min-w-0 pt-1" dir="ltr" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={strokeColor} stopOpacity={0.34} />
              <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={strokeColor}
            strokeWidth={1.75}
            fill={`url(#${gradientId})`}
            fillOpacity={1}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DashboardView() {
  const uid = useId().replace(/:/g, "");
  const { data: events = [], isLoading, isError, error } = useFarmEvents();
  const todayIso = useTehranToday();

  const summary = useMemo(() => {
    const cold = getColdStorageBalance(events);
    const greenhouse = getGreenhouseSummary(events);
    const distribution = getDistributionBalance(events);
    const cultivarCount = getCultivarList(events).length;
    const sales30dRevenue = todayIso
      ? getPeriodSalesRevenue(events, 30, todayIso)
      : 0;
    const overdue = todayIso
      ? getOverdueReceivablesSummary(events, todayIso)
      : { count: 0, totalAmount: 0 };
    const sparklines = todayIso
      ? getDashboardSparklines(events, 7, todayIso)
      : {
          coldStorage: [],
          greenhouse: [],
          distribution: [],
          salesRevenue: [],
        };
    const recent = events.slice(0, 5);

    return {
      cold,
      greenhouse,
      distribution,
      cultivarCount,
      sales30dRevenue,
      overdue,
      sparklines,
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
      key: "cold",
      href: "/cold-storage",
      title: "موجودی سردخانه",
      unit: "پیاز",
      rawValue: summary.cold.totalStock,
      icon: SnowflakeIcon,
      accentText: "text-stage-cold-storage",
      accentBg: "bg-stage-cold-storage-bg",
      strokeColor: "var(--stage-cold-storage)",
      sparkline: summary.sparklines.coldStorage,
    },
    {
      key: "greenhouse",
      href: "/greenhouse",
      title: "کاشت گلخانه",
      unit: "پیاز",
      rawValue: summary.greenhouse.totalPlantedBulbs,
      icon: Flower2Icon,
      accentText: "text-stage-greenhouse",
      accentBg: "bg-stage-greenhouse-bg",
      strokeColor: "var(--stage-greenhouse)",
      sparkline: summary.sparklines.greenhouse,
    },
    {
      key: "distribution",
      href: "/distribution",
      title: "موجودی مرکز پخش",
      unit: "شاخه",
      rawValue: summary.distribution.totalStock,
      icon: TruckIcon,
      accentText: "text-stage-distribution",
      accentBg: "bg-stage-distribution-bg",
      strokeColor: "var(--stage-distribution)",
      sparkline: summary.sparklines.distribution,
    },
    {
      key: "sales",
      href: "/sales",
      title: "فروش ۳۰ روز اخیر",
      unit: "تومان",
      rawValue: summary.sales30dRevenue,
      icon: ShoppingBagIcon,
      accentText: "text-stage-sales",
      accentBg: "bg-stage-sales-bg",
      strokeColor: "var(--stage-sales)",
      sparkline: summary.sparklines.salesRevenue,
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

      {/* 2. Luxury Command Center Hero with Live Climate Gauges */}
      <CommandCenterHero
        todayIso={todayIso}
        cultivarCount={summary.cultivarCount}
        overdueCount={summary.overdue.count}
        overdueAmount={summary.overdue.totalAmount}
      />

      {/* 3. Isometric 3D Supply-Chain Digital Twin Pipeline */}
      <FarmPipeline3D
        coldStockBulbs={summary.cold.totalStock}
        coldTotalReceived={summary.cold.totalReceived}
        greenhousePlantedBulbs={summary.greenhouse.totalPlantedBulbs}
        greenhouseHarvestedStems={summary.greenhouse.totalHarvestedStems}
        distributionStockStems={summary.distribution.totalStock}
        distributionTotalDispatched={summary.distribution.totalDispatched}
        totalSoldStems={summary.distribution.totalSold}
        sales30dRevenue={summary.sales30dRevenue}
      />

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

      {/* 6. Animated KPI Metric Grid with 3D Tilt & 7-day Sparklines */}
      <section aria-label="شاخص‌های کلیدی عملکرد">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {kpis.map((kpi) => (
            <TiltCard key={kpi.key} className="h-full" maxTiltDeg={4}>
              <Link
                href={kpi.href}
                className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="flex h-full flex-col justify-between overflow-hidden border-border bg-card/95 transition-colors group-hover:border-primary/40">
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                    <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                      {kpi.title}
                    </CardTitle>
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                        kpi.accentBg,
                        kpi.accentText
                      )}
                    >
                      <kpi.icon className="size-4" />
                    </div>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between gap-2 text-start">
                    <div className="space-y-0.5">
                      <p className="text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                        <AnimatedPersianNumber value={kpi.rawValue} />
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          {kpi.unit}
                        </p>
                        <span className="text-[10px] text-muted-foreground/75 tabular-nums">
                          روند ۷ روزه
                        </span>
                      </div>
                    </div>

                    <KpiSparkline
                      data={kpi.sparkline}
                      strokeColor={kpi.strokeColor}
                      gradientId={`${uid}-spark-${kpi.key}`}
                    />
                  </CardContent>
                </Card>
              </Link>
            </TiltCard>
          ))}
        </div>
      </section>
    </div>
  );
}
