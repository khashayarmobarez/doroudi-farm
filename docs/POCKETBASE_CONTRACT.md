# PocketBase API & Schema Contract

## 1. Auth Collection: `users`
- Standard PocketBase auth fields (`id`, `email`, `password`, `name`, `avatar`)
- `role`: Select (`manager` | `cold_storage` | `greenhouse` | `distribution` | `sales`) — **required**
- `active`: Bool (default `true`)

## 2. Collection: `cultivars` (or derived list)
- `id`: string
- `name`: string (unique, e.g., `سوربون`)
- `active`: bool

## 3. Collection: `events`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `kind` | Select | `receive`, `transfer`, `plant`, `harvest`, `dispatch`, `sale` |
| `model` | Text | Cultivar name |
| `qty` | Number | Positive integer |
| `day` | Text | ISO date `YYYY-MM-DD` |
| `batch` | Relation (`events`) | Optional; required for `plant` (→ `transfer`) & `harvest` (→ `plant`) |
| `note` | Text | Optional, max 300 chars |
| `customer` | Text | Required for `sale` |
| `customer_type` | Select | `final`, `broker` (required for `sale`) |
| `seller` | Text | Required for `sale` (or relation to `users`) |
| `payment` | Select | `cash`, `credit` (required for `sale`) |
| `price` | Number | Unit price in Toman (required for `sale`) |
| `cheque` | Select | `yes`, `no` (required for `credit` sale) |
| `due_day` | Text | ISO `YYYY-MM-DD` (required for `credit` sale) |
| `settled_day` | Text | ISO `YYYY-MM-DD`, nullable |
| `withdrawn_day` | Text | ISO `YYYY-MM-DD`, nullable |
| `created_by` | Relation (`users`) | Auto-populated by PocketBase hook |

> **Backend Note:** PocketBase hooks (`pb_hooks`) should enforce the chronological balance and batch validations from `DOMAIN_RULES.md` server-side, while the frontend mirrors them for instant UX feedback.

## 4. Collection: `climate_readings` (Phase 2 — IoT Placeholder)
- `zone`: Select (`cold_storage` | `greenhouse`)
- `temperature_c`: Number
- `humidity_pct`: Number (optional)
- `recorded_at`: DateTime
- **Frontend Behavior Now:** Subscribe/fetch gracefully; if collection returns 404 or empty, display `در انتظار اتصال حسگرها` (`— °C`) without errors.