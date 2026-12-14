"use client";

import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  HistoryIcon,
  SearchIcon,
} from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EVENT_KIND_LABELS } from "@/lib/domain/ledger";
import type { EventKind, FarmEvent } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";
import { getEventUnit, KIND_BADGE_CLASSES } from "./inventory-styles";

interface ResponsiveEventListProps {
  events: FarmEvent[];
  allowedKinds?: EventKind[];
  title?: string;
  description?: string;
  emptyMessage?: string;
}

const columnHelper = createColumnHelper<FarmEvent>();

export function ResponsiveEventList({
  events,
  allowedKinds,
  title = "تاریخچه عملیات",
  description,
  emptyMessage = "رویدادی با فیلترهای انتخاب‌شده یافت نشد.",
}: ResponsiveEventListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [sorting, setSorting] = useState<SortingState>([]);

  const scopedEvents = useMemo(() => {
    let list = allowedKinds
      ? events.filter((ev) => allowedKinds.includes(ev.kind))
      : events;

    if (kindFilter !== "all") {
      list = list.filter((ev) => ev.kind === kindFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (ev) =>
          ev.model.toLowerCase().includes(q) ||
          (ev.customer?.toLowerCase().includes(q) ?? false) ||
          (ev.seller?.toLowerCase().includes(q) ?? false) ||
          (ev.note?.toLowerCase().includes(q) ?? false) ||
          (ev.batch !== null &&
            ev.batch !== undefined &&
            String(ev.batch).toLowerCase().includes(q))
      );
    }

    return list;
  }, [events, allowedKinds, kindFilter, searchQuery]);

  const filterKinds = useMemo(() => {
    if (allowedKinds && allowedKinds.length > 0) {
      return allowedKinds;
    }
    return Array.from(new Set(events.map((e) => e.kind)));
  }, [allowedKinds, events]);

  const columns = useMemo(
    () => [
      columnHelper.accessor("kind", {
        header: "عملیات",
        cell: (info) => {
          const kind = info.getValue();
          return (
            <Badge variant="outline" className={KIND_BADGE_CLASSES[kind]}>
              {EVENT_KIND_LABELS[kind]}
            </Badge>
          );
        },
      }),
      columnHelper.accessor("model", {
        header: "رقم",
        cell: (info) => (
          <span className="font-semibold text-foreground">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("qty", {
        header: "تعداد",
        cell: (info) => {
          const ev = info.row.original;
          return (
            <span className="font-semibold tabular-nums text-foreground">
              {formatPersianNumber(info.getValue())} {getEventUnit(ev.kind)}
            </span>
          );
        },
      }),
      columnHelper.accessor("day", {
        header: "تاریخ شمسی",
        cell: (info) => (
          <span className="tabular-nums text-muted-foreground">
            {isoToJalali(info.getValue())}
          </span>
        ),
      }),
      columnHelper.display({
        id: "details",
        header: "توضیحات / سری مرجع",
        cell: (info) => {
          const ev = info.row.original;
          const parts: string[] = [];
          if (ev.batch !== null && ev.batch !== undefined && ev.batch !== "") {
            parts.push(`سری مرجع: #${ev.batch}`);
          }
          if (ev.customer) {
            parts.push(
              `${ev.customer}${ev.price ? ` (${formatToman(ev.qty * ev.price)})` : ""}`
            );
          }
          if (ev.note) {
            parts.push(ev.note);
          }
          return (
            <span className="block max-w-[280px] truncate text-xs text-muted-foreground tabular-nums">
              {parts.length > 0 ? parts.join(" • ") : "—"}
            </span>
          );
        },
      }),
    ],
    []
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: scopedEvents,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Card className="border-border">
      <CardHeader className="space-y-3 pb-3">
        <div className="flex flex-col gap-1 text-start sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <HistoryIcon className="size-4 text-primary" />
              <span>{title}</span>
            </CardTitle>
            {description && (
              <CardDescription className="text-xs">{description}</CardDescription>
            )}
          </div>
          <Badge variant="secondary" className="w-fit text-xs tabular-nums">
            {formatPersianNumber(scopedEvents.length)} مورد
          </Badge>
        </div>

        {/* Search & Operation Type Filter */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در رقم، مشتری، یادداشت یا سری..."
              className="min-h-[44px] ps-9 text-start"
            />
          </div>

          {filterKinds.length > 1 && (
            <Select
              value={kindFilter}
              onValueChange={(val) => setKindFilter(val ?? "all")}
            >
              <SelectTrigger className="min-h-[44px] w-full sm:w-52 text-start">
                <SelectValue>
                  {kindFilter === "all"
                    ? "همه عملیات‌ها"
                    : (EVENT_KIND_LABELS[kindFilter as EventKind] ??
                      kindFilter)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="min-h-[40px]">
                  همه عملیات‌ها
                </SelectItem>
                {filterKinds.map((k) => (
                  <SelectItem key={k} value={k} className="min-h-[40px]">
                    {EVENT_KIND_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {scopedEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 py-10 text-center">
            <HistoryIcon className="size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-muted-foreground">
              {emptyMessage}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile (< 768px): Stacked expandable cards */}
            <div className="space-y-2.5 md:hidden">
              {scopedEvents.map((ev) => {
                const isExpanded = Boolean(expandedIds[ev.id]);
                const hasDetails = Boolean(
                  ev.note ||
                    (ev.batch !== null &&
                      ev.batch !== undefined &&
                      ev.batch !== "") ||
                    ev.customer ||
                    ev.seller
                );
                const unit = getEventUnit(ev.kind);

                return (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-border bg-muted/20 p-3 text-start"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className={KIND_BADGE_CLASSES[ev.kind]}
                      >
                        {EVENT_KIND_LABELS[ev.kind]}
                      </Badge>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {isoToJalali(ev.day)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {ev.model}
                      </span>
                      <span className="text-sm font-bold tabular-nums text-foreground">
                        {formatPersianNumber(ev.qty)} {unit}
                      </span>
                    </div>

                    {hasDetails && (
                      <div className="mt-2 border-t border-border/60 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpanded(ev.id)}
                          className="h-9 w-full justify-between px-1 text-xs text-muted-foreground"
                        >
                          <span>
                            {isExpanded ? "بستن جزئیات" : "مشاهده جزئیات"}
                          </span>
                          {isExpanded ? (
                            <ChevronUpIcon className="size-4" />
                          ) : (
                            <ChevronDownIcon className="size-4" />
                          )}
                        </Button>

                        {isExpanded && (
                          <div className="mt-1.5 space-y-1 rounded-lg bg-background p-2.5 text-xs text-muted-foreground">
                            {ev.seq && (
                              <p className="tabular-nums">
                                شماره ثبت: #{formatPersianNumber(ev.seq)}
                              </p>
                            )}
                            {ev.batch !== null &&
                              ev.batch !== undefined &&
                              ev.batch !== "" && (
                                <p className="tabular-nums">
                                  سری مرجع: #{String(ev.batch)}
                                </p>
                              )}
                            {ev.customer && (
                              <p>
                                مشتری:{" "}
                                <span className="font-medium text-foreground">
                                  {ev.customer}
                                </span>
                              </p>
                            )}
                            {ev.seller && (
                              <p>
                                فروشنده:{" "}
                                <span className="font-medium text-foreground">
                                  {ev.seller}
                                </span>
                              </p>
                            )}
                            {ev.price && (
                              <p className="tabular-nums">
                                مبلغ کل:{" "}
                                <span className="font-semibold text-stage-sales">
                                  {formatToman(ev.qty * ev.price)}
                                </span>
                              </p>
                            )}
                            {ev.note && (
                              <p className="text-foreground/90">
                                یادداشت: {ev.note}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop (>= 768px): @tanstack/react-table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id} className="text-start">
                          {header.isPlaceholder ? null : (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="inline-flex items-center gap-1 font-medium hover:text-primary"
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                            </button>
                          )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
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
  );
}
