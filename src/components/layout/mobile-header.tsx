"use client";

import { useState } from "react";
import { LayoutDashboardIcon, MenuIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sidebar } from "./sidebar";

interface MobileHeaderProps {
  title: string;
  showClimatePill?: boolean;
}

export function MobileHeader({ title, showClimatePill = true }: MobileHeaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="mr-2">
            <span className="sr-only">باز کردن منو navigation</span>
            <MenuIcon className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent className="w-[260px] border-none bg-sidebar p-0 shadow-xl">
          <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
        </SheetContent>
      </Sheet>

      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 px-3 py-1.5 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <Button
          variant="outline"
          size="icon"
          className="mr-auto"
          onClick={() => setSidebarOpen(true)}
        >
          <span className="sr-only">باز کردن منو</span>
          <MenuIcon className="size-5" />
        </Button>
        <h1 className="flex-1 truncate text-sm font-semibold text-foreground">{title}</h1>
        {showClimatePill && (
          <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-medium tabular-nums text-foreground">سردخانه — °C</span>
          </Button>
        )}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <UserIcon className="size-4" />
        </div>
      </header>
    </>
  );
}
