"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { RouteGuard } from "@/components/auth/AuthProvider";
import { OperationSheet } from "@/features/operations/OperationSheet";
import type { EventKind } from "@/lib/domain/types";
import { BottomNav } from "./bottom-nav";
import { DesktopTopBar } from "./desktop-top-bar";
import { DevRoleBar } from "./DevRoleBar";
import { MobileHeader } from "./mobile-header";
import { getPageTitleByPath } from "./nav-items";
import { Sidebar } from "./sidebar";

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

  return (
    <RouteGuard>
      <OperationSheetContext.Provider value={contextValue}>
        <div className="relative isolate flex min-h-dvh w-full overflow-x-clip bg-background">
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

            {/* Desktop sticky top bar (breadcrumb, Jalali date, alert bell, contextual split action) */}
            <DesktopTopBar
              title={resolvedTitle}
              onOpenOperation={openOperation}
            />

            <main className="flex-1 p-4 pb-26 md:p-6 md:pb-6">{children}</main>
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
