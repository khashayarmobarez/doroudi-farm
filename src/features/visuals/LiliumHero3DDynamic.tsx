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
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900/90 to-zinc-950",
        className
      )}
    >
      <div
        className={cn(
          "animate-botanical-glow rounded-full blur-3xl",
          variant === "compact" ? "size-36" : "size-64 md:size-80"
        )}
        style={{
          background:
            "radial-gradient(circle, rgb(16 185 129 / 0.35) 0%, rgb(251 191 36 / 0.14) 50%, transparent 72%)",
        }}
      />
      <div
        className={cn(
          "absolute rounded-full border border-emerald-400/20",
          variant === "compact" ? "size-28" : "size-52 md:size-64"
        )}
      />
      <div
        className={cn(
          "absolute rounded-full border border-dashed border-amber-200/20",
          variant === "compact" ? "size-36" : "size-64 md:size-80"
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
