"use client";

import Link from "next/link";
import {
  Flower2Icon,
  ShoppingBagIcon,
  SnowflakeIcon,
  TruckIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getAllowedOperations } from "@/lib/auth/permissions";
import type { EventKind } from "@/lib/domain/types";

interface OperationOverlayProps {
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  desktopOpen: boolean;
  onDesktopOpenChange: (open: boolean) => void;
}

interface QuickOperationOption {
  href: string;
  title: string;
  description: string;
  icon: typeof SnowflakeIcon;
  badgeClass: string;
  requiredKinds: EventKind[];
}

const QUICK_OPERATIONS: QuickOperationOption[] = [
  {
    href: "/cold-storage",
    title: "عملیات سردخانه",
    description: "ثبت ورود پیاز یا انتقال به گلخانه",
    icon: SnowflakeIcon,
    badgeClass: "bg-stage-cold-storage-bg text-stage-cold-storage",
    requiredKinds: ["receive", "transfer"],
  },
  {
    href: "/greenhouse",
    title: "عملیات گلخانه",
    description: "ثبت کاشت و برداشت دسته‌های لیلیوم",
    icon: Flower2Icon,
    badgeClass: "bg-stage-greenhouse-bg text-stage-greenhouse",
    requiredKinds: ["plant", "harvest"],
  },
  {
    href: "/distribution",
    title: "عملیات توزیع",
    description: "ثبت ارسال شاخه گل به مرکز پخش",
    icon: TruckIcon,
    badgeClass: "bg-stage-distribution-bg text-stage-distribution",
    requiredKinds: ["dispatch"],
  },
  {
    href: "/sales",
    title: "ثبت فروش",
    description: "ثبت فاکتور نقدی، اعتباری یا چکی",
    icon: ShoppingBagIcon,
    badgeClass: "bg-stage-sales-bg text-stage-sales",
    requiredKinds: ["sale"],
  },
];

function QuickOperationList({ onSelect }: { onSelect: () => void }) {
  const { user } = useAuth();
  const allowed = getAllowedOperations(user?.role);

  const visibleOperations = QUICK_OPERATIONS.filter((op) =>
    op.requiredKinds.some((kind) => allowed.includes(kind))
  );

  return (
    <div className="grid gap-2.5 p-4">
      {visibleOperations.map((op) => (
        <Link
          key={op.href}
          href={op.href}
          onClick={onSelect}
          className="flex min-h-[52px] items-center gap-3 rounded-xl border border-border bg-card p-3 text-start transition-colors hover:bg-accent"
        >
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${op.badgeClass}`}
          >
            <op.icon className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{op.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {op.description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function OperationOverlays({
  mobileOpen,
  onMobileOpenChange,
  desktopOpen,
  onDesktopOpenChange,
}: OperationOverlayProps) {
  return (
    <>
      {/* Mobile bottom Drawer */}
      <Drawer open={mobileOpen} onOpenChange={onMobileOpenChange} showSwipeHandle>
        <DrawerContent className="md:hidden">
          <DrawerHeader className="text-start">
            <DrawerTitle>ثبت عملیات جدید</DrawerTitle>
            <DrawerDescription>
              بخش مورد نظر برای ثبت رویداد جدید را انتخاب کنید.
            </DrawerDescription>
          </DrawerHeader>
          <QuickOperationList onSelect={() => onMobileOpenChange(false)} />
          <DrawerFooter>
            <DrawerClose
              render={
                <Button variant="outline" className="min-h-[44px] w-full">
                  بستن
                </Button>
              }
            />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Desktop end-side (left in RTL) slide-over Sheet */}
      <Sheet open={desktopOpen} onOpenChange={onDesktopOpenChange}>
        <SheetContent side="left" className="w-full sm:max-w-md">
          <SheetHeader className="text-start">
            <SheetTitle>ثبت عملیات جدید</SheetTitle>
            <SheetDescription>
              بخش مورد نظر برای ثبت رویداد جدید را انتخاب کنید.
            </SheetDescription>
          </SheetHeader>
          <QuickOperationList onSelect={() => onDesktopOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
