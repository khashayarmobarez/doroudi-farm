"use client";

import { useMemo, useState } from "react";
import { BarChart3Icon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTehranToday } from "@/hooks/useTehranToday";
import { getHarvestVsSalesChartBuckets } from "@/lib/domain/ledger";
import type { FarmEvent, HarvestVsSalesBucket } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";

export type ChartPeriod = 7 | 30 | 90;

const PERIOD_OPTIONS: { value: ChartPeriod; label: string }[] = [
  { value: 7, label: "۷ روز" },
  { value: 30, label: "۳۰ روز" },
  { value: 90, label: "۹۰ روز" },
];

interface TooltipPayloadEntry {
  payload?: HarvestVsSalesBucket;
}

function PersianChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const bucket = payload[0]?.payload;
  if (!bucket) {
    return null;
  }

  return (
    <div className="min-w-[180px] space-y-1.5 rounded-xl border border-border bg-popover p-3 text-xs text-popover-foreground shadow-md">
      <p className="border-b border-border pb-1 font-semibold text-foreground tabular-nums">
        بازه از {isoToJalali(bucket.startDay, "short")}
      </p>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="size-2 rounded-full bg-stage-greenhouse" />
          برداشت:
        </span>
        <span className="font-semibold tabular-nums text-foreground">
          {formatPersianNumber(bucket.harvestStems)} شاخه
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="size-2 rounded-full bg-stage-sales" />
          فروش:
        </span>
        <span className="font-semibold tabular-nums text-foreground">
          {formatPersianNumber(bucket.soldStems)} شاخه
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-border pt-1">
        <span className="text-muted-foreground">درآمد:</span>
        <span className="font-bold tabular-nums text-stage-sales">
          {formatToman(bucket.revenueAmount)}
        </span>
      </div>
    </div>
  );
}

export function HarvestVsSalesChart({
  events,
  period: controlledPeriod,
  onPeriodChange,
}: {
  events: FarmEvent[];
  period?: ChartPeriod;
  onPeriodChange?: (period: ChartPeriod) => void;
}) {
  const [internalPeriod, setInternalPeriod] = useState<ChartPeriod>(30);
  const period = controlledPeriod ?? internalPeriod;
  const setPeriod = (next: ChartPeriod) => {
    if (onPeriodChange) {
      onPeriodChange(next);
    } else {
      setInternalPeriod(next);
    }
  };
  const todayIso = useTehranToday();

  const buckets = useMemo(
    () =>
      todayIso ? getHarvestVsSalesChartBuckets(events, period, todayIso) : [],
    [events, period, todayIso]
  );

  const hasActivity = buckets.some(
    (b) => b.harvestStems > 0 || b.soldStems > 0
  );

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-start">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <BarChart3Icon className="size-4 text-primary" />
            <span>مقایسه برداشت و فروش</span>
          </CardTitle>
          <CardDescription className="text-xs">
            تعداد شاخه‌های برداشت‌شده در برابر شاخه‌های فروخته‌شده
          </CardDescription>
        </div>

        <div
          className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
          role="group"
          aria-label="بازه زمانی نمودار"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.value;
            return (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={active ? "default" : "ghost"}
                onClick={() => setPeriod(opt.value)}
                className="min-h-[44px] px-3 text-xs tabular-nums sm:min-h-[36px]"
              >
                {opt.label}
              </Button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent>
        {!hasActivity ? (
          <div className="flex h-[240px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 text-center">
            <BarChart3Icon className="size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-muted-foreground">
              در این بازه زمانی هنوز برداشتی یا فروشی ثبت نشده است.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-stage-greenhouse" />
                <span className="text-muted-foreground">برداشت (شاخه)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-stage-sales" />
                <span className="text-muted-foreground">فروش (شاخه)</span>
              </div>
            </div>

            <div className="h-[260px] w-full min-w-0" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={buckets}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="jalaliLabel"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    className="fill-muted-foreground"
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                    tickFormatter={(val: number) => formatPersianNumber(val)}
                    className="fill-muted-foreground tabular-nums"
                  />
                  <Tooltip
                    content={<PersianChartTooltip />}
                    cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                  />
                  <Bar
                    dataKey="harvestStems"
                    name="برداشت"
                    fill="var(--stage-greenhouse)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="soldStems"
                    name="فروش"
                    fill="var(--stage-sales)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
