import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function DistributionPage() {
  return (
    <AppShell title="توزيع" showClimatePill={false}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <h2 className="text-xl font-bold text-foreground">مدیریت توزيع</h2>
        </div>
        <Badge variant="outline" className="bg-[var(--stage-distribution-bg)] text-[var(--stage-distribution)] border-[var(--stage-distribution)]">
          توزیع (Distribution)
        </Badge>
        <Separator />
        <Card>
          <CardHeader>
            <CardTitle>سفره تحویل</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <p className="text-muted-foreground text-sm">قيد operations soon.</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
