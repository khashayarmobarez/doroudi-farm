"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ActivityIcon,
  ChevronDownIcon,
  DropletsIcon,
  EyeIcon,
  EyeOffIcon,
  Flower2Icon,
  LogInIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  SparklesIcon,
  TruckIcon,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/auth/AuthProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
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
import { LiliumHero3DDynamic } from "@/features/visuals/LiliumHero3DDynamic";
import { MOCK_USERS } from "@/lib/api/mockAdapter";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import type { UserRole } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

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
    badgeClass: "bg-primary/15 text-primary",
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

interface TelemetryPill {
  id: string;
  label: string;
  value?: string;
  ltrValue?: boolean;
  icon: typeof SnowflakeIcon;
  iconClass: string;
  floatDelayClass: string;
}

const TELEMETRY_PILLS: TelemetryPill[] = [
  {
    id: "cold-storage",
    label: "سردخانه:",
    value: "۲°C",
    ltrValue: true,
    icon: SnowflakeIcon,
    iconClass: "text-sky-300",
    floatDelayClass: "[animation-delay:0ms]",
  },
  {
    id: "humidity",
    label: "رطوبت گلخانه:",
    value: "۷۲٪",
    icon: DropletsIcon,
    iconClass: "text-emerald-300",
    floatDelayClass: "[animation-delay:800ms]",
  },
  {
    id: "monitoring",
    label: "پایش ۲۴ ساعته",
    icon: ActivityIcon,
    iconClass: "text-amber-300",
    floatDelayClass: "[animation-delay:1600ms]",
  },
  {
    id: "cultivars",
    label: "۵ نوع ممتاز لیلیوم",
    icon: Flower2Icon,
    iconClass: "text-violet-300",
    floatDelayClass: "[animation-delay:2400ms]",
  },
];

export function LoginShowcase() {
  const { login, switchRole, isMockMode } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mockPanelOpen, setMockPanelOpen] = useState(true);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(
        parsed.error.issues[0]?.message ?? "اطلاعات ورودی نامعتبر است."
      );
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
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-background lg:grid lg:grid-cols-2">
      {/* Start Side (RTL right column on desktop, tall h-80 sm:h-96 top hero on mobile) */}
      <section
        aria-label="معرفی دیجیتال مزرعه درودی"
        className="relative isolate flex h-80 w-full shrink-0 flex-col justify-between overflow-hidden bg-[#241438] text-white sm:h-96 lg:h-auto lg:min-h-dvh"
        style={{
          backgroundImage:
            "radial-gradient(circle at 24% 22%, rgb(114 76 160 / 0.42), transparent 54%), radial-gradient(circle at 78% 76%, rgb(245 158 11 / 0.14), transparent 48%), radial-gradient(circle at 50% 44%, rgb(167 139 250 / 0.16), transparent 46%), linear-gradient(155deg, #2d1947 0%, #3B2356 38%, #1a0f29 76%, #09090b 100%)",
        }}
      >
        {/* Subtle botanical grid pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgb(196 181 253 / 0.34) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Mobile Compact 3D Banner (< lg) */}
        <div className="relative flex h-full w-full items-end lg:hidden">
          <LiliumHero3DDynamic
            variant="compact"
            className="absolute inset-0 h-full w-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/35 to-[#2d1947]/45"
          />
          <div className="pointer-events-none relative z-10 flex w-full flex-col gap-2 px-4 pb-3.5 pt-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#a78bfa]/35 bg-zinc-950/65 px-2.5 py-1 text-[11px] font-medium text-violet-100 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#a78bfa] motion-safe:animate-pulse" />
                <span>DOROUDI FARM</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/65 px-2.5 py-1 text-[11px] text-violet-100 tabular-nums backdrop-blur-md">
                <SnowflakeIcon className="size-3 text-sky-300" />
                <span>سردخانه:</span>
                <span dir="ltr">۲°C</span>
              </div>
            </div>
            <h1 className="text-base font-bold tracking-tight text-white drop-shadow-xs">
              مزرعه درودی — از پیاز تا گلبرگ
            </h1>
          </div>
        </div>

        {/* Desktop Full Luxury Botanical Showcase (lg+) */}
        <div className="relative hidden h-full w-full flex-col justify-between p-8 xl:p-12 lg:flex">
          <LiliumHero3DDynamic
            variant="full"
            className="absolute inset-0 h-full w-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-zinc-950/35"
          />

          {/* Top Brand Identity Strip */}
          <div className="pointer-events-none relative z-10 flex items-center justify-between gap-4">
            <div className="glass-card-dark inline-flex items-center gap-3 rounded-2xl px-4 py-2.5 shadow-lg">
              <div className="flex size-9 items-center justify-center rounded-xl bg-[#724CA0]/35 text-violet-200 ring-1 ring-[#a78bfa]/40">
                <BrandLogo tone="on-dark" className="size-5" />
              </div>
              <div className="text-start">
                <p className="text-sm font-bold text-white">مزرعه درودی</p>
                <p
                  dir="ltr"
                  className="text-[11px] font-medium tracking-wider text-violet-200/80"
                >
                  DOROUDI LILIUM AGRITECH
                </p>
              </div>
            </div>

            <div className="glass-card-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-violet-100">
              <span className="size-2 rounded-full bg-[#a78bfa] motion-safe:animate-pulse" />
              <span>زنجیره هوشمند تولید تا فروش</span>
            </div>
          </div>

          {/* Bottom Headline & Floating Telemetry Pills */}
          <div className="pointer-events-none relative z-10 mt-auto space-y-6">
            {/* Floating Telemetry Glass Pills */}
            <div className="flex flex-wrap gap-2.5">
              {TELEMETRY_PILLS.map((pill) => {
                const Icon = pill.icon;
                return (
                  <div
                    key={pill.id}
                    className={cn(
                      "glass-card-dark animate-float-slow inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-zinc-100 shadow-lg",
                      pill.floatDelayClass
                    )}
                  >
                    <Icon className={cn("size-3.5 shrink-0", pill.iconClass)} />
                    <span>{pill.label}</span>
                    {pill.value && (
                      <span
                        dir={pill.ltrValue ? "ltr" : undefined}
                        className="font-bold text-white tabular-nums"
                      >
                        {pill.value}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="max-w-lg space-y-2.5 text-start">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200/90">
                <SparklesIcon className="size-3.5" />
                <span>مدیریت دقیق ارقام تجاری لیلیوم</span>
              </div>
              <h1 className="text-3xl font-bold leading-snug tracking-tight text-white xl:text-4xl">
                مزرعه درودی — از پیاز تا گلبرگ
              </h1>
              <p className="text-sm leading-relaxed text-violet-100/80">
                رهگیری لحظه‌ای موجودی سردخانه، مدیریت بسترهای کاشت گلخانه، ارسال
                شاخه‌های بریده به مرکز پخش و کنترل فروش نقدی و اعتباری در یک
                پلتفرم یکپارچه.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* End Side: Frosted-Glass Login Card & Quick-Role Testing Panel */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {/* Ambient radial backdrop glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute inset-x-0 -top-24 mx-auto size-80 rounded-full blur-3xl lg:top-12"
            style={{
              background:
                "radial-gradient(circle, rgb(114 76 160 / 0.16) 0%, transparent 72%)",
            }}
          />
          <div
            className="absolute -bottom-24 end-8 size-72 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgb(167 139 250 / 0.12) 0%, transparent 72%)",
            }}
          />
        </div>

        <div className="relative z-10 w-full max-w-md space-y-4">
          <Card className="glass-panel emerald-specular rounded-2xl border-border/70 backdrop-blur-xl">
            <CardHeader className="space-y-2.5 pb-4 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm ring-4 ring-primary/10">
                <BrandLogo tone="on-primary" className="size-7" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold sm:text-2xl">
                  ورود به مزرعه درودی
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  سیستم مدیریت یکپارچه سردخانه، گلخانه، توزیع و فروش
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <form
                onSubmit={handleFormSubmit}
                className="space-y-4"
                noValidate
              >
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
                    className="min-h-[44px] bg-background/75 text-start"
                  />
                </div>

                <div className="space-y-2 text-start">
                  <Label htmlFor="password">رمز عبور</Label>
                  <div className="relative" dir="ltr">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      dir="ltr"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="min-h-[44px] bg-background/75 pe-12 text-start"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={
                        showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 end-0 min-h-[44px] min-w-[44px] text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOffIcon className="size-4" />
                      ) : (
                        <EyeIcon className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-xl border border-stage-overdue/30 bg-stage-overdue-bg px-3 py-2.5 text-start text-xs font-medium text-stage-overdue"
                  >
                    {errorMsg}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] w-full gap-2 rounded-xl font-semibold shadow-sm"
                >
                  <LogInIcon className="size-4" />
                  <span>{submitting ? "در حال ورود..." : "ورود به حساب"}</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          {isMockMode && (
            <Card className="glass-panel rounded-2xl border-primary/25 backdrop-blur-xl">
              <CardHeader className="p-3 pb-2.5 text-start sm:p-4 sm:pb-3">
                <button
                  type="button"
                  aria-expanded={mockPanelOpen}
                  onClick={() => setMockPanelOpen((prev) => !prev)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-1 text-start transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        حالت آزمایشی — انتخاب نقش
                      </span>
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/10 text-[11px] text-primary"
                      >
                        Mock Mode
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      ورود سریع با یک لمس برای بررسی سطوح دسترسی
                    </p>
                  </div>
                  <ChevronDownIcon
                    className={cn(
                      "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                      mockPanelOpen && "rotate-180"
                    )}
                  />
                </button>
              </CardHeader>

              {mockPanelOpen && (
                <>
                  <Separator />
                  <CardContent className="grid gap-2 p-3 pt-3 sm:p-4 sm:pt-3.5">
                    {ROLE_CARDS.map((item) => {
                      const demoUser = MOCK_USERS[item.role];
                      return (
                        <Button
                          key={item.role}
                          type="button"
                          variant="outline"
                          disabled={submitting}
                          onClick={() => handleQuickRoleLogin(item.role)}
                          className="h-auto min-h-[52px] w-full justify-start gap-3 rounded-xl bg-background/60 px-3 py-2.5 text-start hover:bg-accent/70"
                        >
                          <div
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-lg",
                              item.badgeClass
                            )}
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
                </>
              )}
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
