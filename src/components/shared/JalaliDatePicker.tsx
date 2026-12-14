"use client";

import { useMemo, useState } from "react";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  formatPersianNumber,
  getTehranTodayIso,
  isoToJalali,
  jalaliToIso,
  toAsciiDigits,
} from "@/lib/format/persian";

const PERSIAN_MONTH_NAMES = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

const PERSIAN_WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

interface JalaliParts {
  year: number;
  month: number;
  day: number;
}

function isoToJalaliParts(iso: string): JalaliParts {
  const formatted = toAsciiDigits(isoToJalali(iso, "numeric"));
  const match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(formatted);
  if (!match) {
    const todayFormatted = toAsciiDigits(
      isoToJalali(getTehranTodayIso(), "numeric")
    );
    const fallbackMatch = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(todayFormatted);
    if (!fallbackMatch) {
      return { year: 1405, month: 9, day: 23 };
    }
    return {
      year: Number.parseInt(fallbackMatch[1], 10),
      month: Number.parseInt(fallbackMatch[2], 10),
      day: Number.parseInt(fallbackMatch[3], 10),
    };
  }
  return {
    year: Number.parseInt(match[1], 10),
    month: Number.parseInt(match[2], 10),
    day: Number.parseInt(match[3], 10),
  };
}

function isJalaliLeap(year: number): boolean {
  const r = ((year % 33) + 33) % 33;
  return (
    r === 1 ||
    r === 5 ||
    r === 9 ||
    r === 13 ||
    r === 17 ||
    r === 22 ||
    r === 26 ||
    r === 30
  );
}

function getDaysInJalaliMonth(year: number, month: number): number {
  if (month <= 6) {
    return 31;
  }
  if (month <= 11) {
    return 30;
  }
  return isJalaliLeap(year) ? 30 : 29;
}

/**
 * Returns Saturday-first weekday index (0=Saturday .. 6=Friday) for an ISO YYYY-MM-DD date.
 */
function getPersianWeekdayIndex(iso: string): number {
  const [y, m, d] = iso.split("-").map((n) => Number.parseInt(n, 10));
  const jsDay = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay(); // 0=Sun..6=Sat
  return (jsDay + 1) % 7;
}

export interface JalaliDatePickerProps {
  value: string;
  onChange: (iso: string) => void;
  disableFuture?: boolean;
  minIso?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  ariaInvalid?: boolean;
}

export function JalaliDatePicker({
  value,
  onChange,
  disableFuture = false,
  minIso,
  id,
  placeholder = "۱۴۰۵/۰۹/۲۳",
  disabled = false,
  ariaInvalid = false,
}: JalaliDatePickerProps) {
  const todayIso = useMemo(() => getTehranTodayIso(), []);
  const effectiveIso = value || todayIso;

  const [open, setOpen] = useState(false);
  const [editingText, setEditingText] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const selectedParts = useMemo(
    () => isoToJalaliParts(effectiveIso),
    [effectiveIso]
  );
  const [viewYear, setViewYear] = useState(selectedParts.year);
  const [viewMonth, setViewMonth] = useState(selectedParts.month);

  const displayText =
    editingText !== null
      ? editingText
      : value
        ? isoToJalali(value, "numeric")
        : "";

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      const parts = isoToJalaliParts(effectiveIso);
      setViewYear(parts.year);
      setViewMonth(parts.month);
    }
  };

  const isIsoAllowed = (iso: string): boolean => {
    if (disableFuture && iso > todayIso) {
      return false;
    }
    if (minIso && iso < minIso) {
      return false;
    }
    return true;
  };

  const handleTextChange = (raw: string) => {
    setEditingText(raw);
    const trimmed = toAsciiDigits(raw).trim();
    if (!trimmed) {
      setInputError(null);
      return;
    }

    // Wait until user types a full YYYY/MM/DD or YYYY-MM-DD shape
    if (!/^\d{4}[/-]\d{1,2}[/-]\d{1,2}$/.test(trimmed)) {
      setInputError(null);
      return;
    }

    const iso = jalaliToIso(trimmed);
    if (!iso) {
      setInputError("تاریخ شمسی نامعتبر است.");
      return;
    }
    if (disableFuture && iso > todayIso) {
      setInputError("تاریخ نمی‌تواند در آینده باشد.");
      return;
    }
    if (minIso && iso < minIso) {
      setInputError("تاریخ از حداقل مجاز کمتر است.");
      return;
    }

    setInputError(null);
    onChange(iso);
  };

  const handleBlur = () => {
    if (editingText === null) {
      return;
    }
    const iso = jalaliToIso(editingText);
    setEditingText(null);
    setInputError(null);
    if (iso && isIsoAllowed(iso)) {
      onChange(iso);
    }
  };

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = useMemo(() => {
    const totalDays = getDaysInJalaliMonth(viewYear, viewMonth);
    const firstIso = jalaliToIso(
      `${viewYear}/${String(viewMonth).padStart(2, "0")}/01`
    );
    const leadingBlanks = firstIso ? getPersianWeekdayIndex(firstIso) : 0;

    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDays; day++) {
      const iso = jalaliToIso(
        `${viewYear}/${String(viewMonth).padStart(2, "0")}/${String(day).padStart(2, "0")}`
      );
      if (iso) {
        cells.push({ day, iso });
      }
    }
    return cells;
  }, [viewMonth, viewYear]);

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          dir="ltr"
          disabled={disabled}
          aria-invalid={ariaInvalid || Boolean(inputError)}
          value={displayText}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="min-h-[44px] flex-1 text-start tabular-nums"
        />

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={disabled}
                className="size-11 shrink-0"
                aria-label="انتخاب از تقویم شمسی"
              >
                <CalendarIcon className="size-4" />
              </Button>
            }
          />
          <PopoverContent align="end" className="w-72 p-3">
            <div className="mb-3 flex items-center justify-between gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={goPrevMonth}
                aria-label="ماه قبل"
              >
                <ChevronRightIcon className="size-4" />
              </Button>

              <span className="text-sm font-semibold text-foreground tabular-nums">
                {PERSIAN_MONTH_NAMES[viewMonth - 1]}{" "}
                {formatPersianNumber(viewYear).replace(/٬/g, "")}
              </span>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={goNextMonth}
                aria-label="ماه بعد"
              >
                <ChevronLeftIcon className="size-4" />
              </Button>
            </div>

            <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
              {PERSIAN_WEEKDAYS.map((wd) => (
                <span key={wd} className="py-1">
                  {wd}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) => {
                if (!cell) {
                  return <div key={`blank-${idx}`} className="h-9" />;
                }
                const allowed = isIsoAllowed(cell.iso);
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={!allowed}
                    onClick={() => {
                      onChange(cell.iso);
                      setEditingText(null);
                      setInputError(null);
                      setOpen(false);
                    }}
                    className={`flex h-9 w-full items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors ${
                      isSelected
                        ? "bg-primary text-primary-foreground font-bold"
                        : isToday
                          ? "border border-primary/50 text-primary hover:bg-primary/10"
                          : "text-foreground hover:bg-muted"
                    } disabled:pointer-events-none disabled:opacity-35`}
                  >
                    {formatPersianNumber(cell.day)}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!isIsoAllowed(todayIso)}
                onClick={() => {
                  onChange(todayIso);
                  setEditingText(null);
                  setInputError(null);
                  setOpen(false);
                }}
                className="h-8 text-xs text-primary"
              >
                امروز
              </Button>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {isoToJalali(todayIso, "short")}
              </span>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {inputError && (
        <p className="text-xs font-medium text-stage-overdue text-start">
          {inputError}
        </p>
      )}
    </div>
  );
}
