"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangleIcon,
  ChevronLeftIcon,
  Flower2Icon,
  LayersIcon,
  ScissorsIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
import {
  EVENT_KIND_LABELS,
  getBatchTraceabilityTimeline,
  getGreenhouseBatchSummaries,
  getGreenhouseSummary,
} from "@/lib/domain/ledger";
import type { FarmEvent } from "@/lib/domain/types";
import { formatPersianNumber, isoToJalali } from "@/lib/format/persian";
import { getEventUnit, KIND_BADGE_CLASSES } from "./inventory-styles";
import { ResponsiveEventList } from "./ResponsiveEventList";

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function BatchTimelineContent({
  selectedBatch,
  timeline,
}: {
  selectedBatch: FarmEvent;
  timeline: FarmEvent[];
}) {
  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">
            {selectedBatch.model}
          </span>
          <Badge variant="outline" className={KIND_BADGE_CLASSES[selectedBatch.kind]}>
            {EVENT_KIND_LABELS[selectedBatch.kind]}
          </Badge>
        </div>
        <p className="mt-1 text-muted-foreground tabular-nums">
          شناسه سری: #{selectedBatch.seq ?? selectedBatch.id} • تاریخ ثبت:{" "}
          {isoToJalali(selectedBatch.day)}
        </p>
      </div>

      <div className="space-y-2.5">
        {timeline.map((ev, index) => (
          <div
            key={ev.id}
            className={`relative rounded-xl border p-3 text-start transition-colors ${
              ev.id === selectedBatch.id
                ? "border-primary/50 bg-primary/5"
                : "border-border bg-card"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-bold tabular-nums text-foreground">
                  {formatPersianNumber(index + 1)}
                </span>
                <Badge
                  variant="outline"
                  className={KIND_BADGE_CLASSES[ev.kind]}
                >
                  {EVENT_KIND_LABELS[ev.kind]}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {isoToJalali(ev.day)}
              </span>
            </div>

            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-xs text-muted-foreground tabular-nums">
                سری #{ev.seq ?? ev.id}
              </span>
              <span className="text-sm font-bold tabular-nums text-foreground">
                {formatPersianNumber(ev.qty)} {getEventUnit(ev.kind)}
              </span>
            </div>

            {ev.note && (
              <p className="mt-1.5 text-xs text-muted-foreground">{ev.note}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GreenhouseView() {
  const { data: events = [], isLoading, isError, error } = useFarmEvents();
  const isMobile = useIsMobileViewport();
  const [selectedBatch, setSelectedBatch] = useState<FarmEvent | null>(null);

  const summary = useMemo(() => getGreenhouseSummary(events), [events]);
  const { transferBatches, plantBatches } = useMemo(
    () => getGreenhouseBatchSummaries(events),
    [events]
  );

  const awaitingBatches = useMemo(
    () => transferBatches.filter((b) => b.remainingQty > 0),
    [transferBatches]
  );

  const timeline = useMemo(() => {
    if (!selectedBatch) {
      return [];
    }
    return getBatchTraceabilityTimeline(events, selectedBatch.id);
  }, [events, selectedBatch]);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert className="border-stage-overdue/40 bg-stage-overdue-bg text-start text-stage-overdue">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>خطا در دریافت اطلاعات گلخانه</AlertTitle>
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
          <h2 className="text-xl font-bold text-foreground">مدیریت گلخانه</h2>
          <Badge
            variant="outline"
            className="border-stage-greenhouse/40 bg-stage-greenhouse-bg text-stage-greenhouse tabular-nums"
          >
            در انتظار کاشت: {formatPersianNumber(summary.totalAwaitingPlant)}{" "}
            پیاز
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <StageOperationButton kind="plant" label="ثبت کاشت" />
          <StageOperationButton kind="harvest" label="ثبت برداشت" />
        </div>
      </div>

      {/* Cultivar Summary */}
      <Card className="border-border">
        <CardHeader className="pb-3 text-start">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <Flower2Icon className="size-4 text-stage-greenhouse" />
            <span>عملکرد گلخانه به تفکیک رقم</span>
          </CardTitle>
          <CardDescription className="text-xs">
            وضعیت پیازهای ورودی، کاشته‌شده و شاخه‌های برداشت‌شده
          </CardDescription>
        </CardHeader>

        <CardContent>
          {summary.byModel.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
              هنوز محموله‌ای به گلخانه منتقل نشده است.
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
                        className="border-stage-greenhouse/30 bg-stage-greenhouse-bg text-stage-greenhouse tabular-nums"
                      >
                        آماده ارسال: {formatPersianNumber(row.readyToDispatch)}{" "}
                        شاخه
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        ورود پیاز:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.enteredBulbs)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        در انتظار کاشت:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.awaitingPlant)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        کاشته‌شده:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.plantedBulbs)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-background px-2.5 py-1.5 tabular-nums">
                        برداشت شاخه:{" "}
                        <span className="font-semibold text-foreground">
                          {formatPersianNumber(row.harvestedStems)}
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
                      <TableHead className="text-start">ورود پیاز</TableHead>
                      <TableHead className="text-start">
                        در انتظار کاشت
                      </TableHead>
                      <TableHead className="text-start">
                        پیاز کاشته‌شده
                      </TableHead>
                      <TableHead className="text-start">برداشت شاخه</TableHead>
                      <TableHead className="text-start">آماده ارسال</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.byModel.map((row) => (
                      <TableRow key={row.model}>
                        <TableCell className="font-semibold">
                          {row.model}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.enteredBulbs)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.awaitingPlant)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.plantedBulbs)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatPersianNumber(row.harvestedStems)}
                        </TableCell>
                        <TableCell className="font-bold tabular-nums text-stage-greenhouse">
                          {formatPersianNumber(row.readyToDispatch)}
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

      {/* Active Batches Section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Transfer batches awaiting planting */}
        <Card className="border-border">
          <CardHeader className="pb-3 text-start">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <LayersIcon className="size-4 text-stage-cold-storage" />
              <span>سری‌های آماده کاشت</span>
            </CardTitle>
            <CardDescription className="text-xs">
              برای مشاهده تاریخچه زنجیره هر سری، روی آن ضربه بزنید
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {awaitingBatches.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
                همه سری‌های انتقالی کاشته شده‌اند.
              </div>
            ) : (
              awaitingBatches.map((batch) => (
                <button
                  key={batch.batchEvent.id}
                  type="button"
                  onClick={() => setSelectedBatch(batch.batchEvent)}
                  className="w-full rounded-xl border border-border bg-muted/20 p-3 text-start transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {batch.batchEvent.model}
                      </span>
                      <Badge variant="secondary" className="text-[11px] tabular-nums">
                        #{batch.batchEvent.seq ?? batch.batchEvent.id}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                      <span>{isoToJalali(batch.batchEvent.day)}</span>
                      <ChevronLeftIcon className="size-3.5" />
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-muted-foreground">
                        کاشته‌شده: {formatPersianNumber(batch.plantedQty)} از{" "}
                        {formatPersianNumber(batch.batchEvent.qty)} پیاز
                      </span>
                      <span className="font-semibold text-stage-greenhouse">
                        باقی‌مانده: {formatPersianNumber(batch.remainingQty)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-stage-greenhouse transition-all"
                        style={{ width: `${batch.progressPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Planted batches with harvest yield % */}
        <Card className="border-border">
          <CardHeader className="pb-3 text-start">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <ScissorsIcon className="size-4 text-stage-greenhouse" />
              <span>دسته‌های کاشته‌شده و راندمان برداشت</span>
            </CardTitle>
            <CardDescription className="text-xs">
              نسبت شاخه‌های برداشت‌شده به تعداد پیاز کاشته‌شده
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {plantBatches.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
                هنوز هیچ دسته‌ای کاشته نشده است.
              </div>
            ) : (
              plantBatches.map((batch) => (
                <button
                  key={batch.batchEvent.id}
                  type="button"
                  onClick={() => setSelectedBatch(batch.batchEvent)}
                  className="w-full rounded-xl border border-border bg-muted/20 p-3 text-start transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {batch.batchEvent.model}
                      </span>
                      <Badge variant="secondary" className="text-[11px] tabular-nums">
                        #{batch.batchEvent.seq ?? batch.batchEvent.id}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className="border-stage-greenhouse/40 bg-stage-greenhouse-bg text-stage-greenhouse tabular-nums"
                      >
                        راندمان {formatPersianNumber(batch.yieldPct)}٪
                      </Badge>
                      <ChevronLeftIcon className="size-3.5 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                    <span>
                      کاشت: {formatPersianNumber(batch.batchEvent.qty)} پیاز (
                      {isoToJalali(batch.batchEvent.day)})
                    </span>
                    <span className="font-semibold text-foreground">
                      برداشت: {formatPersianNumber(batch.harvestedStems)} شاخه
                    </span>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filtered Event History */}
      <ResponsiveEventList
        events={events}
        allowedKinds={["transfer", "plant", "harvest"]}
        title="تاریخچه عملیات گلخانه"
        description="انتقال‌های ورودی، کاشت‌ها و برداشت‌های ثبت‌شده"
        emptyMessage="هنوز رویدادی برای گلخانه ثبت نشده است."
      />

      {/* Batch Traceability Drawer (mobile) / Sheet (desktop) */}
      {isMobile ? (
        <Drawer
          open={Boolean(selectedBatch)}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedBatch(null);
            }
          }}
          showSwipeHandle
        >
          <DrawerContent className="max-h-[85dvh]">
            <DrawerHeader className="text-start">
              <DrawerTitle>ردیابی زنجیره دسته</DrawerTitle>
              <DrawerDescription>
                خط زمانی کامل از انتقال تا برداشت این دسته
              </DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto pb-4">
              {selectedBatch && (
                <BatchTimelineContent
                  selectedBatch={selectedBatch}
                  timeline={timeline}
                />
              )}
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Sheet
          open={Boolean(selectedBatch)}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedBatch(null);
            }
          }}
        >
          <SheetContent side="left" className="flex w-full flex-col sm:max-w-md">
            <SheetHeader className="border-b border-border text-start">
              <SheetTitle>ردیابی زنجیره دسته</SheetTitle>
              <SheetDescription>
                خط زمانی کامل از انتقال تا برداشت این دسته
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto">
              {selectedBatch && (
                <BatchTimelineContent
                  selectedBatch={selectedBatch}
                  timeline={timeline}
                />
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
