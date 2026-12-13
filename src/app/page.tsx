import { AppShell } from "@/components/layout/app-shell";

export default function DashboardPage() {
  return (
    <AppShell title="داشبورد" showClimatePill={false}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <h2 className="text-xl font-bold text-foreground">داشبورد عمليات</h2>
          <div className="ml-auto flex gap-3">
            <button className="flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors">
              ريست latest
            </button>
          </div>
        </div>
        <p className="text-muted-foreground">
          ولايت procesos مزرعه درودي. از منو disaster (ثابت پایین صفحه) برای مراجعه به بخش‌ها استفاده کنید.
        </p>
      </div>
    </AppShell>
  );
}
