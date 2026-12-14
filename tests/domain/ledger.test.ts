import { describe, expect, it } from "vitest";
import {
  buildCsvReport,
  calculateCommission,
  DEFAULT_CULTIVARS,
  filterEventsByPeriod,
  getBatchTraceabilityTimeline,
  getColdStorageBalance,
  getCommissionRate,
  getCommissionStatus,
  getCultivarList,
  getCultivarReportSummary,
  getDashboardSparklines,
  getDistributionBalance,
  getGreenhouseBatchSummaries,
  getGreenhouseSummary,
  getHarvestVsSalesChartBuckets,
  getInvoiceStatus,
  getOverdueReceivablesSummary,
  getPaymentSummary,
  getPeriodSalesRevenue,
  getRemainingTransferBatchQty,
  getSellerCommissionLedger,
  getSettledDay,
  isOverdue,
  validateCommissionWithdrawal,
  validateNewEvent,
  validateSettlement,
} from "@/lib/domain/ledger";
import type { FarmEvent } from "@/lib/domain/types";
import {
  formatPersianNumber,
  formatToman,
  getTehranTodayIso,
  isoToJalali,
  jalaliToIso,
  parsePersianInt,
  toAsciiDigits,
} from "@/lib/format/persian";

const TODAY = "2026-12-14";

function makeBaseEvents(): FarmEvent[] {
  return [
    {
      id: "ev-rec-1",
      seq: 1,
      kind: "receive",
      model: "سوربون",
      qty: 1000,
      day: "2026-12-01",
    },
    {
      id: "ev-trn-1",
      seq: 2,
      kind: "transfer",
      model: "سوربون",
      qty: 400,
      day: "2026-12-03",
    },
    {
      id: "ev-plt-1",
      seq: 3,
      kind: "plant",
      model: "سوربون",
      qty: 250,
      day: "2026-12-05",
      batch: "ev-trn-1",
    },
    {
      id: "ev-hrv-1",
      seq: 4,
      kind: "harvest",
      model: "سوربون",
      qty: 200,
      day: "2026-12-08",
      batch: "ev-plt-1",
    },
    {
      id: "ev-dsp-1",
      seq: 5,
      kind: "dispatch",
      model: "سوربون",
      qty: 120,
      day: "2026-12-10",
    },
  ];
}

describe("Persian format & Jalali utilities", () => {
  it("converts Persian and Arabic digits to ASCII", () => {
    expect(toAsciiDigits("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
    expect(toAsciiDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
    expect(toAsciiDigits("۱۴۰۵/۰۹/۲۳")).toBe("1405/09/23");
  });

  it("parses Persian integers and rejects invalid strings", () => {
    expect(parsePersianInt("۱,۲۵۰")).toBe(1250);
    expect(parsePersianInt("۲٬۵۰۰")).toBe(2500);
    expect(parsePersianInt("  -42 ")).toBe(-42);
    expect(parsePersianInt("")).toBeNaN();
    expect(parsePersianInt("12.5")).toBeNaN();
    expect(parsePersianInt("12abc")).toBeNaN();
  });

  it("formats Persian numbers and Toman strings", () => {
    expect(formatPersianNumber(125000)).toBe("۱۲۵٬۰۰۰");
    expect(formatToman(50000)).toBe("۵۰٬۰۰۰ تومان");
    expect(formatToman(Number.NaN)).toBe("—");
  });

  it("computes Tehran ISO date and converts between ISO and Jalali", () => {
    const sampleDate = new Date("2026-12-14T21:00:00Z"); // 2026-12-15 00:30 in Tehran (+03:30)
    expect(getTehranTodayIso(sampleDate)).toBe("2026-12-15");

    const jalaliNumeric = isoToJalali("2026-03-21", "numeric");
    expect(toAsciiDigits(jalaliNumeric)).toBe("1405/01/01");
    expect(isoToJalali("2026-03-21", "short")).toContain("۱۴۰۵");
    expect(isoToJalali("2026-03-21", "long")).toContain("فروردین");
    expect(isoToJalali("invalid")).toBe("");

    expect(jalaliToIso("۱۴۰۵/۰۱/۰۱")).toBe("2026-03-21");
    expect(jalaliToIso("1403/12/30")).toBe("2025-03-20"); // 1403 is Jalali leap year
    expect(jalaliToIso("1404/12/30")).toBeNull(); // 1404 is not a leap year
    expect(jalaliToIso("bad-date")).toBeNull();
  });
});

describe("Inventory balances & cultivar list", () => {
  it("calculates cold storage, greenhouse, distribution balances, and remaining batch qty", () => {
    const events = makeBaseEvents();

    const cold = getColdStorageBalance(events);
    expect(cold.totalReceived).toBe(1000);
    expect(cold.totalTransferred).toBe(400);
    expect(cold.totalStock).toBe(600);

    const gh = getGreenhouseSummary(events);
    expect(gh.totalEnteredBulbs).toBe(400);
    expect(gh.totalAwaitingPlant).toBe(150);
    expect(gh.totalPlantedBulbs).toBe(250);
    expect(gh.totalHarvestedStems).toBe(200);
    expect(gh.totalReadyToDispatch).toBe(80);

    const dist = getDistributionBalance(events);
    expect(dist.totalDispatched).toBe(120);
    expect(dist.totalSold).toBe(0);
    expect(dist.totalStock).toBe(120);

    expect(getRemainingTransferBatchQty(events, "ev-trn-1")).toBe(150);
    expect(getRemainingTransferBatchQty(events, 2)).toBe(150);
    expect(getRemainingTransferBatchQty(events, "missing")).toBe(0);
  });

  it("merges default cultivars with custom cultivars from events", () => {
    const events: FarmEvent[] = [
      ...makeBaseEvents(),
      {
        id: "ev-rec-custom",
        kind: "receive",
        model: "تیبر",
        qty: 50,
        day: "2026-12-02",
      },
    ];
    const list = getCultivarList(events);
    for (const def of DEFAULT_CULTIVARS) {
      expect(list).toContain(def);
    }
    expect(list).toContain("تیبر");
  });
});

describe("Chronological balance & event validation", () => {
  it("rejects backdated outbound transfer that causes historical negative balance", () => {
    const events: FarmEvent[] = [
      {
        id: "r1",
        kind: "receive",
        model: "سوربون",
        qty: 100,
        day: "2026-12-10",
      },
    ];
    // Total stock on 2026-12-14 is 100, but on 2026-12-05 there were 0 bulbs!
    const res = validateNewEvent(
      {
        kind: "transfer",
        model: "سوربون",
        qty: 20,
        day: "2026-12-05",
      },
      events,
      TODAY
    );
    expect(res.valid).toBe(false);
  });

  it("rejects transfer/dispatch/sale when mid-timeline running balance dips below zero", () => {
    const events: FarmEvent[] = [
      {
        id: "r1",
        kind: "receive",
        model: "کازابلانکا",
        qty: 100,
        day: "2026-12-02",
      },
      {
        id: "t1",
        kind: "transfer",
        model: "کازابلانکا",
        qty: 80,
        day: "2026-12-04",
      },
      {
        id: "r2",
        kind: "receive",
        model: "کازابلانکا",
        qty: 100,
        day: "2026-12-10",
      },
    ];
    // Overall stock is 120, but transferring 30 on 2026-12-06 leaves -10 before 2026-12-10 receive
    const res = validateNewEvent(
      {
        kind: "transfer",
        model: "کازابلانکا",
        qty: 30,
        day: "2026-12-06",
      },
      events,
      TODAY
    );
    expect(res.valid).toBe(false);
  });

  it("rejects over-planting a transfer batch", () => {
    const events = makeBaseEvents(); // ev-trn-1 has 400, ev-plt-1 used 250 -> 150 left
    const res = validateNewEvent(
      {
        kind: "plant",
        qty: 151,
        day: "2026-12-06",
        batch: "ev-trn-1",
      },
      events,
      TODAY
    );
    expect(res.valid).toBe(false);

    const ok = validateNewEvent(
      {
        kind: "plant",
        qty: 150,
        day: "2026-12-06",
        batch: "ev-trn-1",
      },
      events,
      TODAY
    );
    expect(ok.valid).toBe(true);
  });

  it("rejects harvesting before plant batch date and planting before transfer date", () => {
    const events = makeBaseEvents();
    const plantBeforeTransfer = validateNewEvent(
      {
        kind: "plant",
        qty: 50,
        day: "2026-12-02", // ev-trn-1 is 2026-12-03
        batch: "ev-trn-1",
      },
      events,
      TODAY
    );
    expect(plantBeforeTransfer.valid).toBe(false);

    const harvestBeforePlant = validateNewEvent(
      {
        kind: "harvest",
        qty: 50,
        day: "2026-12-04", // ev-plt-1 is 2026-12-05
        batch: "ev-plt-1",
      },
      events,
      TODAY
    );
    expect(harvestBeforePlant.valid).toBe(false);
  });

  it("rejects future dates, invalid qty, overly long notes, and invalid cultivar mismatches", () => {
    const events = makeBaseEvents();

    expect(
      validateNewEvent(
        { kind: "receive", model: "سوربون", qty: 10, day: "2026-12-15" },
        events,
        TODAY
      ).valid
    ).toBe(false);

    expect(
      validateNewEvent(
        { kind: "receive", model: "سوربون", qty: 0, day: TODAY },
        events,
        TODAY
      ).valid
    ).toBe(false);

    expect(
      validateNewEvent(
        {
          kind: "receive",
          model: "سوربون",
          qty: 10,
          day: TODAY,
          note: "آ".repeat(301),
        },
        events,
        TODAY
      ).valid
    ).toBe(false);

    expect(
      validateNewEvent(
        {
          kind: "plant",
          model: "کازابلانکا",
          qty: 10,
          day: "2026-12-06",
          batch: "ev-trn-1",
        },
        events,
        TODAY
      ).valid
    ).toBe(false);
  });
});

describe("Sales, settlement, overdue, and commissions", () => {
  it("validates cash vs credit sales and due date rules", () => {
    const events = makeBaseEvents();

    const validCash = validateNewEvent(
      {
        kind: "sale",
        model: "سوربون",
        qty: 50,
        day: "2026-12-11",
        customer: "گل‌فروشی بهار",
        customer_type: "final",
        seller: "علی",
        payment: "cash",
        price: 45000,
      },
      events,
      TODAY
    );
    expect(validCash.valid).toBe(true);

    const creditMissingCheque = validateNewEvent(
      {
        kind: "sale",
        model: "سوربون",
        qty: 50,
        day: "2026-12-11",
        customer: "گل‌فروشی بهار",
        customer_type: "broker",
        seller: "علی",
        payment: "credit",
        price: 45000,
        due_day: "2026-12-20",
      },
      events,
      TODAY
    );
    expect(creditMissingCheque.valid).toBe(false);

    const creditDueBeforeSale = validateNewEvent(
      {
        kind: "sale",
        model: "سوربون",
        qty: 50,
        day: "2026-12-11",
        customer: "گل‌فروشی بهار",
        customer_type: "broker",
        seller: "علی",
        payment: "credit",
        price: 45000,
        cheque: "yes",
        due_day: "2026-12-10",
      },
      events,
      TODAY
    );
    expect(creditDueBeforeSale.valid).toBe(false);
  });

  it("handles cash vs credit settlement, overdue detection, and settlement validation", () => {
    const cashSale: FarmEvent = {
      id: "s-cash",
      kind: "sale",
      model: "سوربون",
      qty: 10,
      day: "2026-12-10",
      customer: "مشتری ۱",
      customer_type: "final",
      seller: "رضا",
      payment: "cash",
      price: 50000,
    };
    expect(getSettledDay(cashSale)).toBe("2026-12-10");
    expect(isOverdue(cashSale, TODAY)).toBe(false);
    expect(getInvoiceStatus(cashSale, TODAY)).toBe("settled");
    expect(validateSettlement(cashSale, TODAY, TODAY).valid).toBe(false);

    const overdueCreditSale: FarmEvent = {
      id: "s-overdue",
      kind: "sale",
      model: "سوربون",
      qty: 10,
      day: "2026-12-01",
      customer: "مشتری ۲",
      customer_type: "broker",
      seller: "رضا",
      payment: "credit",
      price: 50000,
      cheque: "no",
      due_day: "2026-12-10",
      settled_day: null,
    };
    expect(getSettledDay(overdueCreditSale)).toBeNull();
    expect(isOverdue(overdueCreditSale, TODAY)).toBe(true);
    expect(getInvoiceStatus(overdueCreditSale, TODAY)).toBe("overdue");

    const dueTodayCreditSale: FarmEvent = {
      ...overdueCreditSale,
      id: "s-due-today",
      due_day: TODAY,
    };
    expect(isOverdue(dueTodayCreditSale, TODAY)).toBe(false);
    expect(getInvoiceStatus(dueTodayCreditSale, TODAY)).toBe("pending");

    expect(
      validateSettlement(overdueCreditSale, "2026-11-30", TODAY).valid
    ).toBe(false);
    expect(
      validateSettlement(overdueCreditSale, "2026-12-15", TODAY).valid
    ).toBe(false);
    expect(validateSettlement(overdueCreditSale, TODAY, TODAY).valid).toBe(
      true
    );
  });

  it("calculates 15% final and 10% broker commissions and enforces withdrawal rules", () => {
    expect(getCommissionRate("final")).toBe(15);
    expect(getCommissionRate("broker")).toBe(10);
    expect(calculateCommission(10, 3333, "final")).toBe(5000); // Math.round(33330 * 0.15 = 4999.5)
    expect(calculateCommission(10, 5000, "broker")).toBe(5000);

    const unsettledCredit: FarmEvent = {
      id: "s1",
      kind: "sale",
      model: "سوربون",
      qty: 10,
      day: "2026-12-05",
      customer: "الف",
      customer_type: "final",
      seller: "سارا",
      payment: "credit",
      price: 10000,
      cheque: "yes",
      due_day: "2026-12-20",
    };
    expect(getCommissionStatus(unsettledCredit)).toBe("pending_settlement");
    expect(
      validateCommissionWithdrawal(unsettledCredit, TODAY, TODAY).valid
    ).toBe(false);

    const settledCredit: FarmEvent = {
      ...unsettledCredit,
      id: "s2",
      settled_day: "2026-12-10",
    };
    expect(getCommissionStatus(settledCredit)).toBe("available");
    expect(
      validateCommissionWithdrawal(settledCredit, "2026-12-09", TODAY).valid
    ).toBe(false); // before settled_day
    expect(
      validateCommissionWithdrawal(settledCredit, "2026-12-12", TODAY).valid
    ).toBe(true);

    const withdrawnCash: FarmEvent = {
      id: "s3",
      kind: "sale",
      model: "سوربون",
      qty: 20,
      day: "2026-12-08",
      customer: "ب",
      customer_type: "broker",
      seller: "سارا",
      payment: "cash",
      price: 10000,
      withdrawn_day: "2026-12-11",
    };
    expect(getCommissionStatus(withdrawnCash)).toBe("withdrawn");
    expect(
      validateCommissionWithdrawal(withdrawnCash, TODAY, TODAY).valid
    ).toBe(false); // already withdrawn

    const ledger = getSellerCommissionLedger([
      unsettledCredit,
      settledCredit,
      withdrawnCash,
    ]);
    expect(ledger).toHaveLength(1);
    expect(ledger[0]).toEqual({
      seller: "سارا",
      pendingSettlement: 15000,
      availableToWithdraw: 15000,
      withdrawn: 20000,
      totalCommission: 50000,
      salesCount: 3,
    });
  });
});

describe("CSV export & formula escaping", () => {
  it("prepends UTF-8 BOM and escapes =, +, @, - formula prefixes", () => {
    const events: FarmEvent[] = [
      {
        id: "csv-1",
        seq: 1,
        kind: "sale",
        model: "=CMD|' /C calc'!A0",
        qty: 10,
        day: "2026-12-10",
        note: "  +SUM(A1:A2)",
        customer: "@evil_customer",
        customer_type: "final",
        seller: "-1+1",
        payment: "cash",
        price: 10000,
      },
    ];

    const csv = buildCsvReport(events, TODAY);
    expect(csv.startsWith("\ufeff")).toBe(true);
    expect(csv).toContain("'=CMD|' /C calc'!A0");
    expect(csv).toContain("'  +SUM(A1:A2)");
    expect(csv).toContain("'@evil_customer");
    expect(csv).toContain("'-1+1");
    expect(csv).toContain("نقدی");
    expect(csv).toContain("تسویه‌شده");
  });
});

describe("Dashboard analytics aggregations", () => {
  it("computes overdue receivables summary, period sales revenue, and chart buckets", () => {
    const events: FarmEvent[] = [
      {
        id: "h-1",
        kind: "harvest",
        model: "سوربون",
        qty: 300,
        day: "2026-12-10",
      },
      {
        id: "h-today",
        kind: "harvest",
        model: "سوربون",
        qty: 150,
        day: TODAY,
      },
      {
        id: "s-overdue-1",
        kind: "sale",
        model: "سوربون",
        qty: 100,
        day: "2026-12-01",
        customer: "الف",
        customer_type: "final",
        seller: "علی",
        payment: "credit",
        price: 50000,
        cheque: "no",
        due_day: "2026-12-10",
      },
      {
        id: "s-overdue-2",
        kind: "sale",
        model: "کازابلانکا",
        qty: 50,
        day: "2026-12-05",
        customer: "ب",
        customer_type: "broker",
        seller: "سارا",
        payment: "credit",
        price: 60000,
        cheque: "yes",
        due_day: "2026-12-12",
      },
      {
        id: "s-old-outside-30d",
        kind: "sale",
        model: "سوربون",
        qty: 10,
        day: "2026-11-01",
        customer: "ج",
        customer_type: "final",
        seller: "علی",
        payment: "cash",
        price: 40000,
        settled_day: "2026-11-01",
      },
    ];

    const overdue = getOverdueReceivablesSummary(events, TODAY);
    expect(overdue).toEqual({ count: 2, totalAmount: 8000000 });

    const revenue30d = getPeriodSalesRevenue(events, 30, TODAY);
    expect(revenue30d).toBe(8000000);

    const buckets7d = getHarvestVsSalesChartBuckets(events, 7, TODAY);
    expect(buckets7d).toHaveLength(7);
    const totalHarvest7d = buckets7d.reduce((sum, b) => sum + b.harvestStems, 0);
    expect(totalHarvest7d).toBe(450);

    const buckets30d = getHarvestVsSalesChartBuckets(events, 30, TODAY);
    expect(buckets30d).toHaveLength(6);
    const totalSold30d = buckets30d.reduce((sum, b) => sum + b.soldStems, 0);
    expect(totalSold30d).toBe(150);
  });

  it("builds greenhouse batch summaries and batch traceability timelines", () => {
    const events = makeBaseEvents();
    const { transferBatches, plantBatches } =
      getGreenhouseBatchSummaries(events);

    expect(transferBatches).toHaveLength(1);
    expect(transferBatches[0].plantedQty).toBe(250);
    expect(transferBatches[0].remainingQty).toBe(150);
    expect(transferBatches[0].progressPct).toBe(63);

    expect(plantBatches).toHaveLength(1);
    expect(plantBatches[0].harvestedStems).toBe(200);
    expect(plantBatches[0].yieldPct).toBe(80);
    expect(plantBatches[0].sourceTransfer?.id).toBe("ev-trn-1");

    const fromTransfer = getBatchTraceabilityTimeline(events, "ev-trn-1");
    expect(fromTransfer.map((e) => e.id)).toEqual([
      "ev-trn-1",
      "ev-plt-1",
      "ev-hrv-1",
    ]);

    const fromPlant = getBatchTraceabilityTimeline(events, "ev-plt-1");
    expect(fromPlant.map((e) => e.id)).toEqual([
      "ev-trn-1",
      "ev-plt-1",
      "ev-hrv-1",
    ]);

    expect(getBatchTraceabilityTimeline(events, "missing")).toEqual([]);
  });

  it("computes payment summary, cultivar report summary, period filter, and seller filter", () => {
    const events: FarmEvent[] = [
      {
        id: "h-1",
        kind: "harvest",
        model: "سوربون",
        qty: 500,
        day: "2026-12-10",
      },
      {
        id: "s-cash",
        kind: "sale",
        model: "سوربون",
        qty: 100,
        day: "2026-12-12",
        customer: "الف",
        customer_type: "final",
        seller: "علی",
        payment: "cash",
        price: 50000,
        settled_day: "2026-12-12",
      },
      {
        id: "s-credit",
        kind: "sale",
        model: "کازابلانکا",
        qty: 200,
        day: "2026-12-13",
        customer: "ب",
        customer_type: "broker",
        seller: "سارا",
        payment: "credit",
        price: 60000,
        cheque: "yes",
        due_day: "2026-12-20",
      },
      {
        id: "s-old",
        kind: "sale",
        model: "سوربون",
        qty: 50,
        day: "2026-10-01",
        customer: "ج",
        customer_type: "final",
        seller: "علی",
        payment: "cash",
        price: 40000,
        settled_day: "2026-10-01",
      },
    ];

    const scoped30 = filterEventsByPeriod(events, 30, TODAY);
    expect(scoped30.map((e) => e.id)).toEqual(["h-1", "s-cash", "s-credit"]);

    const payAll = getPaymentSummary(events);
    expect(payAll.cash).toEqual({
      payment: "cash",
      count: 2,
      stems: 150,
      totalAmount: 7000000,
    });
    expect(payAll.credit).toEqual({
      payment: "credit",
      count: 1,
      stems: 200,
      totalAmount: 12000000,
    });

    const pay30 = getPaymentSummary(events, 30, TODAY);
    expect(pay30.cash.count).toBe(1);
    expect(pay30.cash.totalAmount).toBe(5000000);

    const byCultivar = getCultivarReportSummary(events, 30, TODAY);
    expect(byCultivar).toEqual([
      {
        model: "سوربون",
        harvestStems: 500,
        soldStems: 100,
        revenue: 5000000,
      },
      {
        model: "کازابلانکا",
        harvestStems: 0,
        soldStems: 200,
        revenue: 12000000,
      },
    ]);

    const onlyAli = getSellerCommissionLedger(events, "علی");
    expect(onlyAli).toHaveLength(1);
    expect(onlyAli[0].seller).toBe("علی");
  });

  it("computes 7-day dashboard KPI sparklines accurately", () => {
    const events: FarmEvent[] = [
      ...makeBaseEvents(), // receive 1000 (Dec 1), transfer 400 (Dec 3), plant 250 (Dec 5), harvest 200 (Dec 8), dispatch 120 (Dec 10)
      {
        id: "rec-dec-12",
        kind: "receive",
        model: "کازابلانکا",
        qty: 300,
        day: "2026-12-12",
      },
      {
        id: "sale-dec-13",
        kind: "sale",
        model: "سوربون",
        qty: 50,
        day: "2026-12-13",
        customer: "گلفروشی یاس",
        customer_type: "final",
        seller: "علی",
        payment: "cash",
        price: 70000,
        settled_day: "2026-12-13",
      },
    ];

    // 7-day window ending TODAY (2026-12-14): 2026-12-08 .. 2026-12-14
    const sparklines = getDashboardSparklines(events, 7, TODAY);

    expect(sparklines.coldStorage).toHaveLength(7);
    expect(sparklines.coldStorage[0]).toMatchObject({
      day: "2026-12-08",
      value: 600, // 1000 - 400 before Dec 8
    });
    expect(sparklines.coldStorage[4]).toMatchObject({
      day: "2026-12-12",
      value: 900, // +300 on Dec 12
    });
    expect(sparklines.coldStorage[6]).toMatchObject({
      day: "2026-12-14",
      value: 900,
    });

    expect(sparklines.greenhouse[0].value).toBe(250);
    expect(sparklines.greenhouse[6].value).toBe(250);

    // Distribution starts at 0 on Dec 8, becomes 120 on Dec 10, drops to 70 on Dec 13
    expect(sparklines.distribution[0]).toMatchObject({
      day: "2026-12-08",
      value: 0,
    });
    expect(sparklines.distribution[2]).toMatchObject({
      day: "2026-12-10",
      value: 120,
    });
    expect(sparklines.distribution[5]).toMatchObject({
      day: "2026-12-13",
      value: 70,
    });

    // Sales revenue is 0 except 50 * 70000 = 3,500,000 on Dec 13
    expect(sparklines.salesRevenue.map((p) => p.value)).toEqual([
      0, 0, 0, 0, 0, 3500000, 0,
    ]);
  });
});
