import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function ColdStoragePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">مدیریت سردخانه</h2>
        <Badge
          variant="outline"
          className="border-stage-cold-storage/40 bg-stage-cold-storage-bg text-stage-cold-storage"
        >
          سردخانه (پیاز لیلیوم)
        </Badge>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>ورود پیاز و انتقال به گلخانه</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            ماژول ثبت ورود پیاز به سردخانه و انتقال به گلخانه در مرحله بعد فعال خواهد شد.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
