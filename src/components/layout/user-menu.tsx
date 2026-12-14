"use client";

import { useRouter } from "next/navigation";
import { LogOutIcon, RepeatIcon, UserIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/AuthProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import type { UserRole } from "@/lib/domain/types";

interface UserMenuProps {
  compact?: boolean;
}

const ALL_ROLES: UserRole[] = [
  "manager",
  "cold_storage",
  "greenhouse",
  "distribution",
  "sales",
];

export function UserMenu({ compact = false }: UserMenuProps) {
  const { user, isMockMode, logout, switchRole } = useAuth();
  const router = useRouter();

  const displayName = user?.name ?? "کاربر سیستم";
  const displayEmail = user?.email ?? "";
  const roleLabel = user ? ROLE_LABELS[user.role] : "مهمان";
  const initials = displayName.trim().charAt(0) || "م";

  const handleRoleSwitch = async (role: UserRole) => {
    try {
      await switchRole(role);
      toast.success(`نقش به «${ROLE_LABELS[role]}» تغییر یافت.`);
      router.replace("/");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "خطا در تغییر نقش کاربری"
      );
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className={
              compact
                ? "h-11 w-11 rounded-full p-0"
                : "h-11 gap-2.5 px-2.5 text-start"
            }
            aria-label="منوی کاربر"
          >
            <Avatar size="sm">
              <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            {!compact && (
              <div className="flex flex-col items-start text-start leading-tight">
                <span className="text-xs font-semibold text-foreground">
                  {displayName}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {roleLabel}
                </span>
              </div>
            )}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between gap-2 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <UserIcon className="size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 text-start">
                <p className="truncate text-xs font-semibold text-foreground">
                  {displayName}
                </p>
                {displayEmail && (
                  <p className="truncate text-[11px] font-normal text-muted-foreground">
                    {displayEmail}
                  </p>
                )}
              </div>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px]">
              {roleLabel}
            </Badge>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        {isMockMode && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <RepeatIcon className="size-3.5" />
                <span>تغییر سریع نقش (حالت آزمایشی)</span>
              </DropdownMenuLabel>
              {ALL_ROLES.map((role) => (
                <DropdownMenuItem
                  key={role}
                  disabled={user?.role === role}
                  onClick={() => handleRoleSwitch(role)}
                  className="justify-between text-xs"
                >
                  <span>{ROLE_LABELS[role]}</span>
                  {user?.role === role && (
                    <Badge variant="outline" className="text-[10px]">
                      فعال
                    </Badge>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => logout()}
          className="gap-2"
        >
          <LogOutIcon className="size-4" />
          <span>خروج از حساب</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
