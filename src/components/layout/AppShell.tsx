"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomNav } from "./bottom-nav";
import { MobileHeader } from "./mobile-header";
import { getPageTitleByPath } from "./nav-items";
import { OperationOverlays } from "./operation-sheet";
import { Sidebar } from "./sidebar";
import { UserMenu } from "./user-menu";

interface AppShellProps {
  title?: string;
  children: React.ReactNode;
  showClimatePill?: boolean;
}

export function AppShell({
  title,
  children,
  showClimatePill = true,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileOperationOpen, setMobileOperationOpen] = useState(false);
  const [desktopOperationOpen, setDesktopOperationOpen] = useState(false);

  const resolvedTitle = title ?? getPageTitleByPath(pathname);

  return (
    <div className="flex min-h-dvh w-full bg-background">
      {/* Desktop collapsible right-side RTL sidebar */}
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile sticky top header */}
        <MobileHeader title={resolvedTitle} showClimatePill={showClimatePill} />

        {/* Desktop sticky top bar */}
        <header className="sticky top-0 z-30 hidden h-14 shrink-0 items-center justify-between border-b border-border bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:flex">
          <h1 className="truncate text-base font-bold text-foreground text-start">
            {resolvedTitle}
          </h1>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={() => setDesktopOperationOpen(true)}
              className="min-h-[40px] gap-1.5"
            >
              <PlusIcon className="size-4" />
              <span>ثبت عملیات</span>
            </Button>
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6">{children}</main>
      </div>

      {/* Mobile fixed bottom navigation with center "+" FAB */}
      <BottomNav onAddOperation={() => setMobileOperationOpen(true)} />

      {/* Mobile Drawer & Desktop Sheet for "ثبت عملیات" */}
      <OperationOverlays
        mobileOpen={mobileOperationOpen}
        onMobileOpenChange={setMobileOperationOpen}
        desktopOpen={desktopOperationOpen}
        onDesktopOpenChange={setDesktopOperationOpen}
      />
    </div>
  );
}
