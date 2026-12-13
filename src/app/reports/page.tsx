import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <AppShell title="گزارشات" showClimatePill={false}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <h2 className="text-xl font-bold text-foreground">گزارشات و analytics</h2>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>گزارش workday</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <p className="text-muted-foreground text-sm">قيد operations soon.</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
