"use client";

import { useMemo } from "react";
import { Flower2Icon, SnowflakeIcon, ThermometerIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useClimateReadings } from "@/hooks/useFarmData";
import { formatPersianNumber } from "@/lib/format/persian";

interface ClimateWidgetProps {
  coldStorageTemp?: string | null;
  greenhouseTemp?: string | null;
  connected?: boolean;
  collapsed?: boolean;
}

export function ClimateWidget({
  coldStorageTemp,
  greenhouseTemp,
  connected,
  collapsed = false,
}: ClimateWidgetProps) {
  const { data: readings = [] } = useClimateReadings();

  const resolved = useMemo(() => {
    const latestCold = readings.find((r) => r.zone === "cold_storage");
    const latestGreenhouse = readings.find((r) => r.zone === "greenhouse");

    const isConnected =
      connected ?? (Boolean(latestCold) || Boolean(latestGreenhouse));

    const coldDisplay =
      coldStorageTemp ??
      (latestCold ? formatPersianNumber(latestCold.temperature_c) : "—");
    const greenhouseDisplay =
      greenhouseTemp ??
      (latestGreenhouse
        ? formatPersianNumber(latestGreenhouse.temperature_c)
        : "—");

    return { isConnected, coldDisplay, greenhouseDisplay };
  }, [readings, connected, coldStorageTemp, greenhouseTemp]);

  if (collapsed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-muted/40 p-2 text-muted-foreground">
                <ThermometerIcon className="size-4 text-primary" />
                <span className="text-[10px] font-medium tabular-nums" dir="ltr">
                  {resolved.coldDisplay} °C
                </span>
              </div>
            }
          />
          <TooltipContent side="left" className="text-xs">
            <div className="space-y-1">
              <p className="tabular-nums">سردخانه: {resolved.coldDisplay} °C</p>
              <p className="tabular-nums">
                گلخانه: {resolved.greenhouseDisplay} °C
              </p>
              {!resolved.isConnected && (
                <p className="text-muted-foreground">در انتظار اتصال حسگرها</p>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Card className="border-border bg-muted/30 shadow-none">
      <CardContent className="space-y-2.5 p-3">
        <div className="flex items-center justify-between text-xs font-medium text-foreground">
          <span className="flex items-center gap-1.5">
            <ThermometerIcon className="size-3.5 text-primary" />
            پایش اقلیم
          </span>
          <span
            className={`size-2 rounded-full ${
              resolved.isConnected
                ? "bg-emerald-500"
                : "bg-amber-500 animate-pulse"
            }`}
            aria-hidden="true"
          />
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between rounded-md bg-stage-cold-storage-bg px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 font-medium text-stage-cold-storage">
              <SnowflakeIcon className="size-3.5" />
              سردخانه:
            </span>
            <span
              className="font-semibold tabular-nums text-foreground"
              dir="ltr"
            >
              {resolved.coldDisplay} °C
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md bg-stage-greenhouse-bg px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 font-medium text-stage-greenhouse">
              <Flower2Icon className="size-3.5" />
              گلخانه:
            </span>
            <span
              className="font-semibold tabular-nums text-foreground"
              dir="ltr"
            >
              {resolved.greenhouseDisplay} °C
            </span>
          </div>
        </div>

        {!resolved.isConnected && (
          <p className="text-[11px] text-muted-foreground text-start">
            در انتظار اتصال حسگرها
          </p>
        )}
      </CardContent>
    </Card>
  );
}
