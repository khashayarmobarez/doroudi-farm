# AGENTS.md — Doroudi Farm (مزرعه درودی) Frontend

## Tech Stack
- Next.js (App Router, TypeScript strict mode, `src/` directory)
- Tailwind CSS + shadcn/ui (Radix UI primitives) + `lucide-react`
- PocketBase JS SDK (`pocketbase`) behind a swappable Repository/Adapter layer
- `@tanstack/react-query` for server state, `react-hook-form` + `zod` for forms
- `@tanstack/react-table` for desktop tables, `recharts` (shadcn Charts) for analytics
- `vitest` for unit testing pure domain logic

## Mandatory Engineering Rules
1. **Mobile-First, Then Desktop:** Every screen must be designed for 375px–430px viewports first (thumb-friendly bottom nav, large tap targets >= 44px, card lists on mobile, data tables on `md:`/`lg:` screens).
2. **Strict Persian RTL:**
   - Root layout uses `<html lang="fa" dir="rtl">` and wraps the app in `<DirectionProvider dir="rtl">` from `@radix-ui/react-direction`.
   - NEVER use physical directional utilities (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right`). ALWAYS use logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`).
3. **Pure Domain Layer (`src/lib/domain/`):**
   - Never compute stock balances, chronological validations, overdue status, or commissions inside React components.
   - All business calculations must live in `src/lib/domain/` as pure TypeScript functions with 100% Vitest coverage.
4. **Dates & Numbers:**
   - Store and transmit dates strictly as ISO `YYYY-MM-DD` strings (timezone: `Asia/Tehran`).
   - Display dates in Persian Jalali (`fa-IR-u-ca-persian`) via `src/lib/format/`.
   - Numeric inputs must use `inputMode="numeric"` and accept both Persian (`۰-۹`), Arabic (`٠-٩`), and ASCII (`0-9`) digits.
   - All numeric KPIs and table figures must use `tabular-nums`.
5. **Backend Decoupling:**
   - Never call `pb.collection(...)` directly inside UI components.
   - Use `src/lib/api/` interfaces. Support `NEXT_PUBLIC_USE_MOCK=true` (seeded with demo data in `localStorage`) so UI development is never blocked by PocketBase progress.
6. **Role-Based Access Control (RBAC):**
   - Gate navigation items, action buttons, and routes using a centralized permission helper (`src/lib/auth/permissions.ts`).
7. **Before Finishing Any Task:**
   - Run `npm run typecheck`, `npm run lint`, and `npm test`. Fix all errors.