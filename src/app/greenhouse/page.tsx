import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function GreenhousePage() {
  return (
    <AppShell title="گلخانه" showClimatePill={false}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <h2 className="text-xl font-bold text-foreground">مدیریت گلخانه</h2>
        </div>
        <Badge variant="outline" className="bg-[var(--stage-greenhouse-bg)] text-[var(--stage-greenhouse)] border-[var(--stage-greenhouse)]">
          گلخانه (Greenhouse)
        </Badge>
        <Separator />
        <Card>
          <CardHeader>
            <CardTitle>نور و رطوبت گلخانه</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <p className="text-muted-foreground text-sm">قيد operations soon.</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
