"use client";

import { SnowflakeIcon, SunIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ClimateWidgetProps {
  coldStorageTemp?: string | null;
  greenhouseTemp?: string | null;
  connected: boolean;
}

export function ClimateWidget({
  coldStorageTemp,
  greenhouseTemp,
  connected,
}: ClimateWidgetProps) {
  return (
    <Card className="flex flex-col gap-3 p-4">
      <CardHeader>
        <CardTitle className="text-sm font-medium">وضعيت Sensors</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        <div className="flex flex-col items-start gap-1 text-start">
          <span className="text-xs text-muted-foreground">سردخانه</span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-semibold tabular-nums text-foreground">
              {coldStorageTemp ?? "—"}
            </span>
            <span className="text-xs text-muted-foreground">°C</span>
          </div>
          <Badge variant="outline" className="h-5 px-2">
            <SnowflakeIcon className="size-3.5 mr-1.5" />
            سرد
          </Badge>
        </div>
        <div className="flex flex-col items-start gap-1 text-start">
          <span className="text-xs text-muted-foreground">گلخانه</span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-semibold tabular-nums text-foreground">
              {greenhouseTemp ?? "—"}
            </span>
            <span className="text-xs text-muted-foreground">°C</span>
          </div>
          <Badge variant="outline" className="h-5 px-2">
            <SunIcon className="size-3.5 mr-1.5" />
            گرم
          </Badge>
        </div>
      </CardContent>
      {!connected && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-muted animate-pulse" />
          در انتظار اتصال حسگرها
        </div>
      )}
    </Card>
  );
}
