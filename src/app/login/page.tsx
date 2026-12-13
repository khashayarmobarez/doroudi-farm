import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">ورود به سیستم</CardTitle>
          <CardDescription>مزرعه درودي — سیستم مدیریت عمليات</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">نام کاربری</Label>
              <Input id="username" type="text" placeholder="md@doroudi.ir" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input id="password" type="password" />
            </div>
            <Button type="submit" className="w-full">ورود</Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            بازگشت به داشبورد
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
