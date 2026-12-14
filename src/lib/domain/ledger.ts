import {
  getTehranTodayIso,
  isoToJalali,
  parseIsoDate,
} from "@/lib/format/persian";
import type {
  ColdStorageBalanceSummary,
  ColdStorageModelRow,
  CommissionStatus,
  CreateEventInput,
  CultivarReportRow,
  CustomerType,
  DashboardSparklines,
  DistributionBalanceSummary,
  DistributionModelRow,
  EventKind,
  FarmEvent,
  GreenhouseModelRow,
  GreenhouseSummary,
  HarvestVsSalesBucket,
  InvoiceStatus,
  KpiSparklinePoint,
  OverdueReceivablesSummary,
  PaymentBreakdownSummary,
  PlantBatchStatus,
  SellerCommissionLedgerRow,
  TransferBatchStatus,
  ValidationResult,
} from "./types";

export const DEFAULT_CULTIVARS = [
  "سوربون",
  "کازابلانکا",
  "استارگیزر",
  "روبینا",
  "کنکادور",
] as const;

export const MAX_QTY = 10_000_000;
export const MAX_PRICE = 1_000_000_000;
export const MAX_NOTE_LENGTH = 300;
export const MAX_MODEL_LENGTH = 80;

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  receive: "ورود پیاز به سردخانه",
  transfer: "انتقال پیاز به گلخانه",
  plant: "ثبت کاشت",
  harvest: "ثبت برداشت",
  dispatch: "ارسال به مرکز پخش",
  sale: "ثبت فروش",
};

const VALID_EVENT_KINDS = new Set<EventKind>([
  "receive",
  "transfer",
  "plant",
  "harvest",
  "dispatch",
  "sale",
]);

const CHRONOLOGICAL_PAIRINGS: Partial<Record<EventKind, EventKind>> = {
  transfer: "receive",
  dispatch: "harvest",
  sale: "dispatch",
};

const CUSTOMER_TYPE_LABELS: Record<CustomerType, string> = {
  final: "مشتری نهایی",
  broker: "واسطه",
};

const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  settled: "تسویه‌شده",
  overdue: "سررسید گذشته",
  pending: "در انتظار تسویه",
  no_due_date: "سررسید ثبت نشده",
};

const COMMISSION_STATUS_LABELS: Record<CommissionStatus, string> = {
  withdrawn: "برداشت‌شده",
  available: "قابل برداشت",
  pending_settlement: "در انتظار تسویه",
};

function fail(error: string, field?: string): ValidationResult {
  return field ? { valid: false, error, field } : { valid: false, error };
}

function matchesBatchRef(
  batchRef: string | number | null | undefined,
  event: FarmEvent
): boolean {
  if (batchRef === null || batchRef === undefined) {
    return false;
  }
  const ref = String(batchRef).trim();
  if (!ref) {
    return false;
  }
  if (event.id === ref) {
    return true;
  }
  if (event.seq !== undefined && String(event.seq) === ref) {
    return true;
  }
  return false;
}

function findBatchEvent(
  events: FarmEvent[],
  batchRef: string | number | null | undefined,
  expectedKind: EventKind
): FarmEvent | undefined {
  return events.find(
    (ev) => ev.kind === expectedKind && matchesBatchRef(batchRef, ev)
  );
}

/**
 * Returns sorted unique list of cultivars combining defaults, event models, and optional extras.
 */
export function getCultivarList(
  events: FarmEvent[],
  extraCultivars: string[] = []
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const pushUnique = (name: string | undefined | null) => {
    const trimmed = name?.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      result.push(trimmed);
    }
  };

  for (const name of DEFAULT_CULTIVARS) {
    pushUnique(name);
  }
  for (const name of extraCultivars) {
    pushUnique(name);
  }
  for (const ev of events) {
    pushUnique(ev.model);
  }

  return result;
}

/**
 * Computes cold storage inventory balance (receive - transfer) overall and per cultivar.
 */
export function getColdStorageBalance(
  events: FarmEvent[],
  modelFilter?: string
): ColdStorageBalanceSummary {
  const map = new Map<string, { received: number; transferred: number }>();
  const targetModel = modelFilter?.trim();

  for (const ev of events) {
    if (ev.kind !== "receive" && ev.kind !== "transfer") {
      continue;
    }
    const model = ev.model.trim();
    if (targetModel && model !== targetModel) {
      continue;
    }
    const entry = map.get(model) ?? { received: 0, transferred: 0 };
    if (ev.kind === "receive") {
      entry.received += ev.qty;
    } else {
      entry.transferred += ev.qty;
    }
    map.set(model, entry);
  }

  const byModel: ColdStorageModelRow[] = Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b, "fa"))
    .map(([model, counts]) => ({
      model,
      received: counts.received,
      transferred: counts.transferred,
      stock: counts.received - counts.transferred,
    }));

  let totalReceived = 0;
  let totalTransferred = 0;
  for (const row of byModel) {
    totalReceived += row.received;
    totalTransferred += row.transferred;
  }

  return {
    totalReceived,
    totalTransferred,
    totalStock: totalReceived - totalTransferred,
    byModel,
  };
}

/**
 * Computes greenhouse inventory summary overall and per cultivar.
 */
export function getGreenhouseSummary(
  events: FarmEvent[],
  modelFilter?: string
): GreenhouseSummary {
  const map = new Map<
    string,
    { transfer: number; plant: number; harvest: number; dispatch: number }
  >();
  const targetModel = modelFilter?.trim();

  for (const ev of events) {
    if (
      ev.kind !== "transfer" &&
      ev.kind !== "plant" &&
      ev.kind !== "harvest" &&
      ev.kind !== "dispatch"
    ) {
      continue;
    }
    const model = ev.model.trim();
    if (targetModel && model !== targetModel) {
      continue;
    }
    const entry = map.get(model) ?? {
      transfer: 0,
      plant: 0,
      harvest: 0,
      dispatch: 0,
    };
    entry[ev.kind] += ev.qty;
    map.set(model, entry);
  }

  const byModel: GreenhouseModelRow[] = Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b, "fa"))
    .map(([model, counts]) => ({
      model,
      enteredBulbs: counts.transfer,
      awaitingPlant: counts.transfer - counts.plant,
      plantedBulbs: counts.plant,
      harvestedStems: counts.harvest,
      readyToDispatch: counts.harvest - counts.dispatch,
    }));

  let totalEnteredBulbs = 0;
  let totalAwaitingPlant = 0;
  let totalPlantedBulbs = 0;
  let totalHarvestedStems = 0;
  let totalReadyToDispatch = 0;

  for (const row of byModel) {
    totalEnteredBulbs += row.enteredBulbs;
    totalAwaitingPlant += row.awaitingPlant;
    totalPlantedBulbs += row.plantedBulbs;
    totalHarvestedStems += row.harvestedStems;
    totalReadyToDispatch += row.readyToDispatch;
  }

  return {
    totalEnteredBulbs,
    totalAwaitingPlant,
    totalPlantedBulbs,
    totalHarvestedStems,
    totalReadyToDispatch,
    byModel,
  };
}

/**
 * Computes distribution center balance (dispatch - sale) overall and per cultivar.
 */
export function getDistributionBalance(
  events: FarmEvent[],
  modelFilter?: string
): DistributionBalanceSummary {
  const map = new Map<string, { dispatched: number; sold: number }>();
  const targetModel = modelFilter?.trim();

  for (const ev of events) {
    if (ev.kind !== "dispatch" && ev.kind !== "sale") {
      continue;
    }
    const model = ev.model.trim();
    if (targetModel && model !== targetModel) {
      continue;
    }
    const entry = map.get(model) ?? { dispatched: 0, sold: 0 };
    if (ev.kind === "dispatch") {
      entry.dispatched += ev.qty;
    } else {
      entry.sold += ev.qty;
    }
    map.set(model, entry);
  }

  const byModel: DistributionModelRow[] = Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b, "fa"))
    .map(([model, counts]) => ({
      model,
      dispatched: counts.dispatched,
      sold: counts.sold,
      stock: counts.dispatched - counts.sold,
    }));

  let totalDispatched = 0;
  let totalSold = 0;
  for (const row of byModel) {
    totalDispatched += row.dispatched;
    totalSold += row.sold;
  }

  return {
    totalDispatched,
    totalSold,
    totalStock: totalDispatched - totalSold,
    byModel,
  };
}

/**
 * Returns remaining unplanted bulbs in a specific transfer batch (by id or seq).
 */
export function getRemainingTransferBatchQty(
  events: FarmEvent[],
  transferBatchRef: string | number
): number {
  const transfer = findBatchEvent(events, transferBatchRef, "transfer");
  if (!transfer) {
    return 0;
  }

  let plantedQty = 0;
  for (const ev of events) {
    if (ev.kind === "plant" && matchesBatchRef(ev.batch, transfer)) {
      plantedQty += ev.qty;
    }
  }

  return Math.max(0, transfer.qty - plantedQty);
}

/**
 * Computes active transfer and plant batch summaries for the Greenhouse view.
 */
export function getGreenhouseBatchSummaries(events: FarmEvent[]): {
  transferBatches: TransferBatchStatus[];
  plantBatches: PlantBatchStatus[];
} {
  const transfers = events.filter((ev) => ev.kind === "transfer");
  const plants = events.filter((ev) => ev.kind === "plant");
  const harvests = events.filter((ev) => ev.kind === "harvest");

  const transferBatches: TransferBatchStatus[] = transfers.map((transfer) => {
    const linkedPlants = plants.filter((p) => matchesBatchRef(p.batch, transfer));
    const plantedQty = linkedPlants.reduce((sum, p) => sum + p.qty, 0);
    const remainingQty = Math.max(0, transfer.qty - plantedQty);
    const progressPct =
      transfer.qty > 0
        ? Math.min(100, Math.round((plantedQty / transfer.qty) * 100))
        : 0;

    return {
      batchEvent: transfer,
      plantedQty,
      remainingQty,
      progressPct,
      plantEvents: linkedPlants,
    };
  });

  const plantBatches: PlantBatchStatus[] = plants.map((plant) => {
    const sourceTransfer =
      transfers.find((t) => matchesBatchRef(plant.batch, t)) ?? null;
    const linkedHarvests = harvests.filter((h) => matchesBatchRef(h.batch, plant));
    const harvestedStems = linkedHarvests.reduce((sum, h) => sum + h.qty, 0);
    const yieldPct =
      plant.qty > 0 ? Math.round((harvestedStems / plant.qty) * 100) : 0;

    return {
      batchEvent: plant,
      sourceTransfer,
      harvestedStems,
      yieldPct,
      harvestEvents: linkedHarvests,
    };
  });

  return { transferBatches, plantBatches };
}

/**
 * Returns the full chronological traceability timeline for a transfer or plant batch.
 */
export function getBatchTraceabilityTimeline(
  events: FarmEvent[],
  batchId: string
): FarmEvent[] {
  const target = events.find((ev) => ev.id === batchId);
  if (!target) {
    return [];
  }

  const related = new Map<string, FarmEvent>();
  related.set(target.id, target);

  if (target.kind === "transfer") {
    const linkedPlants = events.filter(
      (ev) => ev.kind === "plant" && matchesBatchRef(ev.batch, target)
    );
    for (const p of linkedPlants) {
      related.set(p.id, p);
      const linkedHarvests = events.filter(
        (ev) => ev.kind === "harvest" && matchesBatchRef(ev.batch, p)
      );
      for (const h of linkedHarvests) {
        related.set(h.id, h);
      }
    }
  } else if (target.kind === "plant") {
    const sourceTransfer = events.find(
      (ev) => ev.kind === "transfer" && matchesBatchRef(target.batch, ev)
    );
    if (sourceTransfer) {
      related.set(sourceTransfer.id, sourceTransfer);
    }
    const linkedHarvests = events.filter(
      (ev) => ev.kind === "harvest" && matchesBatchRef(ev.batch, target)
    );
    for (const h of linkedHarvests) {
      related.set(h.id, h);
    }
  }

  return Array.from(related.values()).sort((a, b) => {
    if (a.day !== b.day) {
      return a.day.localeCompare(b.day);
    }
    return (a.seq ?? 0) - (b.seq ?? 0);
  });
}

/**
 * Checks that adding an outbound event of `qty` on `targetDay` for `model`
 * never causes the cumulative daily running balance to drop below 0 on any date.
 */
function hasValidChronologicalBalance(
  events: FarmEvent[],
  model: string,
  inboundKind: EventKind,
  outboundKind: EventKind,
  targetDay: string,
  qty: number
): boolean {
  const dailyDeltas = new Map<string, number>();

  for (const ev of events) {
    if (ev.model.trim() !== model) {
      continue;
    }
    if (ev.kind === inboundKind) {
      dailyDeltas.set(ev.day, (dailyDeltas.get(ev.day) ?? 0) + ev.qty);
    } else if (ev.kind === outboundKind) {
      dailyDeltas.set(ev.day, (dailyDeltas.get(ev.day) ?? 0) - ev.qty);
    }
  }

  dailyDeltas.set(targetDay, (dailyDeltas.get(targetDay) ?? 0) - qty);

  const sortedDays = Array.from(dailyDeltas.keys()).sort();
  let runningBalance = 0;

  for (const day of sortedDays) {
    runningBalance += dailyDeltas.get(day) ?? 0;
    if (runningBalance < 0) {
      return false;
    }
  }

  return true;
}

/**
 * Validates a new event against all domain rules in docs/DOMAIN_RULES.md.
 */
export function validateNewEvent(
  input: CreateEventInput,
  existingEvents: FarmEvent[],
  todayIso: string = getTehranTodayIso()
): ValidationResult {
  if (!VALID_EVENT_KINDS.has(input.kind)) {
    return fail("نوع عملیات نامعتبر است.", "kind");
  }

  if (
    !Number.isInteger(input.qty) ||
    input.qty < 1 ||
    input.qty > MAX_QTY
  ) {
    return fail("تعداد باید عدد صحیح بین ۱ تا ۱۰٬۰۰۰٬۰۰۰ باشد.", "qty");
  }

  if (!parseIsoDate(input.day)) {
    return fail("فرمت تاریخ عملیات نامعتبر است.", "day");
  }
  if (input.day > todayIso) {
    return fail("تاریخ عملیات نمی‌تواند در آینده باشد.", "day");
  }

  const trimmedNote = input.note?.trim() ?? "";
  if (trimmedNote.length > MAX_NOTE_LENGTH) {
    return fail("توضیحات نباید بیش از ۳۰۰ کاراکتر باشد.", "note");
  }

  let effectiveModel = input.model?.trim() ?? "";

  if (input.kind === "plant" || input.kind === "harvest") {
    const expectedSourceKind: EventKind =
      input.kind === "plant" ? "transfer" : "plant";
    const sourceEvent = findBatchEvent(
      existingEvents,
      input.batch,
      expectedSourceKind
    );

    if (!sourceEvent) {
      return fail(
        input.kind === "plant"
          ? "سری انتقال مرجع یافت نشد."
          : "سری کاشت مرجع یافت نشد.",
        "batch"
      );
    }

    if (input.day < sourceEvent.day) {
      return fail(
        "تاریخ عملیات نمی‌تواند قبل از تاریخ سری مرجع باشد.",
        "day"
      );
    }

    if (effectiveModel && effectiveModel !== sourceEvent.model.trim()) {
      return fail("رقم انتخاب‌شده با رقم سری مرجع مطابقت ندارد.", "model");
    }
    effectiveModel = sourceEvent.model.trim();

    if (input.kind === "plant") {
      const remaining = getRemainingTransferBatchQty(
        existingEvents,
        sourceEvent.id
      );
      if (input.qty > remaining) {
        return fail(
          "تعداد کاشت از پیازهای باقی‌مانده در این سری انتقال بیشتر است.",
          "qty"
        );
      }
    }
  } else {
    if (!effectiveModel) {
      return fail("نام رقم لیلیوم را وارد کنید.", "model");
    }
    if (effectiveModel.length > MAX_MODEL_LENGTH) {
      return fail("نام رقم لیلیوم نباید بیش از ۸۰ کاراکتر باشد.", "model");
    }
  }

  const inboundKind = CHRONOLOGICAL_PAIRINGS[input.kind];
  if (inboundKind) {
    const balanceOk = hasValidChronologicalBalance(
      existingEvents,
      effectiveModel,
      inboundKind,
      input.kind,
      input.day,
      input.qty
    );
    if (!balanceOk) {
      return fail(
        "موجودی این رقم در تاریخ انتخاب‌شده برای این تعداد کافی نیست (موجودی منفی می‌شود).",
        "qty"
      );
    }
  }

  if (input.kind === "sale") {
    const customer = input.customer?.trim() ?? "";
    if (!customer) {
      return fail("نام مشتری را وارد کنید.", "customer");
    }

    if (input.customer_type !== "final" && input.customer_type !== "broker") {
      return fail("نوع مشتری نامعتبر است.", "customer_type");
    }

    const seller = input.seller?.trim() ?? "";
    if (!seller) {
      return fail("نام فروشنده را وارد کنید.", "seller");
    }

    if (input.payment !== "cash" && input.payment !== "credit") {
      return fail("نوع پرداخت نامعتبر است.", "payment");
    }

    if (
      input.price === null ||
      input.price === undefined ||
      !Number.isInteger(input.price) ||
      input.price < 1 ||
      input.price > MAX_PRICE
    ) {
      return fail(
        "قیمت واحد باید عدد صحیح بین ۱ تا ۱٬۰۰۰٬۰۰۰٬۰۰۰ تومان باشد.",
        "price"
      );
    }

    if (input.payment === "credit") {
      if (input.cheque !== "yes" && input.cheque !== "no") {
        return fail("وضعیت دریافت چک را مشخص کنید.", "cheque");
      }
      if (!input.due_day || !parseIsoDate(input.due_day)) {
        return fail("تاریخ سررسید معتبر وارد کنید.", "due_day");
      }
      if (input.due_day < input.day) {
        return fail(
          "تاریخ سررسید نمی‌تواند قبل از تاریخ فروش باشد.",
          "due_day"
        );
      }
    }
  }

  return { valid: true };
}

/**
 * Validates settling an unsettled credit sale invoice on `settleDay`.
 */
export function validateSettlement(
  saleEvent: FarmEvent,
  settleDay: string,
  todayIso: string = getTehranTodayIso()
): ValidationResult {
  if (saleEvent.kind !== "sale") {
    return fail("این رویداد از نوع فروش نیست.");
  }
  if (saleEvent.payment !== "credit") {
    return fail("فقط فاکتورهای اعتباری قابل تسویه هستند.");
  }
  if (getSettledDay(saleEvent)) {
    return fail("این فاکتور قبلاً تسویه شده است.");
  }
  if (!parseIsoDate(settleDay)) {
    return fail("تاریخ تسویه نامعتبر است.", "settled_day");
  }
  if (settleDay < saleEvent.day) {
    return fail(
      "تاریخ تسویه نمی‌تواند قبل از تاریخ فروش باشد.",
      "settled_day"
    );
  }
  if (settleDay > todayIso) {
    return fail("تاریخ تسویه نمی‌تواند در آینده باشد.", "settled_day");
  }

  return { valid: true };
}

/**
 * Validates withdrawing a seller's commission on `withdrawDay`.
 */
export function validateCommissionWithdrawal(
  saleEvent: FarmEvent,
  withdrawDay: string,
  todayIso: string = getTehranTodayIso()
): ValidationResult {
  if (saleEvent.kind !== "sale") {
    return fail("این رویداد از نوع فروش نیست.");
  }
  const settledDay = getSettledDay(saleEvent);
  if (!settledDay) {
    return fail("پورسانت قبل از تسویه فاکتور قابل برداشت نیست.");
  }
  if (saleEvent.withdrawn_day) {
    return fail("پورسانت این فاکتور قبلاً برداشت شده است.");
  }
  if (
    saleEvent.customer_type !== "final" &&
    saleEvent.customer_type !== "broker"
  ) {
    return fail("نوع مشتری برای محاسبه پورسانت نامعتبر است.");
  }
  if (!parseIsoDate(withdrawDay)) {
    return fail("تاریخ برداشت نامعتبر است.", "withdrawn_day");
  }
  if (withdrawDay < settledDay) {
    return fail(
      "تاریخ برداشت پورسانت نمی‌تواند قبل از تاریخ تسویه فاکتور باشد.",
      "withdrawn_day"
    );
  }
  if (withdrawDay > todayIso) {
    return fail(
      "تاریخ برداشت پورسانت نمی‌تواند در آینده باشد.",
      "withdrawn_day"
    );
  }

  return { valid: true };
}

/**
 * Returns the commission percentage for the customer type (final=15, broker=10).
 */
export function getCommissionRate(
  customerType: CustomerType | string | null | undefined
): number {
  if (customerType === "final") {
    return 15;
  }
  if (customerType === "broker") {
    return 10;
  }
  return 0;
}

/**
 * Calculates rounded commission in Toman: Math.round(qty * price * rate / 100).
 */
export function calculateCommission(
  qty: number,
  price: number,
  customerType: CustomerType | string | null | undefined
): number {
  const rate = getCommissionRate(customerType);
  if (rate <= 0 || qty <= 0 || price <= 0) {
    return 0;
  }
  return Math.round((qty * price * rate) / 100);
}

/**
 * Returns the effective settlement day (for cash sales defaults to sale.day).
 */
export function getSettledDay(event: FarmEvent): string | null {
  if (event.kind !== "sale") {
    return null;
  }
  if (event.settled_day && event.settled_day.trim() !== "") {
    return event.settled_day.trim();
  }
  if (event.payment === "cash") {
    return event.day;
  }
  return null;
}

/**
 * Returns true when a credit sale is unsettled and its due_day is strictly before todayIso.
 */
export function isOverdue(
  event: FarmEvent,
  todayIso: string = getTehranTodayIso()
): boolean {
  if (event.kind !== "sale" || event.payment !== "credit") {
    return false;
  }
  if (getSettledDay(event)) {
    return false;
  }
  return Boolean(event.due_day) && (event.due_day as string) < todayIso;
}

/**
 * Returns invoice payment/collection status for a sale event.
 */
export function getInvoiceStatus(
  event: FarmEvent,
  todayIso: string = getTehranTodayIso()
): InvoiceStatus {
  if (getSettledDay(event)) {
    return "settled";
  }
  if (isOverdue(event, todayIso)) {
    return "overdue";
  }
  if (event.due_day) {
    return "pending";
  }
  return "no_due_date";
}

/**
 * Returns commission payout status for a sale event.
 */
export function getCommissionStatus(event: FarmEvent): CommissionStatus {
  if (event.withdrawn_day && event.withdrawn_day.trim() !== "") {
    return "withdrawn";
  }
  if (getSettledDay(event)) {
    return "available";
  }
  return "pending_settlement";
}

function shiftIsoDays(baseIso: string, deltaDays: number): string {
  const parsed = parseIsoDate(baseIso);
  if (!parsed) {
    return baseIso;
  }
  const dt = new Date(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day + deltaDays, 12, 0, 0)
  );
  return dt.toISOString().slice(0, 10);
}

/**
 * Summarizes count and total Toman amount of overdue credit invoices.
 */
export function getOverdueReceivablesSummary(
  events: FarmEvent[],
  todayIso: string = getTehranTodayIso()
): OverdueReceivablesSummary {
  let count = 0;
  let totalAmount = 0;

  for (const ev of events) {
    if (!isOverdue(ev, todayIso)) {
      continue;
    }
    count += 1;
    totalAmount += ev.qty * (ev.price ?? 0);
  }

  return { count, totalAmount };
}

/**
 * Computes total Toman sales revenue over the last `periodDays` days inclusive of `todayIso`.
 */
export function getPeriodSalesRevenue(
  events: FarmEvent[],
  periodDays: number = 30,
  todayIso: string = getTehranTodayIso()
): number {
  const safePeriod = periodDays > 0 ? periodDays : 30;
  const sinceIso = shiftIsoDays(todayIso, 1 - safePeriod);
  let total = 0;

  for (const ev of events) {
    if (ev.kind !== "sale") {
      continue;
    }
    if (ev.day >= sinceIso && ev.day <= todayIso) {
      total += ev.qty * (ev.price ?? 0);
    }
  }

  return total;
}

/**
 * Aggregates harvested vs. sold stems and revenue into chronological Jalali buckets.
 */
export function getHarvestVsSalesChartBuckets(
  events: FarmEvent[],
  periodDays: 7 | 30 | 90 = 30,
  todayIso: string = getTehranTodayIso()
): HarvestVsSalesBucket[] {
  const groups = periodDays === 7 ? 7 : 6;
  const buckets: HarvestVsSalesBucket[] = [];

  for (let i = 0; i < groups; i++) {
    const startOffset = 1 - periodDays + Math.floor((i * periodDays) / groups);
    const endOffset =
      1 - periodDays + Math.floor(((i + 1) * periodDays) / groups);
    const startDay = shiftIsoDays(todayIso, startOffset);
    const endDay = shiftIsoDays(todayIso, endOffset);

    let harvestStems = 0;
    let soldStems = 0;
    let revenueAmount = 0;

    for (const ev of events) {
      if (ev.day < startDay || ev.day >= endDay) {
        continue;
      }
      if (ev.kind === "harvest") {
        harvestStems += ev.qty;
      } else if (ev.kind === "sale") {
        soldStems += ev.qty;
        revenueAmount += ev.qty * (ev.price ?? 0);
      }
    }

    const jalaliFull = isoToJalali(startDay, "short");
    const jalaliLabel = jalaliFull.replace(/\s+\S+$/, "") || isoToJalali(startDay);

    buckets.push({
      startDay,
      endDay,
      jalaliLabel,
      harvestStems,
      soldStems,
      revenueAmount,
    });
  }

  return buckets;
}

/**
 * Computes daily KPI sparkline series over the last `days` days inclusive of `todayIso`.
 * - coldStorage, greenhouse, distribution: cumulative end-of-day stock/planted level
 * - salesRevenue: daily Toman sales revenue on each day
 */
export function getDashboardSparklines(
  events: FarmEvent[],
  days: number = 7,
  todayIso: string = getTehranTodayIso()
): DashboardSparklines {
  const safeDays = days >= 2 && days <= 90 ? Math.floor(days) : 7;
  const startIso = shiftIsoDays(todayIso, 1 - safeDays);

  let coldRunning = 0;
  let greenhouseRunning = 0;
  let distRunning = 0;

  const coldDeltaByDay = new Map<string, number>();
  const ghDeltaByDay = new Map<string, number>();
  const distDeltaByDay = new Map<string, number>();
  const revenueByDay = new Map<string, number>();

  for (const ev of events) {
    if (ev.day > todayIso) {
      continue;
    }

    const coldDelta =
      ev.kind === "receive" ? ev.qty : ev.kind === "transfer" ? -ev.qty : 0;
    const ghDelta = ev.kind === "plant" ? ev.qty : 0;
    const distDelta =
      ev.kind === "dispatch" ? ev.qty : ev.kind === "sale" ? -ev.qty : 0;

    if (ev.day < startIso) {
      coldRunning += coldDelta;
      greenhouseRunning += ghDelta;
      distRunning += distDelta;
    } else {
      if (coldDelta !== 0) {
        coldDeltaByDay.set(
          ev.day,
          (coldDeltaByDay.get(ev.day) ?? 0) + coldDelta
        );
      }
      if (ghDelta !== 0) {
        ghDeltaByDay.set(ev.day, (ghDeltaByDay.get(ev.day) ?? 0) + ghDelta);
      }
      if (distDelta !== 0) {
        distDeltaByDay.set(
          ev.day,
          (distDeltaByDay.get(ev.day) ?? 0) + distDelta
        );
      }
      if (ev.kind === "sale") {
        const rev = ev.qty * (ev.price ?? 0);
        revenueByDay.set(ev.day, (revenueByDay.get(ev.day) ?? 0) + rev);
      }
    }
  }

  const coldStorage: KpiSparklinePoint[] = [];
  const greenhouse: KpiSparklinePoint[] = [];
  const distribution: KpiSparklinePoint[] = [];
  const salesRevenue: KpiSparklinePoint[] = [];

  for (let i = 0; i < safeDays; i++) {
    const day = shiftIsoDays(startIso, i);
    coldRunning += coldDeltaByDay.get(day) ?? 0;
    greenhouseRunning += ghDeltaByDay.get(day) ?? 0;
    distRunning += distDeltaByDay.get(day) ?? 0;
    const dayRevenue = revenueByDay.get(day) ?? 0;

    const jalaliFull = isoToJalali(day, "short");
    const jalaliLabel =
      jalaliFull.replace(/\s+\S+$/, "") || isoToJalali(day, "numeric");

    coldStorage.push({ day, jalaliLabel, value: coldRunning });
    greenhouse.push({ day, jalaliLabel, value: greenhouseRunning });
    distribution.push({ day, jalaliLabel, value: distRunning });
    salesRevenue.push({ day, jalaliLabel, value: dayRevenue });
  }

  return {
    coldStorage,
    greenhouse,
    distribution,
    salesRevenue,
  };
}

/**
 * Filters events to those within the last `periodDays` days inclusive of `todayIso`.
 */
export function filterEventsByPeriod(
  events: FarmEvent[],
  periodDays: number,
  todayIso: string = getTehranTodayIso()
): FarmEvent[] {
  const safePeriod = periodDays > 0 ? periodDays : 30;
  const sinceIso = shiftIsoDays(todayIso, 1 - safePeriod);
  return events.filter((ev) => ev.day >= sinceIso && ev.day <= todayIso);
}

/**
 * Summarizes cash vs. credit sales count, stems, and Toman revenue.
 */
export function getPaymentSummary(
  events: FarmEvent[],
  periodDays?: number,
  todayIso: string = getTehranTodayIso()
): PaymentBreakdownSummary {
  const scoped =
    periodDays !== undefined
      ? filterEventsByPeriod(events, periodDays, todayIso)
      : events;

  const summary: PaymentBreakdownSummary = {
    cash: { payment: "cash", count: 0, stems: 0, totalAmount: 0 },
    credit: { payment: "credit", count: 0, stems: 0, totalAmount: 0 },
  };

  for (const ev of scoped) {
    if (ev.kind !== "sale") {
      continue;
    }
    const total = ev.qty * (ev.price ?? 0);
    if (ev.payment === "cash") {
      summary.cash.count += 1;
      summary.cash.stems += ev.qty;
      summary.cash.totalAmount += total;
    } else if (ev.payment === "credit") {
      summary.credit.count += 1;
      summary.credit.stems += ev.qty;
      summary.credit.totalAmount += total;
    }
  }

  return summary;
}

/**
 * Aggregates harvested stems, sold stems, and revenue per cultivar for the given period.
 */
export function getCultivarReportSummary(
  events: FarmEvent[],
  periodDays: number = 30,
  todayIso: string = getTehranTodayIso()
): CultivarReportRow[] {
  const scoped = filterEventsByPeriod(events, periodDays, todayIso);
  const map = new Map<string, CultivarReportRow>();

  for (const ev of scoped) {
    if (ev.kind !== "harvest" && ev.kind !== "sale") {
      continue;
    }
    const model = ev.model.trim();
    const row = map.get(model) ?? {
      model,
      harvestStems: 0,
      soldStems: 0,
      revenue: 0,
    };

    if (ev.kind === "harvest") {
      row.harvestStems += ev.qty;
    } else {
      row.soldStems += ev.qty;
      row.revenue += ev.qty * (ev.price ?? 0);
    }

    map.set(model, row);
  }

  return Array.from(map.values()).sort((a, b) =>
    a.model.localeCompare(b.model, "fa")
  );
}

/**
 * Aggregates seller commission buckets across all valid sale events.
 */
export function getSellerCommissionLedger(
  events: FarmEvent[],
  sellerFilter?: string
): SellerCommissionLedgerRow[] {
  const map = new Map<string, SellerCommissionLedgerRow>();
  const normalizedFilter = sellerFilter?.trim();

  for (const ev of events) {
    if (ev.kind !== "sale") {
      continue;
    }
    const seller = ev.seller?.trim();
    const rate = getCommissionRate(ev.customer_type);
    if (!seller || rate === 0) {
      continue;
    }
    if (normalizedFilter && seller !== normalizedFilter) {
      continue;
    }

    const price = ev.price ?? 0;
    const commission = calculateCommission(ev.qty, price, ev.customer_type);
    const status = getCommissionStatus(ev);

    const row = map.get(seller) ?? {
      seller,
      pendingSettlement: 0,
      availableToWithdraw: 0,
      withdrawn: 0,
      totalCommission: 0,
      salesCount: 0,
    };

    if (status === "pending_settlement") {
      row.pendingSettlement += commission;
    } else if (status === "available") {
      row.availableToWithdraw += commission;
    } else {
      row.withdrawn += commission;
    }

    row.totalCommission += commission;
    row.salesCount += 1;
    map.set(seller, row);
  }

  return Array.from(map.values()).sort((a, b) =>
    a.seller.localeCompare(b.seller, "fa")
  );
}

function escapeCsvFormula(value: string): string {
  const trimmedStart = value.replace(/^[ \t]+/, "");
  if (trimmedStart.length > 0 && /^[=+@-]/.test(trimmedStart)) {
    return `'${value}`;
  }
  return value;
}

function formatCsvCell(raw: string): string {
  const safe = escapeCsvFormula(raw);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Builds a UTF-8 BOM Excel-compatible CSV report with formula-injection protection.
 */
export function buildCsvReport(
  events: FarmEvent[],
  todayIso: string = getTehranTodayIso()
): string {
  const headers = [
    "عملیات",
    "رقم",
    "تعداد",
    "تاریخ شمسی",
    "سری مرجع",
    "مشتری",
    "نوع پرداخت",
    "قیمت واحد (تومان)",
    "مبلغ کل (تومان)",
    "توضیحات",
    "نوع مشتری",
    "چک",
    "سررسید",
    "تسویه",
    "وضعیت فاکتور",
    "فروشنده",
    "نرخ پورسانت",
    "مبلغ پورسانت",
    "وضعیت پورسانت",
    "تاریخ برداشت",
  ];

  const lines: string[] = [headers.map(formatCsvCell).join(",")];

  const sorted = [...events].sort((a, b) => {
    if (a.day !== b.day) {
      return b.day.localeCompare(a.day);
    }
    return (b.seq ?? 0) - (a.seq ?? 0);
  });

  for (const ev of sorted) {
    const isSale = ev.kind === "sale";
    const price = ev.price ?? 0;
    const totalAmount = isSale && price > 0 ? ev.qty * price : 0;
    const rate = isSale ? getCommissionRate(ev.customer_type) : 0;
    const commission = isSale
      ? calculateCommission(ev.qty, price, ev.customer_type)
      : 0;
    const settledDay = isSale ? getSettledDay(ev) : null;

    let paymentLabel = "";
    if (ev.payment === "cash") {
      paymentLabel = "نقدی";
    } else if (ev.payment === "credit") {
      paymentLabel = "اعتباری";
    }

    let chequeLabel = "";
    if (isSale) {
      if (ev.cheque === "yes") {
        chequeLabel = "دریافت شد";
      } else if (ev.cheque === "no") {
        chequeLabel = "دریافت نشد";
      } else {
        chequeLabel = "—";
      }
    }

    const row: string[] = [
      EVENT_KIND_LABELS[ev.kind] ?? ev.kind,
      ev.model,
      String(ev.qty),
      isoToJalali(ev.day),
      ev.batch !== null && ev.batch !== undefined ? String(ev.batch) : "",
      isSale ? (ev.customer ?? "") : "",
      isSale ? paymentLabel : "",
      isSale && price > 0 ? String(price) : "",
      isSale && totalAmount > 0 ? String(totalAmount) : "",
      ev.note ?? "",
      isSale && ev.customer_type
        ? (CUSTOMER_TYPE_LABELS[ev.customer_type] ?? "")
        : "",
      chequeLabel,
      isSale && ev.due_day ? isoToJalali(ev.due_day) : "",
      isSale && settledDay ? isoToJalali(settledDay) : "",
      isSale ? INVOICE_STATUS_LABELS[getInvoiceStatus(ev, todayIso)] : "",
      isSale ? (ev.seller ?? "") : "",
      isSale && rate > 0 ? String(rate) : "",
      isSale && rate > 0 ? String(commission) : "",
      isSale && rate > 0
        ? COMMISSION_STATUS_LABELS[getCommissionStatus(ev)]
        : "",
      isSale && ev.withdrawn_day ? isoToJalali(ev.withdrawn_day) : "",
    ];

    lines.push(row.map(formatCsvCell).join(","));
  }

  return `\ufeff${lines.join("\r\n")}`;
}
