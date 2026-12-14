"use client";

import { PlusIcon } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useOperationSheet } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { canPerformOperation } from "@/lib/auth/permissions";
import type { EventKind } from "@/lib/domain/types";

interface StageOperationButtonProps {
  kind: EventKind;
  label: string;
}

export function StageOperationButton({
  kind,
  label,
}: StageOperationButtonProps) {
  const { user } = useAuth();
  const { openOperation } = useOperationSheet();

  if (!canPerformOperation(user?.role, kind)) {
    return null;
  }

  return (
    <Button
      type="button"
      onClick={() => openOperation(kind)}
      className="min-h-[44px] gap-1.5"
    >
      <PlusIcon className="size-4" />
      <span>{label}</span>
    </Button>
  );
}
