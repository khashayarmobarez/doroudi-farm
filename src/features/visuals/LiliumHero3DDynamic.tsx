"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import type { LiliumHero3DProps } from "./LiliumHero3D";

export function LiliumHero3DSkeleton({
  className,
  variant = "full",
}: Pick<LiliumHero3DProps, "className" | "variant">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#2d1947] via-[#1a0f29] to-zinc-950",
        className
      )}
    >
      <div
        className={cn(
          "animate-botanical-glow rounded-full blur-3xl",
          variant === "compact" ? "size-56 sm:size-64" : "size-64 md:size-80"
        )}
        style={{
          background:
            "radial-gradient(circle, rgb(114 76 160 / 0.42) 0%, rgb(251 191 36 / 0.14) 50%, transparent 72%)",
        }}
      />
      <div
        className={cn(
          "absolute rounded-full border border-[#c4b5fd]/25",
          variant === "compact" ? "size-44 sm:size-52" : "size-52 md:size-64"
        )}
      />
      <div
        className={cn(
          "absolute rounded-full border border-dashed border-amber-200/20",
          variant === "compact" ? "size-56 sm:size-64" : "size-64 md:size-80"
        )}
      />
    </div>
  );
}

const DynamicLiliumHero3D = dynamic<LiliumHero3DProps>(
  () => import("./LiliumHero3D"),
  {
    ssr: false,
    loading: () => <LiliumHero3DSkeleton />,
  }
);

export function LiliumHero3DDynamic({
  className,
  variant = "full",
  interactive = true,
}: LiliumHero3DProps) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <DynamicLiliumHero3D variant={variant} interactive={interactive} />
    </div>
  );
}

export default LiliumHero3DDynamic;
