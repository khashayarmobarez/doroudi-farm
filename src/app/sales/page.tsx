import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function SalesPage() {
  return (
    <AppShell title="فروش" showClimatePill={false}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <h2 className="text-xl font-bold text-foreground">مدیریت فروش</h2>
        </div>
        <Badge variant="outline" className="bg-[var(--stage-sales-bg)] text-[var(--stage-sales)] border-[var(--stage-sales)]">
          فروش (Sales)
        </Badge>
        <Separator />
        <Card>
          <CardHeader>
            <CardTitle>فروش روزانه</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <p className="text-muted-foreground text-sm">قيد operations soon.</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
