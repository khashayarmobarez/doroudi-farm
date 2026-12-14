"use client";

import Link from "next/link";
import { LogOutIcon, ShieldCheckIcon, UserIcon } from "lucide-react";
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

interface UserMenuProps {
  compact?: boolean;
}

export function UserMenu({ compact = false }: UserMenuProps) {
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
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                م
              </AvatarFallback>
            </Avatar>
            {!compact && (
              <div className="flex flex-col items-start text-start leading-tight">
                <span className="text-xs font-semibold text-foreground">
                  کاربر سیستم
                </span>
                <span className="text-[11px] text-muted-foreground">مدیر</span>
              </div>
            )}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-2">
              <UserIcon className="size-4 text-muted-foreground" />
              <div className="flex flex-col text-start">
                <span className="text-xs font-semibold text-foreground">
                  کاربر سیستم
                </span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  md@doroudi.ir
                </span>
              </div>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              مدیر
            </Badge>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="gap-2">
          <ShieldCheckIcon className="size-4" />
          <span>نقش: مدیر کل (دمو)</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<Link href="/login" />}
          variant="destructive"
          className="gap-2"
        >
          <LogOutIcon className="size-4" />
          <span>ورود / تغییر حساب</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
