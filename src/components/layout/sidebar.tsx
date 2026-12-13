"use client";

import { useState } from "react";
import { ChevronRightIcon, LayoutDashboardIcon, UserIcon } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClimateWidget } from "./climate-widget";

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const navItems = [
  {
    href: "/",
    label: "داشبورد",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/cold-storage",
    label: "سردخانه",
  },
  {
    href: "/greenhouse",
    label: "گلخانه",
  },
  {
    href: "/distribution",
    label: "توزيع",
  },
  {
    href: "/sales",
    label: "فروش",
  },
  {
    href: "/reports",
    label: "گزارشات",
  },
];

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  const [selectedTab, setSelectedTab] = useState<string>("/");

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      drawerContentClassName="h-full border-none bg-sidebar p-0 shadow-xl"
    >
      <DrawerTrigger asChild>
        <Button variant="outline" size="icon" className="hidden md:block">
          <span className="sr-only">باز کردن منو</span>
          <ChevronRightIcon className="size-5" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="flex flex-col h-full">
        <DrawerHeader className="px-6 py-5 flex items-center gap-3 border-b border-sidebar-border bg-sidebar">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-lg font-bold">م</span>
          </div>
          <div>
            <DrawerTitle className="font-bold text-foreground text-sm">مزرعه درودي</DrawerTitle>
            <DrawerDescription className="text-xs text-muted-foreground">
              سيستم مدیریت عمليات
            </DrawerDescription>
          </div>
        </DrawerHeader>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          <Tabs
            value={selectedTab}
            onValueChange={(value) => {
              setSelectedTab(value);
              window.location.href = value;
            }}
          >
            <TabsList className="grid w-full grid-cols-1 gap-1">
              {navItems.map((item) => (
                <TabsTrigger
                  key={item.href}
                  value={item.href}
                  className={`
                    flex items-center gap-3 rounded-lg text-sm transition-all
                    ${selectedTab === item.href
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"}
                  `}
                >
                  {item.icon ? <item.icon className="size-4" /> : null}
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </nav>

        <Separator className="my-4 border-sidebar-border" />

        <div className="p-4">
          <ClimateWidget
            coldStorageTemp={null}
            greenhouseTemp={null}
            connected={false}
          />
        </div>

        <Card className="mt-4 border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium">پروفایل کاربر</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UserIcon className="size-4" />
            </div>
            <div className="flex flex-col">
              <div className="text-sm font-medium text-foreground">کاربر سیستم</div>
              <div className="text-xs text-muted-foreground">md@doroudi.ir</div>
            </div>
          </CardContent>
        </Card>
      </DrawerContent>
    </Drawer>
  );
}
