"use client";

import { MobileHeader } from "./mobile-header";
import { BottomNav } from "./bottom-nav";
import { AddOperationTrigger } from "./add-operation-trigger";

interface AppShellProps {
  title: string;
  children: React.ReactNode;
  showClimatePill?: boolean;
}

export function AppShell({
  title,
  children,
  showClimatePill = true,
}: AppShellProps) {
  return (
    <div className="flex flex-col h-screen min-h-[100dvh]">
      <MobileHeader title={title} showClimatePill={showClimatePill} />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      <BottomNav />
      <AddOperationTrigger onAdd={() => {}} />
    </div>
  );
}
