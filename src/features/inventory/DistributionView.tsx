"use client";

import { useMemo } from "react";
import { AlertTriangleIcon, TruckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import { StageOperationButton } from "@/features/operations/StageOperationButton";
import { useFarmEvents } from "@/hooks/useFarmData";
import { getDistributionBalance } from "@/lib/domain/ledger";
import { formatPersianNumber } from "@/lib/format/persian";
import { ResponsiveEventList } from "./ResponsiveEventList";

export function DistributionView() {
  const { data: events = [], isLoading, isError, error } = useFarmEvents();

  const summary = useMemo(() => getDistributionBalance(events), [events]);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert className="border-stage-overdue/40 bg-stage-overdue-bg text-start text-stage-overdue">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>خطا در دریافت اطلاعات توزیع</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "خطای غیرمنتظره رخ داد."}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & RBAC Action Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-start">
          <h2 className="text-xl font-bold text-foreground">مدیریت توزیع</h2>
          <Badge
            variant="outline"
            className="border-stage-distribution/40 bg-stage-distribution-bg text-stage-distribution tabular-nums"
          >
            موجودی کل: {formatPersianNumber(summary.totalStock)} شاخه
          </Badge>
        </div>

        <StageOperationButton kind="dispatch" label="ارسال به مرکز پخش" />
      </div>

      {/* Cultivar Summary */}
      <Card className="border-border">
        <CardHeader className="pb-3 text-start">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <TruckIcon className="size-4 text-stage-distribution" />
            <span>موجودی شاخه گل به تفکیک رقم</span>
          </CardTitle>
          <CardDescription className="text-xs">
            مقایسه شاخه‌های دریافتی، فروش‌رفته و موجودی فعلی در مرکز پخش
          </CardDescription>
        </CardHeader>

        <CardContent>
          {summary.byModel.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
              هنوز شاخه‌ای به مرکز پخش ارسال نشده است.
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="grid gap-2.5 md:hidden">
                {summary.byModel.map((row) => (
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
                        className="border-stage-distribution/30 bg-stage-distribution-bg text-stage-distribution tabular-nums"
                      >
                        موجودی: {formatPersianNumber(row.stock)} شاخه
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        دریافت:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.dispatched)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        فروش:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.sold)}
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
                      <TableHead className="text-start">رقم لیلیوم</TableHead>
                      <TableHead className="text-start">دریافت شاخه</TableHead>
                      <TableHead className="text-start">فروش شاخه</TableHead>
                      <TableHead className="text-start">موجودی شاخه</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.byModel.map((row) => (
                      <TableRow key={row.model}>
                        <TableCell className="font-semibold">
                          {row.model}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.dispatched)}
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                          {formatPersianNumber(row.sold)}
                        </TableCell>
                        <TableCell className="font-bold tabular-nums text-stage-distribution">
                          {formatPersianNumber(row.stock)}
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

      {/* Filtered Event History */}
      <ResponsiveEventList
        events={events}
        allowedKinds={["dispatch", "sale"]}
        title="تاریخچه عملیات مرکز پخش"
        description="ارسال‌های ورودی از گلخانه و فروش‌های خروجی"
        emptyMessage="هنوز رویدادی برای مرکز پخش ثبت نشده است."
      />
    </div>
  );
}
