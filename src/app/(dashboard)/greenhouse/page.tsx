import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StageOperationButton } from "@/features/operations/StageOperationButton";

export default function GreenhousePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-bold text-foreground">مدیریت گلخانه</h2>
          <Badge
            variant="outline"
            className="border-stage-greenhouse/40 bg-stage-greenhouse-bg text-stage-greenhouse"
          >
            گلخانه (کاشت و برداشت)
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <StageOperationButton kind="plant" label="ثبت کاشت" />
          <StageOperationButton kind="harvest" label="ثبت برداشت" />
        </div>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>دسته‌های کاشت و برداشت</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            برای ثبت کاشت از سری‌های انتقال یا برداشت شاخه گل از دکمه‌های بالا استفاده کنید.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
