"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table";
import {
  AlertTriangleIcon,
  ArrowUpDownIcon,
  BanknoteIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  SearchIcon,
  ShoppingBagIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SettleInvoiceDialog } from "@/features/operations/SettleInvoiceDialog";
import { StageOperationButton } from "@/features/operations/StageOperationButton";
import { WithdrawCommissionDialog } from "@/features/operations/WithdrawCommissionDialog";
import { useFarmEvents } from "@/hooks/useFarmData";
import { useTehranToday } from "@/hooks/useTehranToday";
import {
  canSettleInvoice,
  canWithdrawCommission,
} from "@/lib/auth/permissions";
import {
  calculateCommission,
  getCommissionStatus,
  getInvoiceStatus,
  getOverdueReceivablesSummary,
  getPaymentSummary,
  getSellerCommissionLedger,
  getSettledDay,
  isOverdue,
} from "@/lib/domain/ledger";
import type {
  CommissionStatus,
  FarmEvent,
  InvoiceStatus,
} from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";

type SalesFilter = "all" | "overdue" | "cash" | "credit";

const FILTER_OPTIONS: { value: SalesFilter; label: string }[] = [
  { value: "all", label: "همه فاکتورها" },
  { value: "overdue", label: "معوق" },
  { value: "cash", label: "نقدی" },
  { value: "credit", label: "اعتباری" },
];

const INVOICE_BADGE_MAP: Record<
  InvoiceStatus,
  { label: string; className: string }
> = {
  settled: {
    label: "تسویه‌شده",
    className:
      "border-stage-greenhouse/40 bg-stage-greenhouse-bg text-stage-greenhouse",
  },
  overdue: {
    label: "سررسید گذشته",
    className:
      "border-stage-overdue/40 bg-stage-overdue-bg text-stage-overdue",
  },
  pending: {
    label: "در انتظار تسویه",
    className:
      "border-stage-warning/40 bg-stage-warning-bg text-stage-warning",
  },
  no_due_date: {
    label: "سررسید نامشخص",
    className: "border-border bg-muted text-muted-foreground",
  },
};

const COMMISSION_BADGE_MAP: Record<
  CommissionStatus,
  { label: string; className: string }
> = {
  withdrawn: {
    label: "برداشت‌شده",
    className: "border-border bg-muted text-muted-foreground",
  },
  available: {
    label: "قابل برداشت",
    className: "border-stage-sales/40 bg-stage-sales-bg text-stage-sales",
  },
  pending_settlement: {
    label: "در انتظار تسویه",
    className:
      "border-stage-warning/40 bg-stage-warning-bg text-stage-warning",
  },
};

interface SalesTableMeta {
  todayIso: string;
  allowSettle: boolean;
  allowWithdraw: boolean;
  onOpenSettle: (ev: FarmEvent) => void;
  onOpenWithdraw: (ev: FarmEvent) => void;
}

const salesFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

const columnHelper = createColumnHelper<typeof salesFeatures, FarmEvent>();

const salesColumns = columnHelper.columns([
  columnHelper.accessor("customer", {
    header: "مشتری",
    cell: (info) => {
      const ev = info.row.original;
      return (
        <div className="space-y-0.5 text-start">
          <p className="font-semibold text-foreground">{ev.customer ?? "—"}</p>
          <p className="text-[11px] text-muted-foreground">
            {ev.customer_type === "broker" ? "واسطه (۱۰٪)" : "مشتری نهایی (۱۵٪)"}
          </p>
        </div>
      );
    },
  }),
  columnHelper.accessor("model", {
    header: "رقم / تعداد",
    cell: (info) => {
      const ev = info.row.original;
      return (
        <div className="space-y-0.5 text-start">
          <p className="font-medium text-foreground">{ev.model}</p>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {formatPersianNumber(ev.qty)} شاخه •{" "}
            {formatToman(ev.price ?? 0)}
          </p>
        </div>
      );
    },
  }),
  columnHelper.display({
    id: "totalAmount",
    header: "مبلغ کل",
    enableSorting: false,
    cell: (info) => {
      const ev = info.row.original;
      return (
        <span className="font-bold tabular-nums text-foreground">
          {formatToman(ev.qty * (ev.price ?? 0))}
        </span>
      );
    },
  }),
  columnHelper.accessor("payment", {
    header: "پرداخت / چک",
    cell: (info) => {
      const ev = info.row.original;
      const chequeLabel =
        ev.payment !== "credit"
          ? "—"
          : ev.cheque === "yes"
            ? "چک: دریافت شد"
            : "چک: دریافت نشد";
      return (
        <div className="space-y-0.5 text-start">
          <span className="text-xs font-medium text-foreground">
            {ev.payment === "cash" ? "نقدی" : "اعتباری"}
          </span>
          <p className="text-[11px] text-muted-foreground">{chequeLabel}</p>
        </div>
      );
    },
  }),
  columnHelper.accessor("day", {
    header: "وضعیت فاکتور",
    cell: (info) => {
      const ev = info.row.original;
      const meta = info.table.options.meta as SalesTableMeta | undefined;
      const todayIso = meta?.todayIso ?? "";
      const status = getInvoiceStatus(ev, todayIso);
      const badge = INVOICE_BADGE_MAP[status];
      const settledDay = getSettledDay(ev);
      const dateLabel = settledDay
        ? `تسویه: ${isoToJalali(settledDay)}`
        : ev.due_day
          ? `سررسید: ${isoToJalali(ev.due_day)}`
          : `فروش: ${isoToJalali(ev.day)}`;

      return (
        <div className="space-y-1 text-start">
          <Badge variant="outline" className={badge.className}>
            {badge.label}
          </Badge>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {dateLabel}
          </p>
        </div>
      );
    },
  }),
  columnHelper.accessor("seller", {
    header: "فروشنده / پورسانت",
    cell: (info) => {
      const ev = info.row.original;
      const commStatus = getCommissionStatus(ev);
      const badge = COMMISSION_BADGE_MAP[commStatus];
      const commission = calculateCommission(
        ev.qty,
        ev.price ?? 0,
        ev.customer_type
      );

      return (
        <div className="space-y-1 text-start">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-foreground">
              {ev.seller ?? "—"}
            </span>
            <Badge variant="outline" className={`text-[10px] ${badge.className}`}>
              {badge.label}
            </Badge>
          </div>
          <p className="text-[11px] tabular-nums text-stage-sales">
            {formatToman(commission)}
          </p>
        </div>
      );
    },
  }),
  columnHelper.display({
    id: "actions",
    header: "عملیات",
    enableSorting: false,
    cell: (info) => {
      const ev = info.row.original;
      const meta = info.table.options.meta as SalesTableMeta | undefined;
      const showSettle =
        Boolean(meta?.allowSettle) &&
        ev.payment === "credit" &&
        !getSettledDay(ev);
      const showWithdraw =
        Boolean(meta?.allowWithdraw) &&
        getCommissionStatus(ev) === "available";

      if (!showSettle && !showWithdraw) {
        return <span className="text-xs text-muted-foreground">—</span>;
      }

      return (
        <div className="flex items-center gap-1.5">
          {showSettle && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => meta?.onOpenSettle(ev)}
              className="h-9 gap-1 text-xs"
            >
              <CheckCircle2Icon className="size-3.5" />
              <span>ثبت تسویه</span>
            </Button>
          )}
          {showWithdraw && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => meta?.onOpenWithdraw(ev)}
              className="h-9 gap-1 text-xs"
            >
              <WalletIcon className="size-3.5" />
              <span>ثبت برداشت</span>
            </Button>
          )}
        </div>
      );
    },
  }),
]);

export function SalesView() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const todayIso = useTehranToday();
  const { data: events = [], isLoading, isError, error } = useFarmEvents();

  const [searchQuery, setSearchQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [settleTarget, setSettleTarget] = useState<FarmEvent | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<FarmEvent | null>(null);

  const rawFilter = searchParams.get("filter");
  const activeFilter: SalesFilter =
    rawFilter === "overdue" || rawFilter === "cash" || rawFilter === "credit"
      ? rawFilter
      : "all";

  const setFilter = (next: SalesFilter) => {
    if (next === "all") {
      router.replace("/sales");
    } else {
      router.replace(`/sales?filter=${next}`);
    }
  };

  const allowSettle = canSettleInvoice(user?.role);
  const allowWithdraw = canWithdrawCommission(user?.role);

  const saleEvents = useMemo(
    () => events.filter((ev) => ev.kind === "sale"),
    [events]
  );

  const overdueSummary = useMemo(
    () =>
      todayIso
        ? getOverdueReceivablesSummary(saleEvents, todayIso)
        : { count: 0, totalAmount: 0 },
    [saleEvents, todayIso]
  );

  const paymentSummary = useMemo(
    () => getPaymentSummary(saleEvents),
    [saleEvents]
  );

  const userRole = user?.role;
  const userName = user?.name;

  const commissionLedger = useMemo(() => {
    const sellerScope = userRole === "sales" ? userName : undefined;
    return getSellerCommissionLedger(saleEvents, sellerScope);
  }, [saleEvents, userName, userRole]);

  const filteredSales = useMemo(() => {
    let list = saleEvents;

    if (activeFilter === "overdue") {
      list = todayIso ? list.filter((ev) => isOverdue(ev, todayIso)) : [];
    } else if (activeFilter === "cash") {
      list = list.filter((ev) => ev.payment === "cash");
    } else if (activeFilter === "credit") {
      list = list.filter((ev) => ev.payment === "credit");
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (ev) =>
          ev.model.toLowerCase().includes(q) ||
          (ev.customer?.toLowerCase().includes(q) ?? false) ||
          (ev.seller?.toLowerCase().includes(q) ?? false) ||
          (ev.note?.toLowerCase().includes(q) ?? false)
      );
    }

    return list;
  }, [saleEvents, activeFilter, todayIso, searchQuery]);

  const tableMeta: SalesTableMeta = useMemo(
    () => ({
      todayIso,
      allowSettle,
      allowWithdraw,
      onOpenSettle: (ev) => setSettleTarget(ev),
      onOpenWithdraw: (ev) => setWithdrawTarget(ev),
    }),
    [todayIso, allowSettle, allowWithdraw]
  );

  const table = useTable({
    features: salesFeatures,
    columns: salesColumns,
    data: filteredSales,
    state: { sorting },
    onSortingChange: setSorting,
    meta: tableMeta as unknown as Record<string, unknown>,
  });

  if (isLoading || !todayIso) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert className="border-stage-overdue/40 bg-stage-overdue-bg text-start text-stage-overdue">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>خطا در دریافت اطلاعات فروش</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "خطای غیرمنتظره رخ داد."}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-start">
          <h2 className="text-xl font-bold text-foreground">مدیریت فروش</h2>
          <Badge
            variant="outline"
            className="border-stage-sales/40 bg-stage-sales-bg text-stage-sales tabular-nums"
          >
            {formatPersianNumber(saleEvents.length)} فاکتور ثبت‌شده
          </Badge>
        </div>

        <StageOperationButton kind="sale" label="ثبت فروش جدید" />
      </div>

      {/* Overdue Alert Banner */}
      {overdueSummary.count > 0 && (
        <Alert className="border-stage-overdue/40 bg-stage-overdue-bg p-4 text-start shadow-xs">
          <AlertTriangleIcon className="size-5 text-stage-overdue" />
          <div className="col-start-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <AlertTitle className="text-sm font-bold text-stage-overdue">
                مطالبات سررسید گذشته
              </AlertTitle>
              <AlertDescription className="text-xs font-medium text-foreground/90 tabular-nums">
                {formatPersianNumber(overdueSummary.count)} فاکتور اعتباری به
                مبلغ{" "}
                <span className="font-bold text-stage-overdue">
                  {formatToman(overdueSummary.totalAmount)}
                </span>{" "}
                در انتظار پیگیری و تسویه است.
              </AlertDescription>
            </div>

            <Button
              type="button"
              size="sm"
              variant={activeFilter === "overdue" ? "outline" : "default"}
              onClick={() =>
                setFilter(activeFilter === "overdue" ? "all" : "overdue")
              }
              className={
                activeFilter === "overdue"
                  ? "min-h-[44px] shrink-0"
                  : "min-h-[44px] shrink-0 bg-stage-overdue text-white hover:bg-stage-overdue/90"
              }
            >
              {activeFilter === "overdue"
                ? "نمایش همه فاکتورها"
                : "فیلتر فاکتورهای معوق"}
            </Button>
          </div>
        </Alert>
      )}

      {/* Cash vs. Credit Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="text-start">
              <CardTitle className="text-sm font-bold text-foreground">
                فروش نقدی
              </CardTitle>
              <CardDescription className="text-xs">
                تسویه‌شده در زمان ثبت
              </CardDescription>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-stage-greenhouse-bg text-stage-greenhouse">
              <BanknoteIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2 pt-2 text-start">
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[11px] text-muted-foreground">تعداد معاملات</p>
              <p className="text-sm font-bold tabular-nums text-foreground">
                {formatPersianNumber(paymentSummary.cash.count)}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[11px] text-muted-foreground">شاخه فروخته‌شده</p>
              <p className="text-sm font-bold tabular-nums text-foreground">
                {formatPersianNumber(paymentSummary.cash.stems)}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[11px] text-muted-foreground">مبلغ کل</p>
              <p className="truncate text-xs font-bold tabular-nums text-stage-greenhouse sm:text-sm">
                {formatToman(paymentSummary.cash.totalAmount)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="text-start">
              <CardTitle className="text-sm font-bold text-foreground">
                فروش اعتباری
              </CardTitle>
              <CardDescription className="text-xs">
                دارای تاریخ سررسید و پیگیری چک
              </CardDescription>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-stage-sales-bg text-stage-sales">
              <CreditCardIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2 pt-2 text-start">
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[11px] text-muted-foreground">تعداد معاملات</p>
              <p className="text-sm font-bold tabular-nums text-foreground">
                {formatPersianNumber(paymentSummary.credit.count)}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[11px] text-muted-foreground">شاخه فروخته‌شده</p>
              <p className="text-sm font-bold tabular-nums text-foreground">
                {formatPersianNumber(paymentSummary.credit.stems)}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[11px] text-muted-foreground">مبلغ کل</p>
              <p className="truncate text-xs font-bold tabular-nums text-stage-sales sm:text-sm">
                {formatToman(paymentSummary.credit.totalAmount)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Seller Commission Ledger */}
      <Card className="border-border">
        <CardHeader className="pb-3 text-start">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <UsersIcon className="size-4 text-stage-sales" />
            <span>دفترچه پورسانت فروشندگان</span>
          </CardTitle>
          <CardDescription className="text-xs">
            {user?.role === "sales"
              ? "خلاصه وضعیت پورسانت فروش‌های ثبت‌شده شما"
              : "تفکیک پورسانت در انتظار تسویه، قابل برداشت و برداشت‌شده به ازای هر فروشنده"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {commissionLedger.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
              سابقه‌ای برای پورسانت ثبت نشده است.
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="grid gap-2.5 md:hidden">
                {commissionLedger.map((row) => (
                  <div
                    key={row.seller}
                    className="rounded-xl border border-border bg-muted/20 p-3 text-start"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {row.seller}
                      </span>
                      <Badge variant="secondary" className="text-[11px] tabular-nums">
                        {formatPersianNumber(row.salesCount)} فروش
                      </Badge>
                    </div>
                    <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-xs">
                      <div className="rounded-lg bg-background p-2">
                        <p className="text-[10px] text-muted-foreground">
                          در انتظار تسویه
                        </p>
                        <p className="font-semibold tabular-nums text-stage-warning">
                          {formatPersianNumber(row.pendingSettlement)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-background p-2">
                        <p className="text-[10px] text-muted-foreground">
                          قابل برداشت
                        </p>
                        <p className="font-bold tabular-nums text-stage-sales">
                          {formatPersianNumber(row.availableToWithdraw)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-background p-2">
                        <p className="text-[10px] text-muted-foreground">
                          برداشت‌شده
                        </p>
                        <p className="font-semibold tabular-nums text-muted-foreground">
                          {formatPersianNumber(row.withdrawn)}
                        </p>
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
                      <TableHead className="text-start">فروشنده</TableHead>
                      <TableHead className="text-start">
                        در انتظار تسویه
                      </TableHead>
                      <TableHead className="text-start">قابل برداشت</TableHead>
                      <TableHead className="text-start">برداشت‌شده</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {commissionLedger.map((row) => (
                      <TableRow key={row.seller}>
                        <TableCell className="font-semibold">
                          {row.seller}
                        </TableCell>
                        <TableCell className="tabular-nums text-stage-warning">
                          {formatToman(row.pendingSettlement)}
                        </TableCell>
                        <TableCell className="font-bold tabular-nums text-stage-sales">
                          {formatToman(row.availableToWithdraw)}
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                          {formatToman(row.withdrawn)}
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

      {/* Responsive Sales List */}
      <Card className="border-border">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-start">
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <ShoppingBagIcon className="size-4 text-stage-sales" />
                <span>فهرست فاکتورهای فروش</span>
              </CardTitle>
              <CardDescription className="text-xs">
                پیگیری وضعیت وصول فاکتورها و تسویه پورسانت
              </CardDescription>
            </div>

            <div
              className="inline-flex flex-wrap gap-1 rounded-lg border border-border bg-muted/40 p-1"
              role="group"
              aria-label="فیلتر نوع فاکتور"
            >
              {FILTER_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  size="sm"
                  variant={activeFilter === opt.value ? "default" : "ghost"}
                  onClick={() => setFilter(opt.value)}
                  className="min-h-[44px] px-3 text-xs sm:min-h-[36px]"
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="relative">
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در مشتری، رقم، فروشنده یا توضیحات..."
              className="min-h-[44px] ps-9 text-start"
            />
          </div>
        </CardHeader>

        <CardContent>
          {filteredSales.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/20 py-10 text-center text-sm text-muted-foreground">
              فاکتور فروشی مطابق این فیلتر یافت نشد.
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {filteredSales.map((ev) => {
                  const invStatus = getInvoiceStatus(ev, todayIso);
                  const invBadge = INVOICE_BADGE_MAP[invStatus];
                  const commStatus = getCommissionStatus(ev);
                  const commBadge = COMMISSION_BADGE_MAP[commStatus];
                  const total = ev.qty * (ev.price ?? 0);
                  const commission = calculateCommission(
                    ev.qty,
                    ev.price ?? 0,
                    ev.customer_type
                  );
                  const settledDay = getSettledDay(ev);
                  const showSettle =
                    allowSettle && ev.payment === "credit" && !settledDay;
                  const showWithdraw =
                    allowWithdraw && commStatus === "available";

                  return (
                    <div
                      key={ev.id}
                      className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5 text-start"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {ev.customer ?? "—"}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {ev.customer_type === "broker"
                              ? "واسطه (۱۰٪)"
                              : "مشتری نهایی (۱۵٪)"}{" "}
                            • {ev.model} ({formatPersianNumber(ev.qty)} شاخه)
                          </p>
                        </div>
                        <Badge variant="outline" className={invBadge.className}>
                          {invBadge.label}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-lg bg-background p-2.5 text-xs">
                        <div>
                          <span className="text-[11px] text-muted-foreground">
                            مبلغ کل:
                          </span>
                          <p className="font-bold tabular-nums text-foreground">
                            {formatToman(total)}
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground">
                            قیمت واحد:
                          </span>
                          <p className="font-medium tabular-nums text-foreground">
                            {formatToman(ev.price ?? 0)}
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground">
                            پرداخت:
                          </span>
                          <p className="font-medium text-foreground">
                            {ev.payment === "cash"
                              ? "نقدی"
                              : `اعتباری (${ev.cheque === "yes" ? "با چک" : "بدون چک"})`}
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground">
                            {settledDay
                              ? "تاریخ تسویه:"
                              : ev.due_day
                                ? "تاریخ سررسید:"
                                : "تاریخ فروش:"}
                          </span>
                          <p className="font-medium tabular-nums text-foreground">
                            {isoToJalali(settledDay ?? ev.due_day ?? ev.day)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted-foreground">فروشنده:</span>
                          <span className="font-semibold text-foreground">
                            {ev.seller ?? "—"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold tabular-nums text-stage-sales">
                            {formatToman(commission)}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${commBadge.className}`}
                          >
                            {commBadge.label}
                          </Badge>
                        </div>
                      </div>

                      {(showSettle || showWithdraw) && (
                        <div className="flex gap-2 border-t border-border/60 pt-2.5">
                          {showSettle && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setSettleTarget(ev)}
                              className="min-h-[44px] flex-1 gap-1.5 text-xs"
                            >
                              <CheckCircle2Icon className="size-4" />
                              <span>ثبت تسویه</span>
                            </Button>
                          )}
                          {showWithdraw && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setWithdrawTarget(ev)}
                              className="min-h-[44px] flex-1 gap-1.5 text-xs"
                            >
                              <WalletIcon className="size-4" />
                              <span>ثبت برداشت</span>
                            </Button>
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
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead key={header.id} className="text-start">
                            {header.isPlaceholder ? null : header.column.getCanSort() ? (
                              <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className="inline-flex items-center gap-1 font-medium hover:text-primary"
                              >
                                <table.FlexRender header={header} />
                                <ArrowUpDownIcon className="size-3.5 text-muted-foreground" />
                              </button>
                            ) : (
                              <table.FlexRender header={header} />
                            )}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getAllCells().map((cell) => (
                          <TableCell key={cell.id}>
                            <table.FlexRender cell={cell} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Settlement & Commission Withdrawal Dialogs */}
      <SettleInvoiceDialog
        saleEvent={settleTarget}
        open={Boolean(settleTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setSettleTarget(null);
          }
        }}
      />

      <WithdrawCommissionDialog
        saleEvent={withdrawTarget}
        open={Boolean(withdrawTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setWithdrawTarget(null);
          }
        }}
      />
    </div>
  );
}
