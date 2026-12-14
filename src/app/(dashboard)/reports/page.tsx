import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="text-start">
        <h2 className="text-xl font-bold text-foreground">گزارشات و تحلیل</h2>
        <p className="text-sm text-muted-foreground">
          روند فروش، راندمان ارقام و خروجی اکسل (CSV)
        </p>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>گزارش‌های عملیاتی و مالی</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            نمودارهای تحلیلی و امکان دریافت خروجی CSV با پشتیبانی از فارسی در مرحله بعد فعال خواهد شد.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
