"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeftIcon,
  Flower2Icon,
  LayersIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  TruckIcon,
} from "lucide-react";
import { AnimatedPersianNumber } from "@/components/shared/AnimatedPersianNumber";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPersianNumber, formatToman } from "@/lib/format/persian";
import { cn } from "@/lib/utils";

export interface FarmPipeline3DProps {
  coldStockBulbs: number;
  coldTotalReceived: number;
  greenhousePlantedBulbs: number;
  greenhouseHarvestedStems: number;
  distributionStockStems: number;
  distributionTotalDispatched: number;
  totalSoldStems: number;
  sales30dRevenue: number;
  className?: string;
}

type StageId = "cold_storage" | "greenhouse" | "distribution" | "sales";

interface PipelineStageNode {
  id: StageId;
  stepPersian: string;
  href: string;
  label: string;
  subtitle: string;
  value: number;
  unit: string;
  secondaryLabel: string;
  icon: typeof SnowflakeIcon;
  hexPrimary: string;
  hexBright: string;
  badgeClass: string;
  borderHoverClass: string;
  glowStyle: string;
}

function IsometricColdRoom({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-full w-full drop-shadow-[0_10px_18px_rgba(2,132,199,0.28)]"
    >
      <defs>
        <linearGradient
          id={`${uid}-cold-roof`}
          x1="28"
          y1="26"
          x2="92"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient
          id={`${uid}-cold-left`}
          x1="26"
          y1="40"
          x2="60"
          y2="78"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
        <linearGradient
          id={`${uid}-cold-glass`}
          x1="60"
          y1="42"
          x2="94"
          y2="74"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.34" />
        </linearGradient>
      </defs>

      {/* Pedestal glow shadow */}
      <ellipse
        cx="60"
        cy="82"
        rx="36"
        ry="10"
        fill="#38bdf8"
        fillOpacity="0.22"
      />
      {/* Isometric slab */}
      <polygon
        points="60,52 98,68 60,84 22,68"
        fill="#0c4a6e"
        fillOpacity="0.88"
        stroke="#38bdf8"
        strokeOpacity="0.4"
        strokeWidth="1"
      />

      {/* Interior stacked bulb crates visible through cold glass */}
      <g opacity="0.95">
        <polygon points="62,56 76,62 62,68 48,62" fill="#fde68a" />
        <polygon points="48,62 62,68 62,74 48,68" fill="#d97706" />
        <polygon points="62,68 76,62 76,68 62,74" fill="#f59e0b" />

        <polygon points="62,48 74,53 62,58 50,53" fill="#fef3c7" />
        <polygon points="50,53 62,58 62,64 50,59" fill="#b45309" />
        <polygon points="62,58 74,53 74,59 62,64" fill="#d97706" />
      </g>

      {/* Insulated left wall */}
      <polygon
        points="28,40 60,54 60,78 28,64"
        fill={`url(#${uid}-cold-left)`}
        stroke="#7dd3fc"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Frost cooling louvers */}
      <line
        x1="34"
        y1="50"
        x2="52"
        y2="58"
        stroke="#7dd3fc"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="34"
        y1="56"
        x2="52"
        y2="64"
        stroke="#38bdf8"
        strokeOpacity="0.85"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="34"
        y1="62"
        x2="47"
        y2="68"
        stroke="#bae6fd"
        strokeOpacity="0.65"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Translucent frost-glass right wall */}
      <polygon
        points="60,54 92,40 92,64 60,78"
        fill={`url(#${uid}-cold-glass)`}
        stroke="#bae6fd"
        strokeOpacity="0.72"
        strokeWidth="1"
      />
      {/* Glass frost specular streak */}
      <polygon
        points="66,53 74,49.5 74,69 66,72.5"
        fill="#ffffff"
        fillOpacity="0.2"
      />

      {/* Chamber roof */}
      <polygon
        points="60,26 92,40 60,54 28,40"
        fill={`url(#${uid}-cold-roof)`}
        stroke="#ffffff"
        strokeOpacity="0.75"
        strokeWidth="1"
      />

      {/* Roof condenser chiller unit */}
      <polygon points="60,22 76,29 60,36 44,29" fill="#f0f9ff" />
      <polygon points="44,29 60,36 60,41 44,34" fill="#0369a1" />
      <polygon points="60,36 76,29 76,34 60,41" fill="#0284c7" />
      <ellipse
        cx="55"
        cy="29"
        rx="4.2"
        ry="2"
        fill="#38bdf8"
        fillOpacity="0.55"
        stroke="#0284c7"
        strokeWidth="0.7"
      />
      <ellipse
        cx="65"
        cy="29"
        rx="4.2"
        ry="2"
        fill="#38bdf8"
        fillOpacity="0.55"
        stroke="#0284c7"
        strokeWidth="0.7"
      />

      {/* Cold mist shimmer spark */}
      <circle cx="88" cy="24" r="2.2" fill="#7dd3fc" fillOpacity="0.9" />
      <circle cx="32" cy="28" r="1.5" fill="#bae6fd" fillOpacity="0.75" />
    </svg>
  );
}

function IsometricGlasshouse({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-full w-full drop-shadow-[0_10px_18px_rgba(5,150,105,0.3)]"
    >
      <defs>
        <linearGradient
          id={`${uid}-gh-roof-a`}
          x1="28"
          y1="20"
          x2="60"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient
          id={`${uid}-gh-roof-b`}
          x1="60"
          y1="20"
          x2="92"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient
          id={`${uid}-gh-wall`}
          x1="26"
          y1="44"
          x2="94"
          y2="76"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      {/* Pedestal glow shadow */}
      <ellipse
        cx="60"
        cy="82"
        rx="37"
        ry="10"
        fill="#10b981"
        fillOpacity="0.25"
      />
      {/* Hydroponic foundation slab */}
      <polygon
        points="60,52 98,68 60,84 22,68"
        fill="#064e3b"
        fillOpacity="0.9"
        stroke="#34d399"
        strokeOpacity="0.5"
        strokeWidth="1"
      />

      {/* Interior cultivation rows with glowing ivory Lilium blooms */}
      <g>
        <polygon points="60,57 82,66 76,69 54,60" fill="#059669" />
        <polygon points="48,62 70,71 64,74 42,65" fill="#10b981" />
        <circle cx="58" cy="59" r="2.2" fill="#fef3c7" />
        <circle cx="67" cy="63" r="2.1" fill="#fffdf7" />
        <circle cx="75" cy="66" r="2" fill="#fde68a" />
        <circle cx="48" cy="64" r="2.1" fill="#fffdf7" />
        <circle cx="56" cy="68" r="2.2" fill="#fef3c7" />
        <circle cx="64" cy="71" r="2" fill="#fde68a" />
      </g>

      {/* Glass walls */}
      <polygon
        points="28,44 60,58 60,78 28,64"
        fill={`url(#${uid}-gh-wall)`}
        stroke="#6ee7b7"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      <polygon
        points="60,58 92,44 92,64 60,78"
        fill={`url(#${uid}-gh-wall)`}
        stroke="#a7f3d0"
        strokeOpacity="0.72"
        strokeWidth="1"
      />

      {/* Vertical aluminum mullions */}
      <line
        x1="44"
        y1="51"
        x2="44"
        y2="71"
        stroke="#6ee7b7"
        strokeOpacity="0.6"
        strokeWidth="0.9"
      />
      <line
        x1="76"
        y1="51"
        x2="76"
        y2="71"
        stroke="#a7f3d0"
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />

      {/* Pitched Venlo glass gable roof */}
      <polygon
        points="44,24 76,38 60,58 28,44"
        fill={`url(#${uid}-gh-roof-a)`}
        stroke="#d1fae5"
        strokeOpacity="0.85"
        strokeWidth="1"
      />
      <polygon
        points="44,24 60,18 92,44 76,38"
        fill={`url(#${uid}-gh-roof-b)`}
        stroke="#6ee7b7"
        strokeOpacity="0.7"
        strokeWidth="1"
      />
      {/* Front triangular glass gable */}
      <polygon
        points="76,38 92,44 60,58"
        fill="#a7f3d0"
        fillOpacity="0.32"
        stroke="#d1fae5"
        strokeOpacity="0.75"
        strokeWidth="0.9"
      />

      {/* Warm horticultural ridge grow-light beam */}
      <line
        x1="44"
        y1="24"
        x2="76"
        y2="38"
        stroke="#fde68a"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Botanical sparkle motes */}
      <circle cx="44" cy="20" r="2" fill="#fde68a" fillOpacity="0.95" />
      <circle cx="84" cy="26" r="1.7" fill="#6ee7b7" fillOpacity="0.85" />
    </svg>
  );
}

function IsometricDispatchHub({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-full w-full drop-shadow-[0_10px_18px_rgba(79,70,229,0.28)]"
    >
      <defs>
        <linearGradient
          id={`${uid}-dist-roof`}
          x1="28"
          y1="26"
          x2="92"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e0e7ff" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
        <linearGradient
          id={`${uid}-dist-left`}
          x1="28"
          y1="40"
          x2="60"
          y2="76"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <linearGradient
          id={`${uid}-dist-right`}
          x1="60"
          y1="44"
          x2="92"
          y2="74"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#3730a3" />
        </linearGradient>
      </defs>

      {/* Pedestal glow shadow */}
      <ellipse
        cx="60"
        cy="82"
        rx="36"
        ry="10"
        fill="#6366f1"
        fillOpacity="0.24"
      />
      {/* Tarmac logistics slab */}
      <polygon
        points="60,52 98,68 60,84 22,68"
        fill="#1e1b4b"
        fillOpacity="0.9"
        stroke="#818cf8"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Main cold-chain hub walls */}
      <polygon
        points="32,38 64,52 64,74 32,60"
        fill={`url(#${uid}-dist-left)`}
        stroke="#a5b4fc"
        strokeOpacity="0.5"
        strokeWidth="0.9"
      />
      <polygon
        points="64,52 92,40 92,62 64,74"
        fill={`url(#${uid}-dist-right)`}
        stroke="#c7d2fe"
        strokeOpacity="0.55"
        strokeWidth="0.9"
      />
      {/* Hub roof */}
      <polygon
        points="60,26 92,40 64,52 32,38"
        fill={`url(#${uid}-dist-roof)`}
        stroke="#ffffff"
        strokeOpacity="0.72"
        strokeWidth="1"
      />

      {/* Glowing LED status ribbon */}
      <polyline
        points="32,45 64,59 92,47"
        stroke="#c7d2fe"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Cantilevered dispatch canopy */}
      <polygon
        points="24,52 54,65 44,70 14,57"
        fill="#818cf8"
        fillOpacity="0.88"
        stroke="#e0e7ff"
        strokeOpacity="0.7"
        strokeWidth="0.9"
      />

      {/* Export Lilium stem cartons on dispatch bay */}
      <g>
        <polygon points="44,66 54,70 44,74 34,70" fill="#eef2ff" />
        <polygon points="34,70 44,74 44,79 34,75" fill="#4338ca" />
        <polygon points="44,74 54,70 54,75 44,79" fill="#6366f1" />
        {/* Emerald freshness seal on box */}
        <circle cx="44" cy="70" r="1.8" fill="#34d399" />

        <polygon points="56,71 64,74.5 56,78 48,74.5" fill="#e0e7ff" />
        <polygon points="48,74.5 56,78 56,82 48,78.5" fill="#3730a3" />
        <polygon points="56,78 64,74.5 64,78.5 56,82" fill="#4f46e5" />
      </g>

      {/* Loading bay doors */}
      <polygon
        points="70,56 80,52 80,66 70,70"
        fill="#1e1b4b"
        fillOpacity="0.75"
        stroke="#a5b4fc"
        strokeOpacity="0.65"
        strokeWidth="0.8"
      />
      <circle cx="85" cy="30" r="1.9" fill="#a5b4fc" fillOpacity="0.9" />
    </svg>
  );
}

function IsometricMarketHub({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-full w-full drop-shadow-[0_10px_18px_rgba(124,58,237,0.3)]"
    >
      <defs>
        <linearGradient
          id={`${uid}-sale-glass`}
          x1="28"
          y1="30"
          x2="88"
          y2="74"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ddd6fe" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient
          id={`${uid}-sale-roof`}
          x1="34"
          y1="26"
          x2="86"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f5f3ff" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient
          id={`${uid}-bar-gold`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Pedestal glow shadow */}
      <ellipse
        cx="60"
        cy="82"
        rx="36"
        ry="10"
        fill="#8b5cf6"
        fillOpacity="0.26"
      />
      {/* Boutique showroom slab */}
      <polygon
        points="60,52 98,68 60,84 22,68"
        fill="#2e1065"
        fillOpacity="0.9"
        stroke="#a78bfa"
        strokeOpacity="0.5"
        strokeWidth="1"
      />

      {/* Rising isometric revenue crystal pillars on terrace */}
      <g>
        {/* Pillar 1 */}
        <polygon points="34,54 41,57 34,60 27,57" fill="#c4b5fd" />
        <polygon points="27,57 34,60 34,69 27,66" fill="#6d28d9" />
        <polygon points="34,60 41,57 41,66 34,69" fill="#8b5cf6" />

        {/* Pillar 2 */}
        <polygon points="44,44 51,47 44,50 37,47" fill="#ddd6fe" />
        <polygon points="37,47 44,50 44,65 37,62" fill="#7c3aed" />
        <polygon points="44,50 51,47 51,62 44,65" fill="#a78bfa" />

        {/* Pillar 3 (Golden peak) */}
        <polygon points="54,32 61,35 54,38 47,35" fill="#fef3c7" />
        <polygon
          points="47,35 54,38 54,60 47,57"
          fill={`url(#${uid}-bar-gold)`}
        />
        <polygon points="54,38 61,35 61,57 54,60" fill="#f59e0b" />
      </g>

      {/* Boutique translucent glass display pavilion */}
      <polygon
        points="58,42 88,30 88,60 58,72"
        fill={`url(#${uid}-sale-glass)`}
        stroke="#ddd6fe"
        strokeOpacity="0.75"
        strokeWidth="1"
      />
      <polygon
        points="46,47 58,42 58,72 46,67"
        fill="#5b21b6"
        fillOpacity="0.48"
        stroke="#c4b5fd"
        strokeOpacity="0.55"
        strokeWidth="0.9"
      />
      <polygon
        points="76,25 88,30 58,42 46,37"
        fill={`url(#${uid}-sale-roof)`}
        stroke="#ffffff"
        strokeOpacity="0.78"
        strokeWidth="1"
      />

      {/* Glowing Lilium bouquet centerpiece inside boutique */}
      <circle cx="73" cy="52" r="7" fill="#fde68a" fillOpacity="0.22" />
      <path
        d="M73 61 L73 51"
        stroke="#34d399"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="73" cy="49" r="3" fill="#fffdf7" />
      <circle cx="70" cy="51.5" r="2.2" fill="#fef3c7" />
      <circle cx="76" cy="51.5" r="2.2" fill="#e9d5ff" />

      {/* Crown accent sparkles */}
      <circle cx="54" cy="24" r="2.2" fill="#fde68a" fillOpacity="0.95" />
      <circle cx="88" cy="22" r="1.6" fill="#c4b5fd" fillOpacity="0.85" />
    </svg>
  );
}

function StageIsometricSculpture({
  stageId,
  uid,
}: {
  stageId: StageId;
  uid: string;
}) {
  switch (stageId) {
    case "cold_storage":
      return <IsometricColdRoom uid={uid} />;
    case "greenhouse":
      return <IsometricGlasshouse uid={uid} />;
    case "distribution":
      return <IsometricDispatchHub uid={uid} />;
    case "sales":
      return <IsometricMarketHub uid={uid} />;
  }
}

function RtlFlowConduit({
  uid,
  fromColor,
  toColor,
  highlighted,
}: {
  uid: string;
  fromColor: string;
  toColor: string;
  highlighted: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="hidden w-5 shrink-0 items-center justify-center md:flex lg:w-8 xl:w-11"
    >
      <svg
        viewBox="0 0 44 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-9 w-full overflow-visible"
      >
        <defs>
          {/* Flows from Right (x=42, RTL start) to Left (x=4, RTL end) */}
          <linearGradient
            id={`${uid}-flow-grad`}
            x1="42"
            y1="18"
            x2="4"
            y2="18"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={fromColor} />
            <stop offset="100%" stopColor={toColor} />
          </linearGradient>
        </defs>

        {/* Soft ambient conduit halo */}
        <path
          d="M 42 18 L 8 18"
          stroke={`url(#${uid}-flow-grad)`}
          strokeWidth={highlighted ? 6 : 4}
          strokeOpacity={highlighted ? 0.32 : 0.16}
          strokeLinecap="round"
          className="transition-all duration-300"
        />

        {/* Static rail */}
        <path
          d="M 42 18 L 8 18"
          stroke={`url(#${uid}-flow-grad)`}
          strokeWidth="1.5"
          strokeOpacity="0.38"
          strokeLinecap="round"
        />

        {/* Animated luminous flow pulses (right-to-left along M 42 -> 8) */}
        <path
          d="M 42 18 L 8 18"
          stroke={`url(#${uid}-flow-grad)`}
          strokeWidth={highlighted ? 2.8 : 2.2}
          strokeDasharray="6 12"
          strokeLinecap="round"
          className="animate-pipeline-flow"
        />

        {/* RTL End Arrowhead pointing toward the next stage (left) */}
        <path
          d="M 13 13 L 6 18 L 13 23"
          stroke={toColor}
          strokeWidth={highlighted ? 2.2 : 1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-300"
        />
      </svg>
    </div>
  );
}

export function FarmPipeline3D({
  coldStockBulbs,
  coldTotalReceived,
  greenhousePlantedBulbs,
  greenhouseHarvestedStems,
  distributionStockStems,
  distributionTotalDispatched,
  totalSoldStems,
  sales30dRevenue,
  className,
}: FarmPipeline3DProps) {
  const uid = useId().replace(/:/g, "");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const stages: PipelineStageNode[] = [
    {
      id: "cold_storage",
      stepPersian: "۰۱",
      href: "/cold-storage",
      label: "سردخانه",
      subtitle: "نگهداری پیاز",
      value: coldStockBulbs,
      unit: "پیاز",
      secondaryLabel: `ورودی کل: ${formatPersianNumber(coldTotalReceived)}`,
      icon: SnowflakeIcon,
      hexPrimary: "#0284c7",
      hexBright: "#38bdf8",
      badgeClass:
        "bg-stage-cold-storage-bg text-stage-cold-storage border-stage-cold-storage/30",
      borderHoverClass:
        "hover:border-stage-cold-storage/50 focus-visible:ring-stage-cold-storage",
      glowStyle:
        "radial-gradient(circle at 50% 35%, rgb(56 189 248 / 0.16), transparent 70%)",
    },
    {
      id: "greenhouse",
      stepPersian: "۰۲",
      href: "/greenhouse",
      label: "گلخانه",
      subtitle: "کاشت و برداشت",
      value: greenhousePlantedBulbs,
      unit: "پیاز کاشته",
      secondaryLabel: `برداشت: ${formatPersianNumber(greenhouseHarvestedStems)} شاخه`,
      icon: Flower2Icon,
      hexPrimary: "#059669",
      hexBright: "#34d399",
      badgeClass:
        "bg-stage-greenhouse-bg text-stage-greenhouse border-stage-greenhouse/30",
      borderHoverClass:
        "hover:border-stage-greenhouse/50 focus-visible:ring-stage-greenhouse",
      glowStyle:
        "radial-gradient(circle at 50% 35%, rgb(52 211 153 / 0.18), transparent 70%)",
    },
    {
      id: "distribution",
      stepPersian: "۰۳",
      href: "/distribution",
      label: "مرکز پخش",
      subtitle: "آماده توزیع",
      value: distributionStockStems,
      unit: "شاخه",
      secondaryLabel: `ارسال کل: ${formatPersianNumber(distributionTotalDispatched)}`,
      icon: TruckIcon,
      hexPrimary: "#4f46e5",
      hexBright: "#818cf8",
      badgeClass:
        "bg-stage-distribution-bg text-stage-distribution border-stage-distribution/30",
      borderHoverClass:
        "hover:border-stage-distribution/50 focus-visible:ring-stage-distribution",
      glowStyle:
        "radial-gradient(circle at 50% 35%, rgb(129 140 248 / 0.16), transparent 70%)",
    },
    {
      id: "sales",
      stepPersian: "۰۴",
      href: "/sales",
      label: "فروش",
      subtitle: "بازار و درآمد",
      value: totalSoldStems,
      unit: "شاخه فروخته",
      secondaryLabel: formatToman(sales30dRevenue),
      icon: ShoppingBagIcon,
      hexPrimary: "#7c3aed",
      hexBright: "#a78bfa",
      badgeClass:
        "bg-stage-sales-bg text-stage-sales border-stage-sales/30",
      borderHoverClass:
        "hover:border-stage-sales/50 focus-visible:ring-stage-sales",
      glowStyle:
        "radial-gradient(circle at 50% 35%, rgb(167 139 250 / 0.17), transparent 70%)",
    },
  ];

  return (
    <Card
      className={cn(
        "relative overflow-hidden border-border bg-card shadow-xs",
        className
      )}
    >
      {/* Subtle isometric blueprint background texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 0%, rgb(4 120 87 / 0.10), transparent 45%), radial-gradient(circle at 85% 100%, rgb(124 58 237 / 0.08), transparent 45%), radial-gradient(rgb(148 163 184 / 0.22) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 22px 22px",
        }}
      />

      <CardHeader className="relative z-10 flex flex-row flex-wrap items-center justify-between gap-2 pb-3 text-start">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <LayersIcon className="size-4 text-primary" />
            <span>دستیار دیجیتال زنجیره تولید</span>
          </CardTitle>
          <CardDescription className="text-xs">
            جریان لحظه‌ای محصول در ۴ مرحله از سردخانه تا فروش — برای مشاهده
            جزئیات هر بخش لمس کنید
          </CardDescription>
        </div>

        <Badge
          variant="outline"
          className="gap-1.5 border-primary/25 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary"
        >
          <span className="size-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
          <span>جریان زنده</span>
        </Badge>
      </CardHeader>

      <CardContent className="relative z-10 space-y-3 pt-1">
        {/* Compact animated RTL flow bar visible on mobile (< md) */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-1.5 md:hidden"
        >
          <span className="text-[10px] font-semibold text-stage-cold-storage">
            سردخانه
          </span>
          <svg
            viewBox="0 0 120 12"
            fill="none"
            className="h-3 flex-1 overflow-visible"
          >
            <defs>
              <linearGradient
                id={`${uid}-mobile-flow`}
                x1="118"
                y1="6"
                x2="2"
                y2="6"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="35%" stopColor="#059669" />
                <stop offset="70%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <path
              d="M 116 6 L 6 6"
              stroke={`url(#${uid}-mobile-flow)`}
              strokeWidth="1.5"
              strokeOpacity="0.25"
              strokeLinecap="round"
            />
            <path
              d="M 116 6 L 6 6"
              stroke={`url(#${uid}-mobile-flow)`}
              strokeWidth="2"
              strokeDasharray="6 12"
              strokeLinecap="round"
              className="animate-pipeline-flow"
            />
            <path
              d="M 10 2.5 L 4 6 L 10 9.5"
              stroke="#7c3aed"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[10px] font-semibold text-stage-sales">
            فروش
          </span>
        </div>

        {/* Responsive Stage Container: 2x2 interactive stack on mobile, 4-stage horizontal RTL isometric flow on md+ */}
        <div className="grid grid-cols-2 gap-2.5 md:flex md:flex-row md:items-stretch md:gap-0">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            const nextStage = stages[idx + 1];
            const conduitHighlighted =
              activeIndex === idx || activeIndex === idx + 1;

            return (
              <div
                key={stage.id}
                className="flex min-w-0 md:flex-1 md:flex-row md:items-center"
              >
                <Link
                  href={stage.href}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  className={cn(
                    "group relative flex min-h-[44px] w-full min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-background/85 p-3 text-start backdrop-blur-xs transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 motion-safe:hover:-translate-y-1.5 motion-safe:focus-visible:-translate-y-1 hover:shadow-lg lg:p-3.5",
                    stage.borderHoverClass
                  )}
                >
                  {/* Hover stage aura */}
                  <div
                    aria-hidden="true"
                    style={{ background: stage.glowStyle }}
                    className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  {/* Top Row: Step Pill + Stage Icon */}
                  <div className="relative z-10 flex items-center justify-between gap-1.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold tabular-nums",
                        stage.badgeClass
                      )}
                    >
                      <Icon className="size-3 shrink-0" />
                      <span>{stage.stepPersian}</span>
                    </span>
                    <ArrowUpLeftIcon
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-muted-foreground/60 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                    />
                  </div>

                  {/* Isometric 3D Architectural Sculpture */}
                  <div className="relative z-10 mx-auto my-1.5 h-20 w-24 transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105 lg:h-24 lg:w-28">
                    <StageIsometricSculpture stageId={stage.id} uid={uid} />
                  </div>

                  {/* Live Metrics & Stage Info */}
                  <div className="relative z-10 space-y-0.5 text-start">
                    <div className="flex items-baseline justify-between gap-1">
                      <p className="truncate text-xs font-bold text-foreground lg:text-sm">
                        {stage.label}
                      </p>
                      <span className="hidden truncate text-[10px] text-muted-foreground xl:inline">
                        {stage.subtitle}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-1">
                      <AnimatedPersianNumber
                        value={stage.value}
                        className="text-base font-extrabold tracking-tight text-foreground lg:text-lg"
                      />
                      <span className="text-[10px] font-medium text-muted-foreground lg:text-[11px]">
                        {stage.unit}
                      </span>
                    </div>

                    <p className="truncate text-[10px] font-medium text-muted-foreground tabular-nums lg:text-[11px]">
                      {stage.secondaryLabel}
                    </p>
                  </div>
                </Link>

                {nextStage && (
                  <RtlFlowConduit
                    uid={`${uid}-c-${idx}`}
                    fromColor={stage.hexBright}
                    toColor={nextStage.hexBright}
                    highlighted={conduitHighlighted}
                  />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
