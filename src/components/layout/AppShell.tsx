"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { RouteGuard, useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { OperationSheet } from "@/features/operations/OperationSheet";
import { getAllowedOperations } from "@/lib/auth/permissions";
import type { EventKind } from "@/lib/domain/types";
import { BottomNav } from "./bottom-nav";
import { DevRoleBar } from "./DevRoleBar";
import { MobileHeader } from "./mobile-header";
import { getPageTitleByPath } from "./nav-items";
import { Sidebar } from "./sidebar";
import { UserMenu } from "./user-menu";

interface OperationSheetContextValue {
  openOperation: (kind?: EventKind) => void;
  closeOperation: () => void;
}

const OperationSheetContext = createContext<OperationSheetContextValue | null>(
  null
);

export function useOperationSheet(): OperationSheetContextValue {
  const ctx = useContext(OperationSheetContext);
  if (!ctx) {
    throw new Error("useOperationSheet must be used within AppShell.");
  }
  return ctx;
}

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
  const { user } = useAuth();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [initialKind, setInitialKind] = useState<EventKind | undefined>(
    undefined
  );

  const openOperation = useCallback((kind?: EventKind) => {
    setInitialKind(kind);
    setSheetOpen(true);
  }, []);

  const closeOperation = useCallback(() => {
    setSheetOpen(false);
  }, []);

  const contextValue = useMemo(
    () => ({ openOperation, closeOperation }),
    [openOperation, closeOperation]
  );

  const resolvedTitle = title ?? getPageTitleByPath(pathname);
  const canAddOperation = getAllowedOperations(user?.role).length > 0;

  return (
    <RouteGuard>
      <OperationSheetContext.Provider value={contextValue}>
        <div className="relative isolate flex min-h-dvh w-full overflow-x-hidden bg-background">
          {/* Slow-Breathing Botanical Mesh Aura (CSS-only, GPU-composited) */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          >
            <div className="botanical-mesh-orb botanical-mesh-orb-teal animate-mesh-drift-a" />
            <div className="botanical-mesh-orb botanical-mesh-orb-gold animate-mesh-drift-b" />
            <div className="botanical-mesh-orb botanical-mesh-orb-emerald animate-mesh-drift-c" />
            <div className="botanical-mesh-grid" />
          </div>

          {/* Desktop collapsible right-side RTL sidebar */}
          <Sidebar />

          <div className="relative z-10 flex min-w-0 flex-1 flex-col">
            <DevRoleBar />
            {/* Mobile sticky top header */}
            <MobileHeader
              title={resolvedTitle}
              showClimatePill={showClimatePill}
            />

            {/* Desktop sticky top bar */}
            <header className="sticky top-0 z-30 hidden h-14 shrink-0 items-center justify-between border-b border-border/70 bg-background/85 px-6 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 md:flex">
              <h1 className="truncate text-start text-base font-bold text-foreground">
                {resolvedTitle}
              </h1>
              <div className="flex items-center gap-3">
                {canAddOperation && (
                  <Button
                    type="button"
                    onClick={() => openOperation()}
                    className="min-h-[40px] gap-1.5"
                  >
                    <PlusIcon className="size-4" />
                    <span>ثبت عملیات</span>
                  </Button>
                )}
                <UserMenu />
              </div>
            </header>

            <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6">{children}</main>
          </div>

          {/* Mobile fixed bottom navigation with center "+" FAB */}
          <BottomNav onAddOperation={() => openOperation()} />

          {/* Unified responsive OperationSheet (Drawer on mobile, Sheet on desktop) */}
          <OperationSheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            initialKind={initialKind}
          />
        </div>
      </OperationSheetContext.Provider>
    </RouteGuard>
  );
}
