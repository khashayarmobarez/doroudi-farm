"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { canAccessRoute, getAllowedOperations } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, isRouteActive, type NavItem } from "./nav-items";

interface BottomNavProps {
  onAddOperation: () => void;
}

function NavTabLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex min-h-[46px] min-w-[52px] max-w-[72px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 transition-colors",
        active
          ? "bg-primary/10 text-primary dark:bg-primary/15"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      )}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 h-[2.5px] w-5 rounded-full bg-primary"
        />
      )}
      <Icon className="size-[18px] shrink-0" />
      <span
        className={cn(
          "truncate text-[10px] leading-none",
          active ? "font-bold" : "font-medium"
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

export function BottomNav({ onAddOperation }: BottomNavProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const roleNavItems = NAV_ITEMS.filter((item) =>
    canAccessRoute(user?.role, item.href)
  );
  const mobileItems =
    roleNavItems.length <= 4
      ? roleNavItems
      : roleNavItems.filter((item) => item.mobilePrimary).slice(0, 4);

  const canAdd = getAllowedOperations(user?.role).length > 0;
  const splitIndex = Math.ceil(mobileItems.length / 2);
  const startItems = mobileItems.slice(0, splitIndex);
  const endItems = mobileItems.slice(splitIndex);

  return (
    <nav
      aria-label="ناوبری پایین صفحه"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex h-16 max-w-md items-center justify-around gap-1 rounded-2xl border border-border/80 bg-background/85 px-1.5 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.22)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/75 dark:border-white/12 dark:shadow-[0_12px_32px_-8px_rgb(0_0_0/0.55)]">
        {startItems.map((item) => (
          <NavTabLink
            key={item.href}
            item={item}
            active={isRouteActive(pathname, item.href)}
          />
        ))}

        {canAdd && (
          <Button
            type="button"
            onClick={onAddOperation}
            aria-label="ثبت عملیات"
            title="ثبت عملیات"
            className="mx-0.5 flex size-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/20 transition-transform hover:scale-[1.03] active:scale-95"
          >
            <PlusIcon className="size-5" />
          </Button>
        )}

        {endItems.map((item) => (
          <NavTabLink
            key={item.href}
            item={item}
            active={isRouteActive(pathname, item.href)}
          />
        ))}
      </div>
    </nav>
  );
}
