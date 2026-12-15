"use client";

import { useMemo } from "react";
import { AlertTriangleIcon, SnowflakeIcon } from "lucide-react";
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
import { getColdStorageBalance } from "@/lib/domain/ledger";
import { formatPersianNumber } from "@/lib/format/persian";
import { ResponsiveEventList } from "./ResponsiveEventList";

export function ColdStorageView() {
  const { data: events = [], isLoading, isError, error } = useFarmEvents();

  const summary = useMemo(() => getColdStorageBalance(events), [events]);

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
        <AlertTitle>خطا در دریافت اطلاعات سردخانه</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "خطای غیرمنتظره رخ داد."}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & RBAC Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-start">
          <h2 className="text-xl font-bold text-foreground">مدیریت سردخانه</h2>
          <Badge
            variant="outline"
            className="border-stage-cold-storage/40 bg-stage-cold-storage-bg text-stage-cold-storage tabular-nums"
          >
            موجودی کل: {formatPersianNumber(summary.totalStock)} پیاز
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <StageOperationButton kind="receive" label="ورود پیاز به سردخانه" />
          <StageOperationButton kind="transfer" label="انتقال به گلخانه" />
        </div>
      </div>

      {/* Cultivar Balance Summary */}
      <Card className="border-border">
        <CardHeader className="pb-3 text-start">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <SnowflakeIcon className="size-4 text-stage-cold-storage" />
            <span>موجودی پیاز به تفکیک رقم</span>
          </CardTitle>
          <CardDescription className="text-xs">
            خلاصه ورود، خروج و موجودی فعلی سردخانه
          </CardDescription>
        </CardHeader>

        <CardContent>
          {summary.byModel.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
              هنوز هیچ ورودی پیاز به سردخانه ثبت نشده است.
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
                        className="border-stage-cold-storage/30 bg-stage-cold-storage-bg text-stage-cold-storage tabular-nums"
                      >
                        موجودی: {formatPersianNumber(row.stock)} پیاز
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        ورودی:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.received)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        خروجی:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.transferred)}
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
                      <TableHead className="text-start">ورودی (پیاز)</TableHead>
                      <TableHead className="text-start">خروجی (پیاز)</TableHead>
                      <TableHead className="text-start">موجودی پیاز</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.byModel.map((row) => (
                      <TableRow key={row.model}>
                        <TableCell className="font-semibold">
                          {row.model}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.received)}
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                          {formatPersianNumber(row.transferred)}
                        </TableCell>
                        <TableCell className="font-bold tabular-nums text-stage-cold-storage">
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
        allowedKinds={["receive", "transfer"]}
        title="تاریخچه عملیات سردخانه"
        description="سوابق ورود پیاز و انتقال به گلخانه"
        emptyMessage="هنوز رویدادی برای سردخانه ثبت نشده است."
      />
    </div>
  );
}
