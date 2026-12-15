"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export interface LiliumHero3DProps {
  className?: string;
  /** "full" for desktop showcase canvas, "compact" for mobile hero banner */
  variant?: "full" | "compact";
  /** Enable pointer/touch parallax interaction (default: true) */
  interactive?: boolean;
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * Generates a procedurally sculpted oriental Lilium tepal (petal or sepal)
 * with authentic lance-ovate width tapering, recessed midrib, gentle cupping,
 * graceful outward recurve, ruffled edges, and botanical vertex color shading.
 */
function createLilyTepalGeometry(options: {
  length: number;
  maxWidth: number;
  flare: number;
  recurve: number;
  ruffleAmp: number;
  rufflePhase: number;
  tipTint: THREE.Color;
}): THREE.BufferGeometry {
  const { length, maxWidth, flare, recurve, ruffleAmp, rufflePhase, tipTint } =
    options;
  const uSegments = 18;
  const vSegments = 30;
  const cols = uSegments + 1;
  const rows = vSegments + 1;

  const positions = new Float32Array(cols * rows * 3);
  const colors = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  const throatColor = new THREE.Color("#724CA0").lerp(
    new THREE.Color("#c084fc"),
    0.35
  );
  const midribColor = new THREE.Color("#ddd6fe");
  const ivoryColor = new THREE.Color("#fffdf9");
  const tempColor = new THREE.Color();

  let pIdx = 0;
  let cIdx = 0;
  let uvIdx = 0;

  for (let iv = 0; iv <= vSegments; iv++) {
    const v = iv / vSegments;
    // Lance-ovate width silhouette peaking around v ≈ 0.42
    const widthEnvelope = Math.pow(
      Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.72))),
      0.86
    );
    const halfWidth = maxWidth * 0.5 * widthEnvelope;

    // Outward flare + classic Lilium recurve beyond the midpoint
    const recurveT = Math.max(0, (v - 0.42) / 0.58);
    const zBase =
      flare * Math.pow(v, 1.48) + recurve * Math.pow(recurveT, 2.25);

    // Subtle graceful droop as the petal arches outward
    const yBase = length * (v - 0.17 * Math.pow(v, 2.75));
    const midEnvelope = Math.sin(Math.PI * v);

    for (let iu = 0; iu <= uSegments; iu++) {
      const uNorm = iu / uSegments;
      const u = uNorm * 2 - 1; // -1 to +1
      const absU = Math.abs(u);

      const x = u * halfWidth;

      // Recessed longitudinal midrib groove + transverse petal cupping
      const midribGroove = -0.055 * Math.exp(-u * u * 16) * midEnvelope;
      const cupping = -0.145 * (1 - u * u) * midEnvelope;

      // Delicate organic margin ruffle near petal edges
      const ruffle =
        ruffleAmp *
        Math.sin(v * Math.PI * 5.2 + rufflePhase) *
        Math.pow(absU, 1.85) *
        midEnvelope;

      const z = zBase + cupping + midribGroove + ruffle;
      const y = yBase + 0.02 * (1 - u * u) * midEnvelope;

      positions[pIdx++] = x;
      positions[pIdx++] = y;
      positions[pIdx++] = z;

      uvs[uvIdx++] = uNorm;
      uvs[uvIdx++] = v;

      // Botanical color blend: jade throat -> midrib nectar guide -> luminous ivory -> soft pearl/champagne tip
      const throatBlend = Math.max(0, 1 - v / 0.32);
      const nectarGuide =
        Math.exp(-u * u * 14) * Math.max(0, 1 - v / 0.65) * 0.42;
      const tipBlend = Math.pow(Math.max(0, (v - 0.62) / 0.38), 1.6) * 0.55;

      tempColor.copy(ivoryColor);
      tempColor.lerp(midribColor, nectarGuide);
      tempColor.lerp(throatColor, Math.pow(throatBlend, 1.45) * 0.82);
      tempColor.lerp(tipTint, tipBlend);

      colors[cIdx++] = tempColor.r;
      colors[cIdx++] = tempColor.g;
      colors[cIdx++] = tempColor.b;
    }
  }

  for (let iv = 0; iv < vSegments; iv++) {
    for (let iu = 0; iu < uSegments; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = (iv + 1) * cols + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates a slender curved lanceolate lily leaf.
 */
function createLilyLeafGeometry(
  length: number,
  maxWidth: number
): THREE.BufferGeometry {
  const uSegments = 8;
  const vSegments = 16;
  const cols = uSegments + 1;
  const rows = vSegments + 1;

  const positions = new Float32Array(cols * rows * 3);
  const indices: number[] = [];

  let pIdx = 0;
  for (let iv = 0; iv <= vSegments; iv++) {
    const v = iv / vSegments;
    const widthEnv = Math.sin(Math.PI * Math.pow(v, 0.78));
    const halfW = maxWidth * 0.5 * widthEnv;
    const y = length * (v - 0.28 * Math.pow(v, 2.2));
    const z = length * 0.58 * Math.pow(v, 1.65);

    for (let iu = 0; iu <= uSegments; iu++) {
      const u = (iu / uSegments) * 2 - 1;
      const cup = -0.045 * (1 - u * u) * Math.sin(Math.PI * v);
      positions[pIdx++] = u * halfW;
      positions[pIdx++] = y;
      positions[pIdx++] = z + cup;
    }
  }

  for (let iv = 0; iv < vSegments; iv++) {
    for (let iu = 0; iu < uSegments; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = (iv + 1) * cols + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates a soft circular radial-glow sprite texture for drifting pollen motes.
 */
function createGlowParticleTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.28, "rgba(254, 243, 199, 0.85)");
  gradient.addColorStop(0.62, "rgba(110, 231, 183, 0.25)");
  gradient.addColorStop(1, "rgba(4, 120, 87, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Graceful luxury SVG botanical fallback displayed when WebGL is unavailable,
 * while the 3D canvas initializes, or when `prefers-reduced-motion: reduce` is enabled.
 */
function LiliumBotanicalFallback({
  variant = "full",
}: {
  variant?: "full" | "compact";
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      {/* Ambient emerald & warm gold halo */}
      <div
        className={cn(
          "animate-botanical-glow absolute rounded-full blur-3xl",
          variant === "compact" ? "size-56 sm:size-64" : "size-72 md:size-96"
        )}
        style={{
          background:
            "radial-gradient(circle, rgb(114 76 160 / 0.42) 0%, rgb(251 191 36 / 0.15) 45%, transparent 72%)",
        }}
      />

      <svg
        viewBox="0 0 360 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "relative z-10 drop-shadow-[0_18px_40px_rgba(114,76,160,0.48)]",
          variant === "compact" ? "size-52 sm:size-60" : "size-64 md:size-80"
        )}
      >
        <defs>
          <radialGradient id="lilium-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#a78bfa" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#3B2356" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="lilium-petal-outer"
            x1="180"
            y1="180"
            x2="180"
            y2="34"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.88" />
            <stop offset="30%" stopColor="#f5f3ff" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#fffdf9" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient
            id="lilium-petal-inner"
            x1="180"
            y1="180"
            x2="180"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#724CA0" stopOpacity="0.92" />
            <stop offset="28%" stopColor="#faf5ff" stopOpacity="0.96" />
            <stop offset="85%" stopColor="#fffef9" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient
            id="lilium-stem"
            x1="180"
            y1="190"
            x2="180"
            y2="345"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>

        {/* Glasshouse orbital meridian rings */}
        <circle
          cx="180"
          cy="170"
          r="138"
          stroke="#c4b5fd"
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <ellipse
          cx="180"
          cy="170"
          rx="148"
          ry="58"
          transform="rotate(-24 180 170)"
          stroke="#ddd6fe"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <ellipse
          cx="180"
          cy="170"
          rx="132"
          ry="44"
          transform="rotate(28 180 170)"
          stroke="#fcd34d"
          strokeOpacity="0.24"
          strokeWidth="0.9"
        />

        {/* Stem and leaves */}
        <path
          d="M180 185 C177 235 186 285 178 342"
          stroke="url(#lilium-stem)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M180 250 C145 232 122 240 105 266 C135 268 160 264 180 256 Z"
          fill="#059669"
          fillOpacity="0.72"
        />
        <path
          d="M181 278 C218 258 242 268 258 294 C228 294 202 290 181 284 Z"
          fill="#047857"
          fillOpacity="0.78"
        />

        {/* Soft glowing heart backdrop */}
        <circle cx="180" cy="166" r="88" fill="url(#lilium-core-glow)" />

        {/* 3 Outer sepals */}
        {[30, 150, 270].map((deg) => (
          <g key={`outer-${deg}`} transform={`rotate(${deg} 180 166)`}>
            <path
              d="M180 166 C152 132 150 76 180 34 C210 76 208 132 180 166 Z"
              fill="url(#lilium-petal-outer)"
              fillOpacity="0.86"
              stroke="#e9d5ff"
              strokeOpacity="0.5"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* 3 Inner petals */}
        {[90, 210, 330].map((deg) => (
          <g key={`inner-${deg}`} transform={`rotate(${deg} 180 166)`}>
            <path
              d="M180 166 C146 128 146 78 180 42 C214 78 214 128 180 166 Z"
              fill="url(#lilium-petal-inner)"
              fillOpacity="0.94"
              stroke="#ffffff"
              strokeOpacity="0.6"
              strokeWidth="1.1"
            />
            <path
              d="M180 162 L180 76"
              stroke="#a78bfa"
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* 6 Golden stamens */}
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={`stamen-${deg}`} transform={`rotate(${deg} 180 166)`}>
            <path
              d="M180 166 Q186 140 192 122"
              stroke="#ede9fe"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="193"
              cy="119"
              rx="6"
              ry="3"
              transform="rotate(-25 193 119)"
              fill="#f59e0b"
              stroke="#fef3c7"
              strokeWidth="0.8"
            />
          </g>
        ))}

        {/* Central pistil heart */}
        <circle cx="180" cy="166" r="8" fill="#fef3c7" fillOpacity="0.92" />
        <circle cx="180" cy="166" r="4" fill="#724CA0" />

        {/* Ambient golden & amethyst pollen motes */}
        <circle cx="102" cy="108" r="2.4" fill="#fde68a" fillOpacity="0.85" />
        <circle cx="258" cy="112" r="2" fill="#c4b5fd" fillOpacity="0.85" />
        <circle cx="268" cy="216" r="2.6" fill="#fde68a" fillOpacity="0.75" />
        <circle cx="94" cy="212" r="1.8" fill="#a78bfa" fillOpacity="0.8" />
        <circle cx="222" cy="68" r="1.6" fill="#fef3c7" fillOpacity="0.7" />
        <circle cx="136" cy="74" r="1.8" fill="#c4b5fd" fillOpacity="0.75" />
      </svg>
    </div>
  );
}

export function LiliumHero3D({
  className,
  variant = "full",
  interactive = true,
}: LiliumHero3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion) {
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const glContext = renderer.getContext();
    if (!glContext) {
      renderer.dispose();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.opacity = "0";
    canvas.style.transition = "opacity 500ms ease-out";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    // Track disposable GPU resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      geometries.push(geo);
      return geo;
    };
    const trackMat = <T extends THREE.Material>(mat: T): T => {
      materials.push(mat);
      return mat;
    };

    const scene = new THREE.Scene();

    const initialWidth = Math.max(container.clientWidth, 1);
    const initialHeight = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(
      variant === "compact" ? 36 : 34,
      initialWidth / initialHeight,
      0.1,
      50
    );

    const applyCameraFraming = (width: number, height: number) => {
      const aspect = width / Math.max(height, 1);
      camera.aspect = aspect;

      // Adapt distance gracefully across tall split panes, square boxes, and taller mobile banners
      const baseZ = variant === "compact" ? 5.95 : 6.2;
      const aspectAdjust = aspect < 0.85 ? (0.85 - aspect) * 2.2 : 0;
      camera.position.set(0, variant === "compact" ? 0.48 : 0.45, baseZ + aspectAdjust);
      camera.lookAt(0, variant === "compact" ? 0.34 : 0.25, 0);
      camera.updateProjectionMatrix();
    };

    applyCameraFraming(initialWidth, initialHeight);
    renderer.setSize(initialWidth, initialHeight, false);

    // Botanical Studio Lighting
    const hemiLight = new THREE.HemisphereLight("#f5f3ff", "#1a0f29", 1.2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#fff9f0", 2.25);
    keyLight.position.set(3.2, 4.8, 4.6);
    scene.add(keyLight);

    const amethystRimLight = new THREE.DirectionalLight("#c084fc", 2.0);
    amethystRimLight.position.set(-4.2, 2.4, -3.5);
    scene.add(amethystRimLight);

    const coolBackLight = new THREE.PointLight("#724CA0", 1.75, 14, 1.8);
    coolBackLight.position.set(2.8, -1.6, -3.2);
    scene.add(coolBackLight);

    // Warm golden heart glow nestled inside the Lilium petals
    const throatLight = new THREE.PointLight("#fbbf24", 2.2, 5.2, 1.6);
    throatLight.position.set(0, 0.78, 0.35);
    scene.add(throatLight);

    // Master interactive rig
    const heroRig = new THREE.Group();
    scene.add(heroRig);

    // Botanical stem + bloom assembly
    const flowerAssembly = new THREE.Group();
    flowerAssembly.position.set(0, variant === "compact" ? 0.1 : -0.15, 0);
    heroRig.add(flowerAssembly);

    // 1. Curved Main Botanical Stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -2.55, -0.22),
      new THREE.Vector3(-0.04, -1.55, -0.08),
      new THREE.Vector3(0.03, -0.55, 0.02),
      new THREE.Vector3(0, 0.24, 0.06),
    ]);
    const stemGeo = trackGeo(new THREE.TubeGeometry(stemCurve, 28, 0.052, 10, false));
    const stemMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#065f46",
        roughness: 0.45,
        metalness: 0.08,
      })
    );
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    flowerAssembly.add(stemMesh);

    // Receptacle collar connecting stem to bloom
    const calyxGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.34, 12));
    calyxGeo.rotateX(Math.PI);
    const calyxMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#059669",
        roughness: 0.4,
        metalness: 0.05,
      })
    );
    const calyxMesh = new THREE.Mesh(calyxGeo, calyxMat);
    calyxMesh.position.set(0, 0.22, 0.06);
    flowerAssembly.add(calyxMesh);

    // 2. Spiral Lanceolate Lily Leaves
    const leafGeo = trackGeo(createLilyLeafGeometry(1.18, 0.28));
    const leafMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: "#047857",
        roughness: 0.32,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        side: THREE.DoubleSide,
      })
    );

    const leafSpecs = [
      { y: -0.75, rotY: 0.55, tiltX: 0.52, scale: 0.92 },
      { y: -1.18, rotY: 2.65, tiltX: 0.62, scale: 1.05 },
      { y: -1.62, rotY: 4.55, tiltX: 0.58, scale: 1.0 },
      { y: -2.02, rotY: 1.25, tiltX: 0.68, scale: 0.85 },
    ];

    for (const spec of leafSpecs) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(0, spec.y, -0.02);
      leaf.rotation.set(spec.tiltX, spec.rotY, 0);
      leaf.scale.setScalar(spec.scale);
      flowerAssembly.add(leaf);
    }

    // 3. Secondary Closed Lilium Bud (authentic commercial stem silhouette)
    const budPedicelCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, -0.42, 0.02),
      new THREE.Vector3(0.45, -0.08, -0.18),
      new THREE.Vector3(0.78, 0.38, -0.25),
    ]);
    const budPedicelGeo = trackGeo(
      new THREE.TubeGeometry(budPedicelCurve, 16, 0.026, 8, false)
    );
    flowerAssembly.add(new THREE.Mesh(budPedicelGeo, stemMat));

    const budPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.075, 0.08),
      new THREE.Vector2(0.165, 0.26),
      new THREE.Vector2(0.145, 0.5),
      new THREE.Vector2(0.06, 0.72),
      new THREE.Vector2(0.001, 0.82),
    ];
    const budGeo = trackGeo(new THREE.LatheGeometry(budPoints, 18));
    const budMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: "#faf5ff",
        emissive: "#3B2356",
        emissiveIntensity: 0.18,
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.42,
        sheen: 0.55,
        sheenColor: new THREE.Color("#d8b4fe"),
      })
    );
    const budMesh = new THREE.Mesh(budGeo, budMat);
    budMesh.position.set(0.76, 0.36, -0.25);
    budMesh.rotation.set(0.18, 0.2, -0.52);
    flowerAssembly.add(budMesh);

    // 4. Primary Lilium Bloom Head (tilted subtly toward viewer)
    const bloomHead = new THREE.Group();
    bloomHead.position.set(0, 0.34, 0.08);
    bloomHead.rotation.set(0.56, 0.14, -0.06);
    flowerAssembly.add(bloomHead);

    // Inner whorl (3 broader translucent porcelain-ivory petals with warm champagne tip & amethyst heart)
    const innerPetalGeo = trackGeo(
      createLilyTepalGeometry({
        length: 1.88,
        maxWidth: 0.68,
        flare: 0.62,
        recurve: 0.58,
        ruffleAmp: 0.032,
        rufflePhase: 0.4,
        tipTint: new THREE.Color("#fef3c7"),
      })
    );
    const innerPetalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.2,
        metalness: 0.02,
        transmission: 0.24,
        thickness: 0.45,
        ior: 1.38,
        sheen: 0.72,
        sheenRoughness: 0.36,
        sheenColor: new THREE.Color("#e9d5ff"),
        clearcoat: 0.38,
        clearcoatRoughness: 0.2,
        iridescence: 0.22,
        emissive: new THREE.Color("#3B2356"),
        emissiveIntensity: 0.12,
        side: THREE.DoubleSide,
      })
    );

    // Outer whorl (3 sleeker sepals with soft lilac-pearl sheen)
    const outerSepalGeo = trackGeo(
      createLilyTepalGeometry({
        length: 1.82,
        maxWidth: 0.56,
        flare: 0.72,
        recurve: 0.62,
        ruffleAmp: 0.02,
        rufflePhase: 2.1,
        tipTint: new THREE.Color("#ede9fe"),
      })
    );
    const outerSepalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.24,
        metalness: 0.02,
        transmission: 0.18,
        thickness: 0.38,
        ior: 1.36,
        sheen: 0.6,
        sheenRoughness: 0.38,
        sheenColor: new THREE.Color("#c4b5fd"),
        clearcoat: 0.3,
        clearcoatRoughness: 0.26,
        emissive: new THREE.Color("#4c1d95"),
        emissiveIntensity: 0.12,
        side: THREE.DoubleSide,
      })
    );

    for (let i = 0; i < 3; i++) {
      const innerPivot = new THREE.Group();
      innerPivot.rotation.y = (i * Math.PI * 2) / 3;
      const innerMesh = new THREE.Mesh(innerPetalGeo, innerPetalMat);
      innerMesh.rotation.x = 0.22;
      innerMesh.position.y = 0.03;
      innerPivot.add(innerMesh);
      bloomHead.add(innerPivot);

      const outerPivot = new THREE.Group();
      outerPivot.rotation.y = (i * Math.PI * 2) / 3 + Math.PI / 3;
      const outerMesh = new THREE.Mesh(outerSepalGeo, outerSepalMat);
      outerMesh.rotation.x = 0.32;
      outerMesh.position.y = -0.01;
      outerPivot.add(outerMesh);
      bloomHead.add(outerPivot);
    }

    // 5. Six Golden Stamens & Central Pistil
    const filamentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f5f3ff",
        emissive: "#5b21b6",
        emissiveIntensity: 0.2,
        roughness: 0.35,
      })
    );
    const antherGeo = trackGeo(new THREE.CapsuleGeometry(0.038, 0.145, 6, 12));
    const antherMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#f59e0b",
        emissive: "#d97706",
        emissiveIntensity: 0.62,
        roughness: 0.36,
        metalness: 0.18,
      })
    );

    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6 + Math.PI / 6;
      const radialSpread = 0.36 + (i % 2) * 0.05;
      const height = 1.05 + (i % 2) * 0.08;

      const filamentCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(angle) * 0.04, 0.05, Math.sin(angle) * 0.04),
        new THREE.Vector3(
          Math.cos(angle) * radialSpread * 0.55,
          height * 0.56,
          Math.sin(angle) * radialSpread * 0.55
        ),
        new THREE.Vector3(
          Math.cos(angle) * radialSpread,
          height,
          Math.sin(angle) * radialSpread
        ),
      ]);
      const filamentGeo = trackGeo(
        new THREE.TubeGeometry(filamentCurve, 14, 0.013, 6, false)
      );
      bloomHead.add(new THREE.Mesh(filamentGeo, filamentMat));

      const anther = new THREE.Mesh(antherGeo, antherMat);
      anther.position.set(
        Math.cos(angle) * radialSpread,
        height + 0.02,
        Math.sin(angle) * radialSpread
      );
      // Versatile T-shaped lily anther orientation
      anther.rotation.set(
        Math.cos(angle) * 0.55 + 0.9,
        -angle,
        Math.sin(angle) * 0.45 + 0.7
      );
      bloomHead.add(anther);
    }

    // Central Pistil + Trilobed Stigma
    const pistilCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(0.03, 0.62, 0.02),
      new THREE.Vector3(-0.02, 1.24, 0.04),
    ]);
    const pistilGeo = trackGeo(
      new THREE.TubeGeometry(pistilCurve, 16, 0.019, 8, false)
    );
    bloomHead.add(new THREE.Mesh(pistilGeo, filamentMat));

    const stigmaLobeGeo = trackGeo(new THREE.SphereGeometry(0.042, 10, 10));
    const stigmaMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#d8b4fe",
        emissive: "#724CA0",
        emissiveIntensity: 0.48,
        roughness: 0.3,
      })
    );
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const lobe = new THREE.Mesh(stigmaLobeGeo, stigmaMat);
      lobe.position.set(
        -0.02 + Math.cos(a) * 0.03,
        1.27,
        0.04 + Math.sin(a) * 0.03
      );
      bloomHead.add(lobe);
    }

    // 6. Luxury Botanical Glasshouse Aura & Meridian Rings
    const auraGroup = new THREE.Group();
    auraGroup.position.set(0, 0.48, 0);
    heroRig.add(auraGroup);

    const domeBaseGeo = trackGeo(new THREE.IcosahedronGeometry(2.38, 1));
    const domeEdgesGeo = trackGeo(new THREE.EdgesGeometry(domeBaseGeo));
    const domeWireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: "#c4b5fd",
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    const domeWire = new THREE.LineSegments(domeEdgesGeo, domeWireMat);
    auraGroup.add(domeWire);

    const glassShellGeo = trackGeo(new THREE.SphereGeometry(2.34, 32, 24));
    const glassShellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: "#f5f3ff",
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: 0.055,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        depthWrite: false,
      })
    );
    auraGroup.add(new THREE.Mesh(glassShellGeo, glassShellMat));

    const emeraldRingGeo = trackGeo(new THREE.TorusGeometry(2.08, 0.007, 10, 96));
    const emeraldRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#c4b5fd",
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    );
    const emeraldRing = new THREE.Mesh(emeraldRingGeo, emeraldRingMat);
    emeraldRing.rotation.set(Math.PI * 0.38, 0.25, 0.15);
    auraGroup.add(emeraldRing);

    const goldRingGeo = trackGeo(new THREE.TorusGeometry(1.86, 0.0055, 10, 96));
    const goldRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#fde68a",
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.set(-Math.PI * 0.34, -0.4, 0.5);
    auraGroup.add(goldRing);

    // 7. Ambient Drifting Golden Pollen & Light Particles
    const particleCount = variant === "compact" ? 68 : 110;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount * 3); // radius, speed, phase

    const goldParticle = new THREE.Color("#fde68a");
    const emeraldParticle = new THREE.Color("#c4b5fd");
    const pearlParticle = new THREE.Color("#faf5ff");

    for (let i = 0; i < particleCount; i++) {
      // Deterministic golden-ratio spiral seeding (avoids noisy clumping)
      const t = i / particleCount;
      const theta = i * 2.3999632; // golden angle
      const radius = 0.65 + Math.sqrt(t) * 2.15;
      const y = (t - 0.5) * 4.4;

      particlePositions[i * 3] = Math.cos(theta) * radius;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = Math.sin(theta) * radius;

      particleSeeds[i * 3] = radius;
      particleSeeds[i * 3 + 1] = 0.12 + (i % 7) * 0.028;
      particleSeeds[i * 3 + 2] = theta;

      const c =
        i % 3 === 0
          ? goldParticle
          : i % 3 === 1
            ? emeraldParticle
            : pearlParticle;
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    particleGeo.setAttribute(
      "color",
      new THREE.BufferAttribute(particleColors, 3)
    );

    const glowTexture = createGlowParticleTexture();
    if (glowTexture) {
      textures.push(glowTexture);
    }

    const particleMat = trackMat(
      new THREE.PointsMaterial({
        size: variant === "compact" ? 0.14 : 0.16,
        map: glowTexture ?? undefined,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    heroRig.add(particles);

    // Interactive pointer/touch parallax state
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) {
        return;
      }
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetPointer.x = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointer.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    if (interactive) {
      container.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      container.addEventListener("pointerleave", handlePointerLeave, {
        passive: true,
      });
    }

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !renderer) {
        return;
      }
      const width = Math.max(Math.round(entry.contentRect.width), 1);
      const height = Math.max(Math.round(entry.contentRect.height), 1);
      applyCameraFraming(width, height);
      renderer.setSize(width, height, false);
    });
    resizeObserver.observe(container);

    // Context loss safety
    let contextLost = false;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      canvas.style.opacity = "0";
      setWebglReady(false);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    // Animation loop (auto-pauses when browser tab is hidden)
    let rafId = 0;
    let isDisposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let hasShownCanvas = false;

    const animate = (now: number) => {
      if (isDisposed || contextLost) {
        return;
      }
      rafId = window.requestAnimationFrame(animate);

      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Smooth damped pointer interpolation
      const lerpAlpha = 1 - Math.exp(-dt * 4.5);
      currentPointer.x += (targetPointer.x - currentPointer.x) * lerpAlpha;
      currentPointer.y += (targetPointer.y - currentPointer.y) * lerpAlpha;

      // Gentle botanical idle rotation + pointer parallax tilt
      heroRig.rotation.y = elapsed * 0.22 + currentPointer.x * 0.42;
      heroRig.rotation.x =
        Math.sin(elapsed * 0.65) * 0.05 + currentPointer.y * 0.24;

      // Subtle living breath on the bloom
      flowerAssembly.position.y =
        (variant === "compact" ? 0.1 : -0.15) + Math.sin(elapsed * 0.9) * 0.07;
      bloomHead.rotation.z = -0.06 + Math.sin(elapsed * 0.7) * 0.035;

      // Counter-rotating luxury glasshouse aura rings
      domeWire.rotation.y = -elapsed * 0.08;
      domeWire.rotation.x = elapsed * 0.04;
      emeraldRing.rotation.z = 0.15 + elapsed * 0.14;
      goldRing.rotation.z = 0.5 - elapsed * 0.11;

      // Warm core pulse
      throatLight.intensity = 2.1 + Math.sin(elapsed * 1.8) * 0.32;

      // Drift golden pollen upward in a gentle helix
      const posAttr = particleGeo.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const radius = particleSeeds[i * 3];
        const speed = particleSeeds[i * 3 + 1];
        const phase = particleSeeds[i * 3 + 2];

        let y = posArray[i * 3 + 1] + speed * dt;
        if (y > 2.3) {
          y = -2.1;
        }
        const swirl = phase + elapsed * (0.14 + (i % 5) * 0.02);
        const radialPulse = radius + Math.sin(elapsed * 0.8 + phase) * 0.08;

        posArray[i * 3] = Math.cos(swirl) * radialPulse;
        posArray[i * 3 + 1] = y;
        posArray[i * 3 + 2] = Math.sin(swirl) * radialPulse;
      }
      posAttr.needsUpdate = true;

      renderer?.render(scene, camera);

      if (!hasShownCanvas) {
        hasShownCanvas = true;
        canvas.style.opacity = "1";
        setWebglReady(true);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      if (interactive) {
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
      }

      for (const geo of geometries) {
        geo.dispose();
      }
      for (const mat of materials) {
        mat.dispose();
      }
      for (const tex of textures) {
        tex.dispose();
      }
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [interactive, prefersReducedMotion, variant]);

  const showFallback = prefersReducedMotion || !webglReady;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative isolate h-full w-full overflow-hidden select-none",
        className
      )}
    >
      {/* Subtle botanical vignette depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(65% 65% at 50% 48%, rgb(16 185 129 / 0.14) 0%, rgb(0 59 50 / 0.24) 48%, transparent 82%)",
        }}
      />

      {/* Static SVG/CSS botanical fallback (also serves as smooth pre-WebGL backdrop) */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-500",
          showFallback ? "opacity-100" : "opacity-0"
        )}
      >
        <LiliumBotanicalFallback variant={variant} />
      </div>
    </div>
  );
}

export default LiliumHero3D;
