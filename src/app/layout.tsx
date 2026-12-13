"use client";

import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import { DirectionProvider } from "@radix-ui/react-direction";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Sonner } from "sonner";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "مزرعه درودی",
  description: "سيستم مدیریت procesos مزرعه درودي",
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <DirectionProvider dir="rtl">
          <QueryClientProvider client={queryClient}>
            {children}
            {/* RTL-positioned toasts anchored at the logical end side (left in RTL) */}
            <Sonner richColors position="bottom-left" />
          </QueryClientProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}
