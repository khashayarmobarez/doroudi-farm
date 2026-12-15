"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

export function TiltCard({
  children,
  className,
  maxTiltDeg = 5,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const el = cardRef.current;
    if (!el) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;

    const rotateY = (normX - 0.5) * (maxTiltDeg * 2);
    const rotateX = (0.5 - normY) * (maxTiltDeg * 2);

    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(2px)`;
    el.style.setProperty("--glare-x", `${(normX * 100).toFixed(1)}%`);
    el.style.setProperty("--glare-y", `${(normY * 100).toFixed(1)}%`);
    el.style.setProperty("--glare-opacity", "1");
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) {
      return;
    }
    el.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
    el.style.setProperty("--glare-opacity", "0");
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--glare-x": "50%",
          "--glare-y": "50%",
          "--glare-opacity": "0",
        } as React.CSSProperties
      }
      className={cn(
        "relative rounded-xl transition-transform duration-200 ease-out will-change-transform",
        className
      )}
    >
      {children}
      <div
        aria-hidden="true"
        style={{
          opacity: "var(--glare-opacity)",
          background:
            "radial-gradient(240px circle at var(--glare-x) var(--glare-y), rgb(114 76 160 / 0.14), transparent 75%)",
        }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
      />
    </div>
  );
}
