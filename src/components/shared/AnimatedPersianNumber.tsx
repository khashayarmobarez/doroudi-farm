"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { formatPersianNumber } from "@/lib/format/persian";

interface AnimatedPersianNumberProps {
  value: number;
  durationMs?: number;
  formatter?: (val: number) => string;
  className?: string;
}

export function AnimatedPersianNumber({
  value,
  durationMs = 650,
  formatter = formatPersianNumber,
  className,
}: AnimatedPersianNumberProps) {
  const [displayValue, setDisplayValue] = useState<number>(0);
  const currentRef = useRef<number>(0);

  useEffect(() => {
    if (!Number.isFinite(value)) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const startVal = currentRef.current;
    const delta = value - startVal;

    if (prefersReducedMotion || durationMs <= 0 || delta === 0) {
      const raf = window.requestAnimationFrame(() => {
        currentRef.current = value;
        setDisplayValue(value);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let startTime: number | null = null;
    let frameId = 0;

    const tick = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + delta * eased);

      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value, durationMs]);

  const rendered = Number.isFinite(value) ? formatter(displayValue) : "—";

  return <span className={cn("tabular-nums", className)}>{rendered}</span>;
}
