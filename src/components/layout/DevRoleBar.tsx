"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import type { UserRole } from "@/lib/domain/types";

const DEV_ROLES: { role: UserRole; shortLabel: string }[] = [
  { role: "manager", shortLabel: "مدیر" },
  { role: "cold_storage", shortLabel: "سردخانه" },
  { role: "greenhouse", shortLabel: "گلخانه" },
  { role: "distribution", shortLabel: "توزیع" },
  { role: "sales", shortLabel: "فروش" },
];

export function DevRoleBar() {
  const { user, isMockMode, switchRole } = useAuth();
  const router = useRouter();

  if (!isMockMode || !user) {
    return null;
  }

  const handleSwitch = async (role: UserRole) => {
    if (user.role === role) {
      return;
    }
    try {
      await switchRole(role);
      toast.success(`نقش آزمایشی به «${ROLE_LABELS[role]}» تغییر یافت.`);
      router.replace("/");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "خطا در تغییر نقش آزمایشی"
      );
    }
  };

  return (
    <div
      role="region"
      aria-label="نوار تغییر سریع نقش آزمایشی"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-stage-warning-bg/70 px-3 py-1.5 text-xs md:px-6"
    >
      <div className="flex items-center gap-1.5">
        <Badge
          variant="outline"
          className="border-stage-warning/40 bg-background text-[10px] font-semibold text-stage-warning"
        >
          حالت آزمایشی
        </Badge>
        <span className="hidden text-[11px] text-muted-foreground sm:inline">
          تغییر سریع نقش:
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {DEV_ROLES.map((item) => {
          const active = user.role === item.role;
          return (
            <Button
              key={item.role}
              type="button"
              size="sm"
              variant={active ? "default" : "outline"}
              onClick={() => handleSwitch(item.role)}
              className="min-h-[44px] px-3 text-[11px] sm:min-h-[36px] sm:px-2.5"
            >
              {item.shortLabel}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
