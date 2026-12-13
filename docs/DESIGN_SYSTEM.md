# Design System — Doroudi Farm (Mobile-First RTL)

## Visual Direction
Clean, high-contrast **Botanical Operations** aesthetic—built for bright greenhouse lighting and fast mobile scanning.
- **Typography:** `Vazirmatn` (400, 500, 600, 700) via `next/font/google`. Always apply `tabular-nums` to numbers, prices, and dates.
- **Surface Palette:** Crisp neutral light mode (`zinc-50` canvas, `white` cards, subtle `zinc-200` borders) + full Dark Mode support via shadcn CSS variables.
- **Semantic Stage Colors:**
  - **Primary / Brand:** Deep Emerald (`emerald-700`) — growth, primary CTAs
  - **Cold Storage:** Cool Slate/Sky (`sky-600` / `sky-50` badge)
  - **Greenhouse:** Botanical Emerald (`emerald-600` / `emerald-50` badge)
  - **Distribution:** Indigo/Blue (`indigo-600` / `indigo-50` badge)
  - **Sales & Revenue:** Violet (`violet-600` / `violet-50` badge)
  - **Pending Credit / Warning:** Amber (`amber-600` / `amber-50` badge)
  - **Overdue / Destructive:** Rose/Red (`rose-600` / `rose-50` badge)

## Responsive Layout Rules
- **Mobile (`< 768px`):**
  - Sticky top header: Page title + Climate pill button + User avatar/role badge.
  - Fixed bottom navigation bar (max 5 items filtered by user role) + prominent floating/center `+` button ("ثبت عملیات") that opens a bottom `Drawer`/`Sheet`.
  - Tables render as **stacked mobile cards** (2–3 key data points visible, tap to expand or trigger action).
- **Desktop (`>= 768px`):**
  - Collapsible right-side RTL `Sidebar` (`shadcn/ui` Sidebar) with Climate widget & user profile at bottom.
  - Full `@tanstack/react-table` grids with search, faceted filters, and inline action buttons.
  - Operation forms open in a slide-over `Sheet` from the `end` side (left in RTL).