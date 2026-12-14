"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { farmApi, USE_MOCK_API } from "@/lib/api";
import { canAccessRoute, ROLE_LABELS } from "@/lib/auth/permissions";
import type { UserProfile, UserRole } from "@/lib/domain/types";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isMockMode: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const current = await farmApi.getCurrentUser();
        if (active) {
          setUser(current);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      return;
    }
    const isLoginRoute = pathname === "/login" || pathname.startsWith("/login/");

    if (!user && !isLoginRoute) {
      router.replace("/login");
    } else if (user && isLoginRoute) {
      router.replace("/");
    }
  }, [isLoading, pathname, router, user]);

  const login = useCallback(
    async (email: string, password: string) => {
      const loggedIn = await farmApi.login(email, password);
      setUser(loggedIn);
      queryClient.clear();
      return loggedIn;
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    await farmApi.logout();
    setUser(null);
    queryClient.clear();
    router.replace("/login");
  }, [queryClient, router]);

  const switchRole = useCallback(
    async (role: UserRole) => {
      if (!farmApi.switchRole) {
        throw new Error("تغییر نقش فقط در حالت آزمایشی فعال است.");
      }
      const switched = await farmApi.switchRole(role);
      setUser(switched);
      queryClient.clear();
      return switched;
    },
    [queryClient]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isMockMode: USE_MOCK_API,
      login,
      logout,
      switchRole,
    }),
    [user, isLoading, login, logout, switchRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (isLoading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="size-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
          <p className="text-sm text-muted-foreground">
            در حال بررسی دسترسی...
          </p>
        </div>
      </div>
    );
  }

  if (!canAccessRoute(user.role, pathname)) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center p-4">
        <Card className="w-full max-w-md border-stage-overdue/30">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-stage-overdue-bg text-stage-overdue">
              <ShieldAlertIcon className="size-6" />
            </div>
            <CardTitle className="text-lg">عدم دسترسی به این بخش</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">
              نقش فعلی شما ({ROLE_LABELS[user.role]}) مجوز مشاهده این صفحه را ندارد.
            </p>
            <Button
              type="button"
              onClick={() => router.replace("/")}
              className="min-h-[44px] w-full"
            >
              بازگشت به داشبورد
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
