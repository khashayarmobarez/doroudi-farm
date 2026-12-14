"use client";

import { Flower2Icon, SnowflakeIcon, ThermometerIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ClimateWidgetProps {
  coldStorageTemp?: string | null;
  greenhouseTemp?: string | null;
  connected?: boolean;
  collapsed?: boolean;
}

export function ClimateWidget({
  coldStorageTemp = null,
  greenhouseTemp = null,
  connected = false,
  collapsed = false,
}: ClimateWidgetProps) {
  const coldDisplay = coldStorageTemp ?? "—";
  const greenhouseDisplay = greenhouseTemp ?? "—";

  if (collapsed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-muted/40 p-2 text-muted-foreground">
                <ThermometerIcon className="size-4 text-primary" />
                <span className="text-[10px] font-medium tabular-nums">— °C</span>
              </div>
            }
          />
          <TooltipContent side="left" className="text-xs">
            <div className="space-y-1">
              <p className="tabular-nums">سردخانه: {coldDisplay} °C</p>
              <p className="tabular-nums">گلخانه: {greenhouseDisplay} °C</p>
              {!connected && (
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
              connected ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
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
            <span className="font-semibold tabular-nums text-foreground" dir="ltr">
              {coldDisplay} °C
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md bg-stage-greenhouse-bg px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 font-medium text-stage-greenhouse">
              <Flower2Icon className="size-3.5" />
              گلخانه:
            </span>
            <span className="font-semibold tabular-nums text-foreground" dir="ltr">
              {greenhouseDisplay} °C
            </span>
          </div>
        </div>

        {!connected && (
          <p className="text-[11px] text-muted-foreground text-start">
            در انتظار اتصال حسگرها
          </p>
        )}
      </CardContent>
    </Card>
  );
}
