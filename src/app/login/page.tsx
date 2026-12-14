"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Flower2Icon,
  LogInIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  SproutIcon,
  TruckIcon,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { MOCK_USERS } from "@/lib/api/mockAdapter";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import type { UserRole } from "@/lib/domain/types";

const loginSchema = z.object({
  email: z.string().trim().email("ایمیل معتبر وارد کنید."),
  password: z.string().trim().min(1, "رمز عبور را وارد کنید."),
});

const ROLE_CARDS: {
  role: UserRole;
  description: string;
  icon: typeof ShieldCheckIcon;
  badgeClass: string;
}[] = [
  {
    role: "manager",
    description: "دسترسی کامل به تمام بخش‌ها، گزارشات و برداشت پورسانت",
    icon: ShieldCheckIcon,
    badgeClass: "bg-primary/10 text-primary",
  },
  {
    role: "cold_storage",
    description: "ثبت ورود پیاز و انتقال به گلخانه",
    icon: SnowflakeIcon,
    badgeClass: "bg-stage-cold-storage-bg text-stage-cold-storage",
  },
  {
    role: "greenhouse",
    description: "ثبت کاشت و برداشت دسته‌های لیلیوم",
    icon: Flower2Icon,
    badgeClass: "bg-stage-greenhouse-bg text-stage-greenhouse",
  },
  {
    role: "distribution",
    description: "ثبت ارسال شاخه‌ها به مرکز پخش",
    icon: TruckIcon,
    badgeClass: "bg-stage-distribution-bg text-stage-distribution",
  },
  {
    role: "sales",
    description: "ثبت فروش نقدی و اعتباری، تسویه و مشاهده گزارش فروش",
    icon: ShoppingBagIcon,
    badgeClass: "bg-stage-sales-bg text-stage-sales",
  },
];

export default function LoginPage() {
  const { login, switchRole, isMockMode } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "اطلاعات ورودی نامعتبر است.");
      return;
    }

    setSubmitting(true);
    try {
      const profile = await login(parsed.data.email, parsed.data.password);
      toast.success(`خوش آمدید، ${profile.name}`);
      router.replace("/");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "خطا در ورود به سیستم";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRoleLogin = async (role: UserRole) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const profile = await switchRole(role);
      toast.success(`ورود آزمایشی با نقش «${ROLE_LABELS[role]}» انجام شد.`);
      router.replace("/");
      return profile;
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "خطا در ورود آزمایشی";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6">
      <div className="w-full max-w-md space-y-5">
        <Card className="border-border shadow-sm">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <SproutIcon className="size-6" />
            </div>
            <CardTitle className="text-xl font-bold sm:text-2xl">
              ورود به مزرعه درودی
            </CardTitle>
            <CardDescription>
              سیستم مدیریت یکپارچه سردخانه، گلخانه، توزیع و فروش
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              <div className="space-y-2 text-start">
                <Label htmlFor="email">ایمیل</Label>
                <Input
                  id="email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="manager@doroudi.ir"
                  className="min-h-[44px] text-start"
                />
              </div>

              <div className="space-y-2 text-start">
                <Label htmlFor="password">رمز عبور</Label>
                <Input
                  id="password"
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-[44px]"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-lg border border-stage-overdue/30 bg-stage-overdue-bg px-3 py-2 text-start text-xs font-medium text-stage-overdue"
                >
                  {errorMsg}
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full gap-2"
              >
                <LogInIcon className="size-4" />
                <span>{submitting ? "در حال ورود..." : "ورود به حساب"}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {isMockMode && (
          <Card className="border-primary/30 bg-card shadow-sm">
            <CardHeader className="pb-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-foreground">
                  حالت آزمایشی — انتخاب نقش
                </CardTitle>
                <Badge
                  variant="outline"
                  className="border-primary/30 bg-primary/10 text-[11px] text-primary"
                >
                  Mock Mode
                </Badge>
              </div>
              <CardDescription className="text-xs">
                برای آزمایش دسترسی‌ها و جریان عملیات، با یک لمس وارد هر نقش شوید:
              </CardDescription>
            </CardHeader>

            <Separator />

            <CardContent className="grid gap-2 pt-4">
              {ROLE_CARDS.map((item) => {
                const demoUser = MOCK_USERS[item.role];
                return (
                  <Button
                    key={item.role}
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => handleQuickRoleLogin(item.role)}
                    className="h-auto min-h-[52px] w-full justify-start gap-3 px-3 py-2.5 text-start"
                  >
                    <div
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.badgeClass}`}
                    >
                      <item.icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {ROLE_LABELS[item.role]}
                        </span>
                        <span
                          className="truncate text-[11px] text-muted-foreground"
                          dir="ltr"
                        >
                          {demoUser.email}
                        </span>
                      </div>
                      <p className="truncate text-[11px] font-normal text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </Button>
                );
              })}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
