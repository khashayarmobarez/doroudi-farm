"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangleIcon,
  BanknoteIcon,
  CreditCardIcon,
  DownloadIcon,
  Flower2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/AuthProvider";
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
import {
  HarvestVsSalesChart,
  type ChartPeriod,
} from "@/features/dashboard/HarvestVsSalesChart";
import { ResponsiveEventList } from "@/features/inventory/ResponsiveEventList";
import { useFarmEvents } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import { canExportReports } from "@/lib/auth/permissions";
import {
  buildCsvReport,
  filterEventsByPeriod,
  getCultivarReportSummary,
  getPaymentSummary,
} from "@/lib/domain/ledger";
import { formatPersianNumber, formatToman } from "@/lib/format/persian";

const PERIOD_OPTIONS: { value: ChartPeriod; label: string }[] = [
  { value: 7, label: "۷ روز اخیر" },
  { value: 30, label: "۳۰ روز اخیر" },
  { value: 90, label: "۹۰ روز اخیر" },
];

export function ReportsView() {
  const { user } = useAuth();
  const todayIso = useTehranToday();
  const [period, setPeriod] = useState<ChartPeriod>(30);
  const { data: events = [], isLoading, isError, error } = useFarmEvents();

  const allowExport = canExportReports(user?.role);

  const periodEvents = useMemo(
    () => (todayIso ? filterEventsByPeriod(events, period, todayIso) : []),
    [events, period, todayIso]
  );

  const cultivarSummary = useMemo(
    () =>
      todayIso ? getCultivarReportSummary(events, period, todayIso) : [],
    [events, period, todayIso]
  );

  const paymentSummary = useMemo(
    () =>
      todayIso
        ? getPaymentSummary(events, period, todayIso)
        : {
            cash: { payment: "cash" as const, count: 0, stems: 0, totalAmount: 0 },
            credit: {
              payment: "credit" as const,
              count: 0,
              stems: 0,
              totalAmount: 0,
            },
          },
    [events, period, todayIso]
  );

  const handleDownloadCsv = () => {
    if (!todayIso) {
      return;
    }
    const csvContent = buildCsvReport(periodEvents, todayIso);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `doroudi-farm-${todayIso}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("فایل گزارش CSV با موفقیت آماده و دانلود شد.");
  };

  if (isLoading || !todayIso) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert className="border-stage-overdue/40 bg-stage-overdue-bg text-start text-stage-overdue">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>خطا در دریافت اطلاعات گزارش‌ها</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "خطای غیرمنتظره رخ داد."}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header, Period Selector & CSV Export */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-start">
          <h2 className="text-xl font-bold text-foreground">گزارشات و تحلیل</h2>
          <p className="text-xs text-muted-foreground">
            نمای تحلیلی برداشت، فروش، نوع پرداخت و خروجی اکسل
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
            role="group"
            aria-label="بازه زمانی گزارش"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={period === opt.value ? "default" : "ghost"}
                onClick={() => setPeriod(opt.value)}
                className="min-h-[44px] px-3 text-xs tabular-nums sm:min-h-[36px]"
              >
                {opt.label}
              </Button>
            ))}
          </div>

          {allowExport && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadCsv}
              className="min-h-[44px] gap-1.5"
            >
              <DownloadIcon className="size-4" />
              <span>دریافت فایل CSV</span>
            </Button>
          )}
        </div>
      </div>

      {/* Harvest vs. Sales Chart */}
      <HarvestVsSalesChart
        events={events}
        period={period}
        onPeriodChange={setPeriod}
      />

      {/* Payment Type Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="text-start">
              <CardTitle className="text-sm font-bold">
                فروش نقدی ({formatPersianNumber(period)} روز اخیر)
              </CardTitle>
              <CardDescription className="text-xs tabular-nums">
                {formatPersianNumber(paymentSummary.cash.count)} معامله
              </CardDescription>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-stage-greenhouse-bg text-stage-greenhouse">
              <BanknoteIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between gap-2 pt-2 text-start">
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatPersianNumber(paymentSummary.cash.stems)} شاخه
            </span>
            <span className="text-base font-bold tabular-nums text-stage-greenhouse">
              {formatToman(paymentSummary.cash.totalAmount)}
            </span>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="text-start">
              <CardTitle className="text-sm font-bold">
                فروش اعتباری ({formatPersianNumber(period)} روز اخیر)
              </CardTitle>
              <CardDescription className="text-xs tabular-nums">
                {formatPersianNumber(paymentSummary.credit.count)} معامله
              </CardDescription>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-stage-sales-bg text-stage-sales">
              <CreditCardIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between gap-2 pt-2 text-start">
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatPersianNumber(paymentSummary.credit.stems)} شاخه
            </span>
            <span className="text-base font-bold tabular-nums text-stage-sales">
              {formatToman(paymentSummary.credit.totalAmount)}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Cultivar Production & Sales Summary */}
      <Card className="border-border">
        <CardHeader className="pb-3 text-start">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <Flower2Icon className="size-4 text-primary" />
            <span>خلاصه تولید و فروش به تفکیک رقم</span>
          </CardTitle>
          <CardDescription className="text-xs tabular-nums">
            عملکرد ارقام در {formatPersianNumber(period)} روز اخیر
          </CardDescription>
        </CardHeader>

        <CardContent>
          {cultivarSummary.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
              در این بازه زمانی برداشتی یا فروشی ثبت نشده است.
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="grid gap-2.5 md:hidden">
                {cultivarSummary.map((row) => (
                  <div
                    key={row.model}
                    className="rounded-xl border border-border bg-muted/20 p-3 text-start"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {row.model}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-stage-sales/40 bg-stage-sales-bg text-stage-sales tabular-nums"
                      >
                        {formatToman(row.revenue)}
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        برداشت:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.harvestStems)} شاخه
                        </span>
                      </div>
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        فروش:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.soldStems)} شاخه
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-start">نوع لیلیوم</TableHead>
                      <TableHead className="text-start">
                        برداشت (شاخه)
                      </TableHead>
                      <TableHead className="text-start">فروش (شاخه)</TableHead>
                      <TableHead className="text-start">
                        درآمد کل (تومان)
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cultivarSummary.map((row) => (
                      <TableRow key={row.model}>
                        <TableCell className="font-semibold">
                          {row.model}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.harvestStems)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.soldStems)}
                        </TableCell>
                        <TableCell className="font-bold tabular-nums text-stage-sales">
                          {formatToman(row.revenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Full Searchable / Filterable Operations Log */}
      <ResponsiveEventList
        events={periodEvents}
        title="گزارش کامل عملیات"
        description={`تمامی رویدادهای ثبت‌شده در ${formatPersianNumber(period)} روز اخیر`}
        emptyMessage="در این بازه زمانی رویدادی ثبت نشده است."
      />
    </div>
  );
}
