import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-start">
          <h2 className="text-xl font-bold text-foreground">داشبورد عملیات</h2>
          <p className="text-sm text-muted-foreground">
            نمای کلی موجودی، چرخه کشت لیلیوم و وضعیت فروش مزرعه درودی
          </p>
        </div>
        <Badge variant="outline" className="w-fit tabular-nums">
          حالت پایه (آماده اتصال)
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stage-cold-storage">
              موجودی سردخانه
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">— پیاز</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stage-greenhouse">
              در حال کشت گلخانه
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">— پیاز</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stage-distribution">
              آماده توزیع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">— شاخه</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stage-sales">
              فروش ۳۰ روز اخیر
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">— تومان</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
