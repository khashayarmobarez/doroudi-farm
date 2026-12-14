# Remaining Tasks — Luxury 3D Agritech UI (Option 1)

Implementation roadmap for upgrading **`/login`** and **`/` (Dashboard)** to **Option 1 ("Luxury 3D Agritech")** while maintaining mobile-first RTL (`375px–430px`), React 19.3 / Next.js 16 `cacheComponents` compatibility, and 100% pure domain calculations.

---

## Standing Technical Guardrails
1. **Strict Persian RTL:** Use ONLY logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`).
2. **Next.js 16 `cacheComponents: true`:** Never call `new Date()` or `getTehranTodayIso()` synchronously during Client Component render/prerender—use `useTehranToday()` (`src/hooks/useTehranToday.ts`).
3. **Base UI (`base-nova`):**
   - Triggers (`SheetTrigger`, `DrawerTrigger`, `PopoverTrigger`, `TooltipTrigger`) use `render={<Button ... />}` (never `asChild`).
   - `<Button render={<Link ... />} nativeButton={false} />` is required whenever `Button` renders a `<Link>`.
4. **React Compiler ESLint:** Avoid synchronous `setState` inside `useEffect` and use `useWatch` instead of `form.watch`.
5. **Direct Three.js (`three` + `@types/three`):** Load WebGL scenes via `next/dynamic(..., { ssr: false })` instead of `@react-three/fiber` for React 19.3 compatibility, smaller bundle size, proper WebGL disposal, and `prefers-reduced-motion` fallbacks.
6. **Pure Domain Layer:** All KPI/sparkline calculations live in `src/lib/domain/ledger.ts` with Vitest coverage in `tests/domain/ledger.test.ts`.
7. **Verification Gate:** Every phase ends with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

---

## Model Assignment Overview

| Phase | Scope | Recommended Gemini Model | Rationale |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Theme, Motion Utilities & Domain Sparkline Helpers | **Gemini 4 Carbon (Medium)** | Fast and cost-efficient for CSS tokens, small UI wrappers, and pure domain helpers + tests. |
| **Phase 2** | Interactive 3D Lilium / Glasshouse Scene (`Three.js`) | **Gemini 4 Neon (High)** | Strongest spatial/visual reasoning for procedural 3D geometry, materials, particles, and WebGL lifecycle. |
| **Phase 3** | Luxury Split-Screen `/login` Page | **Gemini 4 Hydrogen (Medium)** | Balanced precision for responsive RTL glassmorphism layout while preserving `useAuth` and mock-role flows. |
| **Phase 4** | Isometric 3D Farm Pipeline (`FarmPipeline3D`) | **Gemini 4 Neon (High)** | Isometric SVG/CSS 3D geometry, RTL flow choreography, and interactive stage elevation. |
| **Phase 5** | Command Center Hero, Animated KPIs & Final Verification | **Gemini 4 Hydrogen (High)** | Multi-file integration across React Query hooks, climate gauges, sparklines, and full build verification. |

---

## Phase-by-Phase Implementation Plan

### Phase 1: Theme, Motion Utilities & Domain Sparklines
**Model:** `Gemini 4 Carbon (Medium)`

- [x] **CSS & Motion Tokens (`src/app/globals.css`)**
  - Add botanical glassmorphism utility classes (`.glass-panel`, `.glass-card-dark`, emerald specular border highlights).
  - Add smooth CSS keyframe animations for ambient glow pulses and pipeline flow particles, gated with `@media (prefers-reduced-motion: reduce)`.
- [x] **Domain Sparkline Helper (`src/lib/domain/types.ts`, `src/lib/domain/ledger.ts`, `tests/domain/ledger.test.ts`)**
  - Add `KpiSparklinePoint` / `DashboardSparklines` types.
  - Implement pure `getDashboardSparklines(events, days = 7, todayIso)` returning 7-day daily series for:
    - Cold storage net stock trend
    - Greenhouse planted bulbs trend
    - Distribution stock trend
    - Daily sales revenue (Toman) trend
  - Add unit tests in `tests/domain/ledger.test.ts` verifying all 4 sparkline series.
- [x] **Shared Visual Primitives**
  - `src/components/shared/AnimatedPersianNumber.tsx`: Smooth `requestAnimationFrame` count-up formatted with `formatPersianNumber` + `tabular-nums`, immediately snapping to target when `prefers-reduced-motion` is active.
  - `src/components/shared/TiltCard.tsx`: Lightweight pointer-tracking 3D perspective tilt wrapper (disabled on touch devices / reduced motion).
- [x] **Verify:** Run `npm test`, `npm run typecheck`, `npm run lint`.

---

### Phase 2: Interactive 3D Lilium / Glasshouse Scene
**Model:** `Gemini 4 Neon (High)`

- [x] **Install Dependencies**
  - Install `three` and `@types/three`.
- [x] **Build 3D Scene (`src/features/visuals/LiliumHero3D.tsx`)**
  - Client-only Three.js canvas with `ResizeObserver` responsive sizing and clean `dispose()` cleanup on unmount.
  - Procedural 3D Lilium bloom (curved translucent ivory/emerald petals, warm glowing golden stamens, stem/leaves) inside a subtle glass aura.
  - Ambient drifting golden light/pollen particles.
  - Smooth pointer/touch parallax tilt + gentle idle rotation.
  - Graceful static SVG/CSS botanical fallback when WebGL is unavailable or `prefers-reduced-motion: reduce` is enabled.
- [x] **Dynamic Wrapper (`src/features/visuals/LiliumHero3DDynamic.tsx`)**
  - Export `next/dynamic(() => import("./LiliumHero3D"), { ssr: false })` with a matching emerald gradient skeleton loader.
- [x] **Verify:** Run `npm run typecheck`, `npm run lint`, `npm run build`.

---

### Phase 3: Luxury Split-Screen `/login` Page
**Model:** `Gemini 4 Hydrogen (Medium)`

- [x] **Showcase Layout (`src/features/auth/LoginShowcase.tsx` & `src/app/login/page.tsx`)**
  - **Desktop (`lg:`+):** 50/50 RTL split screen:
    - **Start side:** Deep emerald-to-obsidian botanical canvas hosting `LiliumHero3DDynamic`, Persian headline (`مزرعه درودی — از پیاز تا گلبرگ`), and floating telemetry glass pills (`سردخانه: ۲°C`, `رطوبت گلخانه: ۷۲٪`, `پایش ۲۴ ساعته`, `۵ رقم ممتاز لیلیوم`).
    - **End side:** Frosted-glass login card (`backdrop-blur-xl`) + collapsible/clean `"حالت آزمایشی — انتخاب نقش"` quick-login panel when `isMockMode` is `true`.
  - **Mobile (`375px–767px`):** Compact 3D hero banner (`h-48`) at the top above the glass login card and mock role selector, zero horizontal overflow, all tap targets `>= 44px`.
  - Preserve existing Zod validation, `useAuth().login`, `switchRole`, and `sonner` toast feedback.
- [x] **Verify:** Run `npm run typecheck`, `npm run lint`, `npm run build`.

---

### Phase 4: Isometric 3D Farm Pipeline (Digital Twin)
**Model:** `Gemini 4 Neon (High)`

- [x] **Build Digital Twin Component (`src/features/dashboard/FarmPipeline3D.tsx`)**
  - Interactive isometric 3D/SVG representation of the 4 operational stages in RTL order:
    1. `سردخانه` (Cold Room — sky accent)
    2. `گلخانه` (Glasshouse — emerald accent)
    3. `مرکز پخش` (Dispatch Hub — indigo accent)
    4. `فروش` (Market — violet accent)
  - Animated glowing flow particles along connecting paths between stages.
  - Each 3D node displays live stock/volume counts (`AnimatedPersianNumber` + `tabular-nums`), elevates on hover/focus, and navigates to its route (`/cold-storage`, `/greenhouse`, `/distribution`, `/sales`).
  - Responsive layout: horizontal 4-stage isometric flow on `md:`+, clean vertical/2x2 interactive stack on `375px` mobile without horizontal overflow.
- [x] **Verify:** Run `npm run typecheck`, `npm run lint`, `npm run build`.

---

### Phase 5: Command Center Hero, Animated KPIs & Final Integration
**Model:** `Gemini 4 Hydrogen (High)`

- [x] **Command Center Hero (`src/features/dashboard/CommandCenterHero.tsx`)**
  - Deep-emerald gradient hero banner with live `"در حال پایش"` pulse beacon and health-aware ambient glow (botanical emerald when healthy; rose/amber accent when overdue receivables exist).
  - Dual radial SVG climate gauges (`سردخانه` & `گلخانه`) wired to `useClimateReadings()`, gracefully showing `— °C` + `در انتظار اتصال حسگرها` when no sensors are connected.
- [x] **Upgrade Dashboard (`src/features/dashboard/DashboardView.tsx`)**
  - Integrate `CommandCenterHero` at the top (below any overdue alert or integrated with health status).
  - Wrap the 4 KPI cards (`2x2` mobile, `4-col` desktop) in `TiltCard` with `AnimatedPersianNumber` and subtle Recharts mini sparklines fed by `getDashboardSparklines(...)`.
  - Replace the flat pipeline card with `FarmPipeline3D`.
  - Preserve `HarvestVsSalesChart`, Recent Operations (last 5 events), loading `Skeleton`s, and `nativeButton={false}` on `<Button render={<Link ... />} />`.
- [ ] **Final Verification**
  - [x] Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
  - [x] Audit `src/` for zero physical directional classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right` in feature/layout/app code).
  - [ ] Verify `375px` mobile + desktop views in the browser (browser subagent encountered an HTTP/2 connection error; awaiting retry or manual verification).

---

## Separate Track: Backend Alignment (Tracked in Plane)
- `LILIUMPROJ-9`: Align `/api/farm/*` contract vs `docs/POCKETBASE_CONTRACT.md` (`farm_events`, `varieties`, `source_event_id` vs integer `batch`).
- `LILIUMPROJ-10`: Verify `CORSAllowedOrigins` (`http://localhost:3000`) and staff user roles/active flags.
- `LILIUMPROJ-11`: Confirm `/api/climate/status` and `climate_readings` schema for `ClimateWidget`.
