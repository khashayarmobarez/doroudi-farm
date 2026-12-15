import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import "./globals.css";

const dana = localFont({
  variable: "--font-dana",
  display: "swap",
  src: [
    {
      path: "./fonts/dana/dana-regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/dana/dana-medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/dana/dana-demibold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/dana/dana-bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/dana/dana-extrabold.ttf",
      weight: "800",
      style: "normal",
    },
  ],
});

export const metadata: Metadata = {
  title: "مزرعه درودی | سیستم مدیریت عملیات",
  description: "سیستم یکپارچه مدیریت سردخانه، گلخانه، توزیع و فروش مزرعه درودی",
  icons: {
    icon: "/lotus.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body
        className={`${dana.className} ${dana.variable} min-h-full flex flex-col bg-background text-foreground font-sans`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
