"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS, isRouteActive } from "./nav-items";

interface BottomNavProps {
  onAddOperation: () => void;
}

export function BottomNav({ onAddOperation }: BottomNavProps) {
  const pathname = usePathname();
  const mobileItems = NAV_ITEMS.filter((item) => item.mobilePrimary).slice(0, 4);
  const startItems = mobileItems.slice(0, 2);
  const endItems = mobileItems.slice(2, 4);

  return (
    <nav
      aria-label="ناوبری پایین صفحه"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1 pb-1">
        {startItems.map((item) => {
          const active = isRouteActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors"
            >
              <item.icon
                className={`size-5 ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-[11px] font-medium leading-none ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        <div className="flex flex-col items-center justify-center">
          <Button
            type="button"
            onClick={onAddOperation}
            aria-label="ثبت عملیات"
            className="-mt-5 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background transition-transform hover:scale-105 active:scale-95"
          >
            <PlusIcon className="size-6" />
          </Button>
          <span className="mt-0.5 text-[10px] font-semibold text-primary">
            ثبت عملیات
          </span>
        </div>

        {endItems.map((item) => {
          const active = isRouteActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors"
            >
              <item.icon
                className={`size-5 ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-[11px] font-medium leading-none ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
