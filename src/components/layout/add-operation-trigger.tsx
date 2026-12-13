"use client";

import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AddOperationTriggerProps {
  onAdd: () => void;
}

export function AddOperationTrigger({ onAdd }: AddOperationTriggerProps) {
  return (
    <Button
      onClick={onAdd}
      className="fixed bottom-12 left-[50%] -translate-x-1/2 z-[60] flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-all hover:scale-105 active:scale-95"
      aria-label="ثبت عملیات جدید"
    >
      <PlusIcon className="size-5" />
      <span className="sr-only">ثبت عملیات</span>
    </Button>
  );
}
