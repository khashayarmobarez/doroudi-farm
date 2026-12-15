"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  DropletsIcon,
  Flower2Icon,
  RadioIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";
import { useClimateReadings } from "@/hooks/useFarmData";
import type { ClimateReading } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  isoToJalali,
} from "@/lib/format/persian";
import { cn } from "@/lib/utils";

export interface CommandCenterHeroProps {
  todayIso: string;
  cultivarCount: number;
  overdueCount: number;
  overdueAmount: number;
  className?: string;
}

interface ClimateMiniWidgetProps {
  label: string;
  icon: typeof SnowflakeIcon;
  reading?: ClimateReading;
  iconWrapClass: string;
  targetRangeLabel: string;
}

function ClimateMiniWidget({
  label,
  icon: Icon,
  reading,
  iconWrapClass,
  targetRangeLabel,
}: ClimateMiniWidgetProps) {
  const isConnected = reading !== undefined && Number.isFinite(reading.temperature_c);

  const tempDisplay = isConnected
    ? formatPersianNumber(reading.temperature_c)
    : "—";

  const hasHumidity =
    isConnected &&
    reading.humidity_pct !== null &&
    reading.humidity_pct !== undefined;

  return (
    <div
      className="flex min-h-[44px] min-w-0 items-center justify-between gap-1.5 rounded-xl border border-white/20 px-2 py-2 shadow-sm backdrop-blur-md sm:gap-2 sm:px-3"
      style={{
        background:
          "linear-gradient(145deg, rgb(114 76 160 / 0.48), rgb(24 14 38 / 0.68))",
      }}
    >
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <div
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-lg sm:size-7",
            iconWrapClass
          )}
        >
          <Icon className="size-3.5" />
        </div>
        <div className="min-w-0 text-start">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[11px] font-semibold text-white">
              {label}
            </span>
            <span
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                isConnected
                  ? reading.alert_active
                    ? "bg-amber-400 motion-safe:animate-pulse"
                    : "bg-emerald-400"
                  : "bg-amber-400/85 motion-safe:animate-pulse"
              )}
              aria-hidden="true"
            />
          </div>
          <p className="flex items-center gap-1 truncate text-[10px] text-purple-100/75 tabular-nums">
            {hasHumidity ? (
              <>
                <DropletsIcon className="size-2.5 shrink-0 text-emerald-300" />
                <span>{formatPersianNumber(reading.humidity_pct!)}٪ رطوبت</span>
              </>
            ) : (
              <span>{targetRangeLabel}</span>
            )}
          </p>
        </div>
      </div>

      <span
        dir="ltr"
        className="shrink-0 text-sm font-bold tracking-tight text-white tabular-nums"
      >
        {tempDisplay} °C
      </span>
    </div>
  );
}

export function CommandCenterHero({
  todayIso,
  cultivarCount,
  overdueCount,
  overdueAmount,
  className,
}: CommandCenterHeroProps) {
  const { data: readings = [] } = useClimateReadings();

  const { latestCold, latestGreenhouse } = useMemo(() => {
    const cold = readings.find((r) => r.zone === "cold_storage");
    const greenhouse = readings.find((r) => r.zone === "greenhouse");
    return {
      latestCold: cold,
      latestGreenhouse: greenhouse,
    };
  }, [readings]);

  const hasOverdue = overdueCount > 0;

  return (
    <section
      aria-label="داشبورد مزرعه درودی"
      className={cn(
        "emerald-specular relative isolate overflow-hidden rounded-2xl border bg-[#724CA0] p-4 text-white shadow-sm sm:p-6",
        hasOverdue
          ? "border-amber-400/40"
          : "border-purple-200/30",
        className
      )}
    >
      {/* Background video: full-bleed on mobile, left-side showcase on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 md:inset-y-0 md:start-auto md:end-0 md:w-[58%] lg:w-[54%] overflow-hidden"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover object-[24%_58%] scale-[1.18] md:object-[14%_58%] md:scale-[1.14]"
        >
          <source
            src="/gemini_generated_video_for_dourodi_dashboard.mp4"
            type="video/mp4"
          />
        </video>

        {/* Mobile readability scrim over full-bleed video */}
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background: hasOverdue
              ? "linear-gradient(180deg, rgb(42 24 66 / 0.62) 0%, rgb(114 76 160 / 0.36) 46%, rgb(24 14 38 / 0.76) 100%)"
              : "linear-gradient(180deg, rgb(59 35 86 / 0.56) 0%, rgb(114 76 160 / 0.24) 48%, rgb(24 14 38 / 0.70) 100%)",
          }}
        />

        {/* Desktop seamless feather from #724CA0 card fill (start/right) into the video (end/left) */}
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(to left, #724CA0 0%, rgb(114 76 160 / 0.88) 18%, rgb(114 76 160 / 0.42) 38%, transparent 60%)",
          }}
        />
      </div>

      {/* Accent depth gradient on start side & overdue warning tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: hasOverdue
            ? "radial-gradient(circle at 82% 20%, rgb(244 63 94 / 0.24), transparent 48%), radial-gradient(circle at 20% 80%, rgb(245 158 11 / 0.16), transparent 45%), linear-gradient(to left, rgb(42 24 66 / 0.45) 0%, transparent 55%)"
            : "radial-gradient(circle at 85% 18%, rgb(167 139 250 / 0.24), transparent 48%), linear-gradient(to left, rgb(59 35 86 / 0.35) 0%, transparent 52%)",
        }}
      />

      {/* Subtle technical dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "radial-gradient(rgb(233 213 255 / 0.42) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative z-10 w-full space-y-4 text-start md:max-w-[64%] lg:max-w-[58%] xl:max-w-[56%]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-300/35 bg-[#2a1842]/75 px-3 py-1 text-xs font-semibold text-purple-100 backdrop-blur-md">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-purple-300 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-purple-300" />
            </span>
            <RadioIcon className="size-3.5 text-purple-200" />
            <span>در حال پایش</span>
          </div>

          {hasOverdue ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-950/70 px-3 py-1 text-xs font-medium text-rose-100 tabular-nums backdrop-blur-md">
              <AlertTriangleIcon className="size-3.5 text-rose-300" />
              <span>
                {formatPersianNumber(overdueCount)} فاکتور سررسید گذشته
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/25 bg-zinc-950/45 px-3 py-1 text-xs font-medium text-purple-100 backdrop-blur-md">
              <ShieldCheckIcon className="size-3.5 text-purple-200" />
              <span>سلامت زنجیره مطلوب</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-purple-200/85">
            <BrandLogo tone="on-dark" className="size-4 shrink-0 opacity-90" />
            <span className="tabular-nums">
              {isoToJalali(todayIso, "long")}
            </span>
            <span aria-hidden="true">•</span>
            <span className="tabular-nums">
              {formatPersianNumber(cultivarCount)} نوع فعال لیلیوم
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            داشبورد مزرعه درودی
          </h2>
          <p className="max-w-xl text-xs leading-relaxed text-purple-100/85 sm:text-sm">
            پایش یکپارچه زنجیره سردخانه تا فروش به همراه کنترل لحظه‌ای وضعیت
            اقلیم سالن‌ها و سلامت مالی فاکتورها.
          </p>
        </div>

        {/* Right-side compact climate mini-widgets + actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <ClimateMiniWidget
              label="سردخانه"
              icon={SnowflakeIcon}
              reading={latestCold}
              iconWrapClass="bg-sky-400/20 text-sky-200"
              targetRangeLabel="۱ تا ۴°C"
            />
            <ClimateMiniWidget
              label="گلخانه"
              icon={Flower2Icon}
              reading={latestGreenhouse}
              iconWrapClass="bg-emerald-400/20 text-emerald-200"
              targetRangeLabel="۱۸ تا ۲۴°C"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              render={<Link href="/reports" />}
              nativeButton={false}
              size="sm"
              className="min-h-[44px] gap-2 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-white/25"
            >
              <span>گزارش تحلیلی زنجیره</span>
              <ArrowLeftIcon className="size-3.5" />
            </Button>

            {hasOverdue && (
              <Button
                render={<Link href="/sales?filter=overdue" />}
                nativeButton={false}
                size="sm"
                className="min-h-[44px] gap-2 rounded-xl bg-rose-500/90 px-4 text-xs font-semibold text-white shadow-sm hover:bg-rose-500 tabular-nums"
              >
                <span>پیگیری {formatToman(overdueAmount)} معوق</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
