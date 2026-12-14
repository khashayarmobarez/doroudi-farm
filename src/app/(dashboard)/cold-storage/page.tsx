import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StageOperationButton } from "@/features/operations/StageOperationButton";

export default function ColdStoragePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-bold text-foreground">مدیریت سردخانه</h2>
          <Badge
            variant="outline"
            className="border-stage-cold-storage/40 bg-stage-cold-storage-bg text-stage-cold-storage"
          >
            سردخانه (پیاز لیلیوم)
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <StageOperationButton kind="receive" label="ورود پیاز" />
          <StageOperationButton kind="transfer" label="انتقال به گلخانه" />
        </div>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>ورود پیاز و انتقال به گلخانه</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            برای ثبت ورود پیاز جدید یا انتقال به گلخانه از دکمه‌های بالا یا دکمه «ثبت عملیات» استفاده کنید.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
