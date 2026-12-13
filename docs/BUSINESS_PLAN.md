# Business & Product Plan — Doroudi Farm (مزرعه درودی)

## 1. Executive Summary
Doroudi Farm operates a commercial Lilium cut-flower production and distribution business in Iran. This web application replaces spreadsheets and disconnected messaging with a **mobile-first, event-driven operational ERP** that tracks Lilium inventory from cold storage intake through greenhouse cultivation, market dispatch, wholesale sales, credit/cheque collections, and seller commissions.

## 2. Business Objectives (V1)
- **Zero Inventory Leakage:** Prevent phantom stock or negative historical balances across Cold Storage (bulbs), Greenhouse (planted batches & harvested stems), and Distribution (stems ready for sale).
- **Batch Traceability:** Link every greenhouse planting to its cold-storage transfer batch and every harvest to its planting batch to measure cultivar yield.
- **Cashflow & Credit Control:** Track credit sales, cheque receipt status, and due dates; surface overdue receivables immediately to management.
- **Automated Commission Accounting:** Eliminate manual disputes by tracking seller commissions (15% final customer, 10% broker) across three states: Pending Settlement → Withdrawable → Withdrawn.
- **Field-Ready Mobility:** Enable cold-storage staff, greenhouse workers, and market sellers to log events in under 15 seconds from their phones.

## 3. Target Users & Roles (RBAC)
| Role | Primary Device | Core Responsibilities |
| :--- | :--- | :--- |
| `manager` | Mobile & Desktop | Full visibility, all operations, overdue follow-ups, invoice settlements, commission payouts, CSV exports, IoT monitoring. |
| `cold_storage` | Mobile | Log bulb intake (`receive`) and transfers to greenhouse (`transfer`). View cold storage stock. |
| `greenhouse` | Mobile | Log planting (`plant`) and stem harvesting (`harvest`) per batch. View greenhouse stock & batches. |
| `distribution` | Mobile | Log stem dispatch to market (`dispatch`). View market stock. |
| `sales` | Mobile | Log `sale` transactions (cash/credit/cheque), view own commission ledger and overdue invoices. |

## 4. Phased Roadmap
- **Phase 1 (Current MVP):** Authentication + RBAC, 6 operational views (Dashboard, Cold Storage, Greenhouse, Distribution, Sales, Reports), PocketBase integration, mobile-first UX, CSV export, IoT sensor UI placeholder.
- **Phase 2 (IoT Live Telemetry):** Connect Cold Storage and Greenhouse temperature/humidity cards to PocketBase Realtime sensor streams with out-of-range alerts.
- **Phase 3 (Import & Unit Economics):** Add Germany-to-Iran procurement module (EUR supplier orders, customs, landed cost per bulb), waste/shrinkage logging, and batch profitability analytics.

## 5. Key Performance Indicators (KPIs)
- **Operational:** Bulbs in Cold Storage, Active Planted Bulbs, Stems in Distribution, Harvest-to-Sale ratio.
- **Financial:** 30-Day Revenue (Toman), Cash vs. Credit split, Overdue Receivables (count & Toman), Withdrawable vs. Paid Commissions.