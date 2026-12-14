import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function SalesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">مدیریت فروش</h2>
        <Badge
          variant="outline"
          className="border-stage-sales/40 bg-stage-sales-bg text-stage-sales"
        >
          فروش، مطالبات و پورسانت
        </Badge>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>ثبت فروش و پیگیری تسویه</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            ماژول ثبت فاکتورهای نقدی، اعتباری، چک‌ها و دفترچه پورسانت فروشندگان در مرحله بعد فعال خواهد شد.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
