import Link from "next/link";
import { SproutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <SproutIcon className="size-6" />
          </div>
          <CardTitle className="text-2xl font-bold">ورود به سیستم</CardTitle>
          <CardDescription>مزرعه درودی — سیستم مدیریت عملیات</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="space-y-2 text-start">
              <Label htmlFor="username">نام کاربری یا ایمیل</Label>
              <Input
                id="username"
                type="email"
                dir="ltr"
                placeholder="md@doroudi.ir"
                className="min-h-[44px] text-start"
              />
            </div>
            <div className="space-y-2 text-start">
              <Label htmlFor="password">رمز عبور</Label>
              <Input
                id="password"
                type="password"
                dir="ltr"
                className="min-h-[44px]"
              />
            </div>
            <Button type="submit" className="min-h-[44px] w-full">
              ورود
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-center">
          <Link
            href="/"
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            بازگشت به داشبورد
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
