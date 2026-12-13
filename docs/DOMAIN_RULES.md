# Domain Rules & Ledger Specification

All inventory and financial state is derived from an append-only **Events Ledger** (`events` collection).

## 1. Cultivars (Models)
Default cultivars: `سوربون`, `کازابلانکا`, `استارگیزر`, `روبینا`, `کنکادور`. Users with `receive` permission may introduce new cultivar names dynamically.

## 2. Event Types & Units
| `kind` | Persian Label | Unit | Stage |
| :--- | :--- | :--- | :--- |
| `receive` | ورود پیاز به سردخانه | پیاز (Bulb) | Cold Storage |
| `transfer` | انتقال پیاز به گلخانه | پیاز (Bulb) | Cold Storage → Greenhouse |
| `plant` | ثبت کاشت | پیاز (Bulb) | Greenhouse |
| `harvest` | ثبت برداشت | شاخه (Stem) | Greenhouse |
| `dispatch` | ارسال به مرکز پخش | شاخه (Stem) | Distribution |
| `sale` | ثبت فروش | شاخه (Stem) | Sales |

## 3. Strict Validation Rules
1. **Quantity:** Integer, `1 <= qty <= 10,000,000`.
2. **Operation Date (`day`):** ISO `YYYY-MM-DD`, must not exceed current date in `Asia/Tehran`.
3. **Batch Linking (`plant` & `harvest`):**
   - `plant` requires `batch` referencing a `transfer` event ID. `plant.day >= transfer.day`. Sum of all `plant.qty` for that `batch` must not exceed `transfer.qty`. Inherits `model` from `transfer`.
   - `harvest` requires `batch` referencing a `plant` event ID. `harvest.day >= plant.day`. Inherits `model` from `plant`.
4. **Chronological Balance Rule (`transfer`, `dispatch`, `sale`):**
   - Pairings: `transfer` draws from `receive`; `dispatch` draws from `harvest`; `sale` draws from `dispatch`.
   - For the selected `model`, aggregate daily net changes (`+inbound`, `-outbound`) sorted ascending by `day`. The running cumulative balance must NEVER drop below `0` on any date.
5. **Sales Rules (`sale`):**
   - Requires `customer` (non-empty), `customer_type` (`final` | `broker`), `seller` (non-empty), `payment` (`cash` | `credit`), `price` (integer, `1 <= price <= 1,000,000,000` Toman).
   - If `payment === 'cash'`: `settled_day = day`, `cheque = null`, `due_day = null`.
   - If `payment === 'credit'`: requires `cheque` (`yes` | `no`) and `due_day >= day`. `settled_day = null`.
6. **Settlement & Commission Rules:**
   - **Rates:** `final` = 15%, `broker` = 10%. `commission = Math.round(qty * price * rate / 100)`.
   - **Overdue:** `payment === 'credit' && !settled_day && due_day && due_day < today`.
   - **Settle (`settled_day`):** Only allowed on unsettled `credit` sales where `sale.day <= settle_day <= today`.
   - **Withdraw (`withdrawn_day`):** Only allowed when `settled_day` exists, `withdrawn_day` is null, `customer_type` is valid, and `settled_day <= withdraw_day <= today`.
7. **CSV Export:** UTF-8 with BOM (`\ufeff`), escaping spreadsheet formula prefixes (`=`, `+`, `@`, `-`).