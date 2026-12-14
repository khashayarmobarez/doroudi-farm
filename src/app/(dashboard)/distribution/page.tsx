import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StageOperationButton } from "@/features/operations/StageOperationButton";

export default function DistributionPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-bold text-foreground">مدیریت توزیع</h2>
          <Badge
            variant="outline"
            className="border-stage-distribution/40 bg-stage-distribution-bg text-stage-distribution"
          >
            توزیع و ارسال به بازار
          </Badge>
        </div>
        <StageOperationButton kind="dispatch" label="ارسال به مرکز پخش" />
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>ارسال شاخه‌ها به مرکز پخش</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            برای ثبت ارسال شاخه‌های برداشت‌شده به بازار از دکمه «ارسال به مرکز پخش» استفاده کنید.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
