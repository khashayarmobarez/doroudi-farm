export type UserRole =
  | "manager"
  | "cold_storage"
  | "greenhouse"
  | "distribution"
  | "sales";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
  phone?: string;
  avatar?: string;
}

export type EventKind =
  | "receive"
  | "transfer"
  | "plant"
  | "harvest"
  | "dispatch"
  | "sale";

export type CustomerType = "final" | "broker";
export type PaymentType = "cash" | "credit";
export type ChequeStatus = "yes" | "no";

export type InvoiceStatus = "settled" | "overdue" | "pending" | "no_due_date";
export type CommissionStatus = "pending_settlement" | "available" | "withdrawn";

export type ClimateZone = "cold_storage" | "greenhouse";

export interface FarmEvent {
  id: string;
  seq?: number;
  kind: EventKind;
  model: string;
  qty: number;
  day: string; // ISO YYYY-MM-DD
  batch?: string | number | null;
  note?: string | null;
  customer?: string | null;
  customer_type?: CustomerType | null;
  seller?: string | null;
  seller_user_id?: string | null;
  payment?: PaymentType | null;
  price?: number | null;
  cheque?: ChequeStatus | null;
  due_day?: string | null;
  settled_day?: string | null;
  withdrawn_day?: string | null;
  created_by?: string | null;
  created?: string;
  updated?: string;
}

export interface CreateEventInput {
  kind: EventKind;
  model?: string;
  qty: number;
  day: string; // ISO YYYY-MM-DD
  batch?: string | number | null;
  note?: string | null;
  customer?: string | null;
  customer_type?: CustomerType | null;
  seller?: string | null;
  seller_user_id?: string | null;
  payment?: PaymentType | null;
  price?: number | null;
  cheque?: ChequeStatus | null;
  due_day?: string | null;
}

export interface ClimateReading {
  id?: string;
  zone: ClimateZone;
  temperature_c: number;
  humidity_pct?: number | null;
  recorded_at: string;
  sensor_name?: string;
  online?: boolean;
  alert_active?: boolean;
}

export type ValidationResult =
  | { valid: true }
  | { valid: false; error: string; field?: string };

export interface ColdStorageModelRow {
  model: string;
  received: number;
  transferred: number;
  stock: number;
}

export interface ColdStorageBalanceSummary {
  totalReceived: number;
  totalTransferred: number;
  totalStock: number;
  byModel: ColdStorageModelRow[];
}

export interface GreenhouseModelRow {
  model: string;
  enteredBulbs: number;
  awaitingPlant: number;
  plantedBulbs: number;
  harvestedStems: number;
  readyToDispatch: number;
}

export interface GreenhouseSummary {
  totalEnteredBulbs: number;
  totalAwaitingPlant: number;
  totalPlantedBulbs: number;
  totalHarvestedStems: number;
  totalReadyToDispatch: number;
  byModel: GreenhouseModelRow[];
}

export interface DistributionModelRow {
  model: string;
  dispatched: number;
  sold: number;
  stock: number;
}

export interface DistributionBalanceSummary {
  totalDispatched: number;
  totalSold: number;
  totalStock: number;
  byModel: DistributionModelRow[];
}

export interface SellerCommissionLedgerRow {
  seller: string;
  pendingSettlement: number;
  availableToWithdraw: number;
  withdrawn: number;
  totalCommission: number;
  salesCount: number;
}

export interface OverdueReceivablesSummary {
  count: number;
  totalAmount: number;
}

export interface HarvestVsSalesBucket {
  startDay: string;
  endDay: string;
  jalaliLabel: string;
  harvestStems: number;
  soldStems: number;
  revenueAmount: number;
}

export interface TransferBatchStatus {
  batchEvent: FarmEvent;
  plantedQty: number;
  remainingQty: number;
  progressPct: number;
  plantEvents: FarmEvent[];
}

export interface PlantBatchStatus {
  batchEvent: FarmEvent;
  sourceTransfer: FarmEvent | null;
  harvestedStems: number;
  yieldPct: number;
  harvestEvents: FarmEvent[];
}

export interface PaymentBreakdownBucket {
  payment: PaymentType;
  count: number;
  stems: number;
  totalAmount: number;
}

export interface PaymentBreakdownSummary {
  cash: PaymentBreakdownBucket;
  credit: PaymentBreakdownBucket;
}

export interface CultivarReportRow {
  model: string;
  harvestStems: number;
  soldStems: number;
  revenue: number;
}

export interface KpiSparklinePoint {
  day: string;
  jalaliLabel: string;
  value: number;
}

export interface DashboardSparklines {
  coldStorage: KpiSparklinePoint[];
  greenhouse: KpiSparklinePoint[];
  distribution: KpiSparklinePoint[];
  salesRevenue: KpiSparklinePoint[];
}
