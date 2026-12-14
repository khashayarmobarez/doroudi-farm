import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function DistributionPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">مدیریت توزیع</h2>
        <Badge
          variant="outline"
          className="border-stage-distribution/40 bg-stage-distribution-bg text-stage-distribution"
        >
          توزیع و ارسال به بازار
        </Badge>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>ارسال شاخه‌ها به مرکز پخش</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            ماژول ثبت ارسال شاخه‌های برداشت‌شده به بازار و پیگیری موجودی مرکز پخش در مرحله بعد فعال خواهد شد.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
