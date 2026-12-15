import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  tone?: "on-primary" | "on-dark" | "default";
  className?: string;
}

/**
 * Renders the Doroudi Farm lotus emblem from `/lotus.png` with contrast-safe
 * color inversion matching the container surface.
 */
export function BrandLogo({
  tone = "on-primary",
  className,
}: BrandLogoProps) {
  const toneClass =
    tone === "on-primary"
      ? "brightness-0 invert dark:invert-0"
      : tone === "on-dark"
        ? "brightness-0 invert"
        : "dark:invert";

  return (
    <Image
      src="/lotus.png"
      alt=""
      aria-hidden="true"
      width={40}
      height={40}
      className={cn("size-5 object-contain select-none", toneClass, className)}
    />
  );
}
