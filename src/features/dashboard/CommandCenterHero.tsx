"use client";

import { useId, useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  DropletsIcon,
  Flower2Icon,
  RadioIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  SproutIcon,
} from "lucide-react";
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

interface RadialClimateGaugeProps {
  label: string;
  icon: typeof SnowflakeIcon;
  reading?: ClimateReading;
  minRange: number;
  maxRange: number;
  strokeColor: string;
  glowColor: string;
  accentTextClass: string;
  targetRangeLabel: string;
}

function RadialClimateGauge({
  label,
  icon: Icon,
  reading,
  minRange,
  maxRange,
  strokeColor,
  glowColor,
  accentTextClass,
  targetRangeLabel,
}: RadialClimateGaugeProps) {
  const uid = useId().replace(/:/g, "");
  const isConnected = reading !== undefined && Number.isFinite(reading.temperature_c);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75; // 270-degree cockpit dial
  const trackLength = circumference * arcFraction;

  const clampedRatio = isConnected
    ? Math.min(
        1,
        Math.max(0.08, (reading.temperature_c - minRange) / (maxRange - minRange))
      )
    : 0;
  const fillLength = trackLength * clampedRatio;

  const tempDisplay = isConnected
    ? formatPersianNumber(reading.temperature_c)
    : "—";

  const humidityDisplay =
    isConnected &&
    reading.humidity_pct !== null &&
    reading.humidity_pct !== undefined
      ? `${formatPersianNumber(reading.humidity_pct)}٪ رطوبت`
      : targetRangeLabel;

  return (
    <div className="glass-card-dark flex flex-col items-center justify-between gap-2 rounded-2xl p-3 text-center shadow-md sm:p-3.5">
      <div className="flex w-full items-center justify-between gap-1.5 text-xs">
        <span className={cn("flex items-center gap-1.5 font-semibold", accentTextClass)}>
          <Icon className="size-3.5 shrink-0" />
          <span className="truncate">{label}</span>
        </span>
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            isConnected
              ? reading.alert_active
                ? "bg-amber-400 motion-safe:animate-pulse"
                : "bg-emerald-400"
              : "bg-amber-400/80 motion-safe:animate-pulse"
          )}
          aria-hidden="true"
        />
      </div>

      {/* 270-degree radial SVG climate dial */}
      <div className="relative flex size-24 items-center justify-center">
        <svg
          viewBox="0 0 92 92"
          className="size-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="2.5"
                floodColor={glowColor}
                floodOpacity="0.65"
              />
            </filter>
          </defs>

          <g transform="rotate(135 46 46)">
            {/* Background arc track */}
            <circle
              cx="46"
              cy="46"
              r={radius}
              fill="none"
              stroke="rgb(255 255 255 / 0.14)"
              strokeWidth="6"
              strokeDasharray={`${trackLength} ${circumference}`}
              strokeLinecap="round"
            />

            {/* Active sensor fill */}
            {isConnected && (
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth="6"
                strokeDasharray={`${fillLength} ${circumference}`}
                strokeLinecap="round"
                filter={`url(#${uid}-glow)`}
                className="transition-all duration-700 ease-out"
              />
            )}
          </g>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span
            dir="ltr"
            className="text-lg font-extrabold tracking-tight text-white tabular-nums"
          >
            {tempDisplay} °C
          </span>
          <span className="text-[10px] font-medium text-emerald-100/75 tabular-nums">
            {isConnected ? "متصل" : "آفلاین"}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 text-[11px] text-emerald-100/80 tabular-nums">
        {isConnected &&
          reading.humidity_pct !== null &&
          reading.humidity_pct !== undefined && (
            <DropletsIcon className="size-3 shrink-0 text-emerald-300" />
          )}
        <span className="truncate">{humidityDisplay}</span>
      </div>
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

  const { latestCold, latestGreenhouse, isSensorConnected } = useMemo(() => {
    const cold = readings.find((r) => r.zone === "cold_storage");
    const greenhouse = readings.find((r) => r.zone === "greenhouse");
    return {
      latestCold: cold,
      latestGreenhouse: greenhouse,
      isSensorConnected: Boolean(cold) || Boolean(greenhouse),
    };
  }, [readings]);

  const hasOverdue = overdueCount > 0;

  return (
    <section
      aria-label="مرکز کنترل عملیات مزرعه"
      className={cn(
        "emerald-specular relative isolate overflow-hidden rounded-2xl border p-4 text-white shadow-sm sm:p-6",
        hasOverdue
          ? "border-amber-400/35"
          : "border-emerald-400/25",
        className
      )}
      style={{
        backgroundImage: hasOverdue
          ? "radial-gradient(circle at 16% 18%, rgb(244 63 94 / 0.24), transparent 52%), radial-gradient(circle at 84% 80%, rgb(245 158 11 / 0.18), transparent 48%), linear-gradient(145deg, #022c22 0%, #064e3b 48%, #18181b 100%)"
          : "radial-gradient(circle at 18% 16%, rgb(16 185 129 / 0.30), transparent 52%), radial-gradient(circle at 86% 82%, rgb(56 189 248 / 0.16), transparent 46%), linear-gradient(145deg, #022c22 0%, #064e3b 48%, #09090b 100%)",
      }}
    >
      {/* Health-aware ambient aura */}
      <div
        aria-hidden="true"
        className="animate-botanical-glow pointer-events-none absolute -top-20 end-10 size-64 rounded-full blur-3xl"
        style={{
          background: hasOverdue
            ? "radial-gradient(circle, rgb(251 113 133 / 0.28), rgb(245 158 11 / 0.12) 55%, transparent 75%)"
            : "radial-gradient(circle, rgb(52 211 153 / 0.28), transparent 72%)",
        }}
      />

      {/* Subtle technical dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgb(167 243 208 / 0.35) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative z-10 grid gap-5 lg:grid-cols-12 lg:items-center">
        {/* Start side: Live Status Beacon, Headline & Operational Health */}
        <div className="space-y-4 text-start lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-950/70 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-md">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              <RadioIcon className="size-3.5 text-emerald-300" />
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
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-zinc-950/45 px-3 py-1 text-xs font-medium text-emerald-100 backdrop-blur-md">
                <ShieldCheckIcon className="size-3.5 text-emerald-300" />
                <span>سلامت زنجیره مطلوب</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-emerald-200/80">
              <SproutIcon className="size-4 shrink-0 text-emerald-300" />
              <span className="tabular-nums">
                {isoToJalali(todayIso, "long")}
              </span>
              <span aria-hidden="true">•</span>
              <span className="tabular-nums">
                {formatPersianNumber(cultivarCount)} رقم فعال لیلیوم
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            مرکز کنترل عملیات مزرعه 
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-emerald-100/80 sm:text-sm">
              پایش یکپارچه زنجیره سردخانه تا فروش به همراه کنترل لحظه‌ای وضعیت
              اقلیم سالن‌ها و سلامت مالی فاکتورها.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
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

        {/* End side: Dual Radial SVG Climate Gauges */}
        <div className="space-y-2 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <RadialClimateGauge
              label="سردخانه"
              icon={SnowflakeIcon}
              reading={latestCold}
              minRange={-2}
              maxRange={12}
              strokeColor="#38bdf8"
              glowColor="#38bdf8"
              accentTextClass="text-sky-200"
              targetRangeLabel="بازه هدف: ۱ تا ۴°C"
            />
            <RadialClimateGauge
              label="گلخانه"
              icon={Flower2Icon}
              reading={latestGreenhouse}
              minRange={10}
              maxRange={34}
              strokeColor="#34d399"
              glowColor="#34d399"
              accentTextClass="text-emerald-200"
              targetRangeLabel="بازه هدف: ۱۸ تا ۲۴°C"
            />
          </div>

          {!isSensorConnected && (
            <p className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/45 px-3 py-1.5 text-[11px] font-medium text-amber-100/90 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-amber-400 motion-safe:animate-pulse" />
              <span>در انتظار اتصال حسگرها</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
