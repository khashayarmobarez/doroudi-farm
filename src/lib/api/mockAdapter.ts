import {
  canPerformOperation,
  canSettleInvoice,
  canWithdrawCommission,
} from "@/lib/auth/permissions";
import {
  getCultivarList,
  validateCommissionWithdrawal,
  validateNewEvent,
  validateSettlement,
} from "@/lib/domain/ledger";
import type {
  ClimateReading,
  CreateEventInput,
  FarmEvent,
  UserProfile,
  UserRole,
} from "@/lib/domain/types";
import { getTehranTodayIso } from "@/lib/format/persian";
import type { EventFilters, FarmApiAdapter } from "./types";

const STORAGE_KEY = "doroudi-farm-v1";

export const MOCK_USERS: Record<UserRole, UserProfile> = {
  manager: {
    id: "user-manager",
    email: "manager@doroudi.ir",
    name: "امیر درودی",
    role: "manager",
    active: true,
    phone: "09120000001",
  },
  cold_storage: {
    id: "user-cold",
    email: "cold@doroudi.ir",
    name: "مهدی قاسمی",
    role: "cold_storage",
    active: true,
    phone: "09120000002",
  },
  greenhouse: {
    id: "user-greenhouse",
    email: "greenhouse@doroudi.ir",
    name: "زهرا حسینی",
    role: "greenhouse",
    active: true,
    phone: "09120000003",
  },
  distribution: {
    id: "user-distribution",
    email: "distribution@doroudi.ir",
    name: "رضا کریمی",
    role: "distribution",
    active: true,
    phone: "09120000004",
  },
  sales: {
    id: "user-sales",
    email: "sales@doroudi.ir",
    name: "علی رضایی",
    role: "sales",
    active: true,
    phone: "09120000005",
  },
};

interface MockStoreState {
  version: 1;
  currentUserId: string | null;
  nextSeq: number;
  events: FarmEvent[];
}

function shiftIsoDays(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split("-").map((n) => Number.parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

function buildSeedEvents(): FarmEvent[] {
  const today = getTehranTodayIso();
  const d = (offset: number) => shiftIsoDays(today, offset);

  return [
    // 1. Cold Storage Intakes (all 5 cultivars)
    {
      id: "seed-1",
      seq: 1,
      kind: "receive",
      model: "سوربون",
      qty: 3000,
      day: d(-25),
      note: "پارت اول واردات هلند",
    },
    {
      id: "seed-2",
      seq: 2,
      kind: "receive",
      model: "کازابلانکا",
      qty: 2400,
      day: d(-24),
      note: "سایز ۱۸-۲۰ درجه یک",
    },
    {
      id: "seed-3",
      seq: 3,
      kind: "receive",
      model: "استارگیزر",
      qty: 1800,
      day: d(-23),
    },
    {
      id: "seed-4",
      seq: 4,
      kind: "receive",
      model: "روبینا",
      qty: 1500,
      day: d(-22),
    },
    {
      id: "seed-5",
      seq: 5,
      kind: "receive",
      model: "کنکادور",
      qty: 2000,
      day: d(-21),
    },

    // 2. Transfers to Greenhouse
    {
      id: "seed-6",
      seq: 6,
      kind: "transfer",
      model: "سوربون",
      qty: 1800,
      day: d(-20),
      note: "انتقال به سالن ۱",
    },
    {
      id: "seed-7",
      seq: 7,
      kind: "transfer",
      model: "کازابلانکا",
      qty: 1400,
      day: d(-19),
      note: "انتقال به سالن ۲",
    },
    {
      id: "seed-8",
      seq: 8,
      kind: "transfer",
      model: "استارگیزر",
      qty: 1000,
      day: d(-18),
    },
    {
      id: "seed-9",
      seq: 9,
      kind: "transfer",
      model: "روبینا",
      qty: 900,
      day: d(-17),
    },
    {
      id: "seed-10",
      seq: 10,
      kind: "transfer",
      model: "کنکادور",
      qty: 1200,
      day: d(-16),
    },

    // 3. Planting (linked to transfer batches)
    {
      id: "seed-11",
      seq: 11,
      kind: "plant",
      model: "سوربون",
      qty: 1500,
      day: d(-18),
      batch: "seed-6",
      note: "بستر شماره ۱ تا ۴",
    },
    {
      id: "seed-12",
      seq: 12,
      kind: "plant",
      model: "کازابلانکا",
      qty: 1200,
      day: d(-17),
      batch: "seed-7",
    },
    {
      id: "seed-13",
      seq: 13,
      kind: "plant",
      model: "استارگیزر",
      qty: 800,
      day: d(-16),
      batch: "seed-8",
    },
    {
      id: "seed-14",
      seq: 14,
      kind: "plant",
      model: "روبینا",
      qty: 700,
      day: d(-15),
      batch: "seed-9",
    },
    {
      id: "seed-15",
      seq: 15,
      kind: "plant",
      model: "کنکادور",
      qty: 1000,
      day: d(-14),
      batch: "seed-10",
    },

    // 4. Harvesting (linked to plant batches)
    {
      id: "seed-16",
      seq: 16,
      kind: "harvest",
      model: "سوربون",
      qty: 1350,
      day: d(-13),
      batch: "seed-11",
    },
    {
      id: "seed-17",
      seq: 17,
      kind: "harvest",
      model: "کازابلانکا",
      qty: 1050,
      day: d(-12),
      batch: "seed-12",
    },
    {
      id: "seed-18",
      seq: 18,
      kind: "harvest",
      model: "استارگیزر",
      qty: 720,
      day: d(-11),
      batch: "seed-13",
    },
    {
      id: "seed-19",
      seq: 19,
      kind: "harvest",
      model: "روبینا",
      qty: 600,
      day: d(-10),
      batch: "seed-14",
    },
    {
      id: "seed-20",
      seq: 20,
      kind: "harvest",
      model: "کنکادور",
      qty: 900,
      day: d(-9),
      batch: "seed-15",
    },

    // 5. Dispatch to Market / Distribution
    {
      id: "seed-21",
      seq: 21,
      kind: "dispatch",
      model: "سوربون",
      qty: 1100,
      day: d(-11),
    },
    {
      id: "seed-22",
      seq: 22,
      kind: "dispatch",
      model: "کازابلانکا",
      qty: 900,
      day: d(-10),
    },
    {
      id: "seed-23",
      seq: 23,
      kind: "dispatch",
      model: "استارگیزر",
      qty: 600,
      day: d(-9),
    },
    {
      id: "seed-24",
      seq: 24,
      kind: "dispatch",
      model: "روبینا",
      qty: 500,
      day: d(-8),
    },
    {
      id: "seed-25",
      seq: 25,
      kind: "dispatch",
      model: "کنکادور",
      qty: 750,
      day: d(-7),
    },

    // 6. Sales (cash, settled credit, pending credit, and >= 2 overdue credit invoices across multiple sellers)
    {
      id: "seed-26",
      seq: 26,
      kind: "sale",
      model: "سوربون",
      qty: 400,
      day: d(-10),
      customer: "گلفروشی ارکیده",
      customer_type: "final",
      seller: "علی رضایی",
      payment: "cash",
      price: 68000,
      settled_day: d(-10),
      withdrawn_day: d(-6),
    },
    {
      id: "seed-27",
      seq: 27,
      kind: "sale",
      model: "کازابلانکا",
      qty: 350,
      day: d(-9),
      customer: "پخش گل بهاران",
      customer_type: "broker",
      seller: "سارا محمدی",
      payment: "credit",
      price: 75000,
      cheque: "yes",
      due_day: d(-3), // Overdue #1
      settled_day: null,
      withdrawn_day: null,
      note: "چک صیادی ثبت نشده - پیگیری تسویه",
    },
    {
      id: "seed-28",
      seq: 28,
      kind: "sale",
      model: "استارگیزر",
      qty: 300,
      day: d(-8),
      customer: "تشریفات یاس",
      customer_type: "final",
      seller: "حسین کریمی",
      payment: "credit",
      price: 62000,
      cheque: "no",
      due_day: d(-2), // Overdue #2
      settled_day: null,
      withdrawn_day: null,
    },
    {
      id: "seed-29",
      seq: 29,
      kind: "sale",
      model: "روبینا",
      qty: 250,
      day: d(-6),
      customer: "بازار گل محلاتی - غرفه ۱۲",
      customer_type: "broker",
      seller: "علی رضایی",
      payment: "credit",
      price: 59000,
      cheque: "yes",
      due_day: d(-1),
      settled_day: d(-1), // Settled credit, commission available to withdraw
      withdrawn_day: null,
    },
    {
      id: "seed-30",
      seq: 30,
      kind: "sale",
      model: "کنکادور",
      qty: 300,
      day: d(-3),
      customer: "گلفروشی نیلوفر",
      customer_type: "final",
      seller: "سارا محمدی",
      payment: "credit",
      price: 71000,
      cheque: "yes",
      due_day: d(7), // Pending future due date
      settled_day: null,
      withdrawn_day: null,
    },
    {
      id: "seed-31",
      seq: 31,
      kind: "sale",
      model: "سوربون",
      qty: 250,
      day: d(-1),
      customer: "استودیو گل رز",
      customer_type: "final",
      seller: "حسین کریمی",
      payment: "cash",
      price: 70000,
      settled_day: d(-1),
      withdrawn_day: null,
    },
  ];
}

function createInitialState(): MockStoreState {
  const events = buildSeedEvents();
  return {
    version: 1,
    currentUserId: null,
    nextSeq: events.length + 1,
    events,
  };
}

let inMemoryFallback: MockStoreState | null = null;

function readState(): MockStoreState {
  if (typeof window === "undefined") {
    if (!inMemoryFallback) {
      inMemoryFallback = createInitialState();
    }
    return inMemoryFallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<MockStoreState>;
    if (parsed.version !== 1 || !Array.isArray(parsed.events)) {
      const initial = createInitialState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return {
      version: 1,
      currentUserId: parsed.currentUserId ?? null,
      nextSeq:
        typeof parsed.nextSeq === "number"
          ? parsed.nextSeq
          : parsed.events.length + 1,
      events: parsed.events,
    };
  } catch {
    const initial = createInitialState();
    return initial;
  }
}

function writeState(state: MockStoreState): void {
  if (typeof window === "undefined") {
    inMemoryFallback = state;
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveUserFromState(state: MockStoreState): UserProfile | null {
  if (!state.currentUserId) {
    return null;
  }
  return (
    Object.values(MOCK_USERS).find((u) => u.id === state.currentUserId) ?? null
  );
}

function findUserByCredentials(email: string): UserProfile | null {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  const exact = Object.values(MOCK_USERS).find(
    (u) => u.email.toLowerCase() === normalized
  );
  if (exact) {
    return exact;
  }
  const byRole = Object.values(MOCK_USERS).find(
    (u) => u.role.toLowerCase() === normalized
  );
  return byRole ?? null;
}

export const mockAdapter: FarmApiAdapter = {
  async login(email: string, password: string): Promise<UserProfile> {
    if (!password.trim()) {
      throw new Error("رمز عبور الزامی است.");
    }
    const matched = findUserByCredentials(email);
    if (!matched) {
      throw new Error("ایمیل یا رمز عبور نامعتبر است.");
    }
    const state = readState();
    state.currentUserId = matched.id;
    writeState(state);
    return matched;
  },

  async logout(): Promise<void> {
    const state = readState();
    state.currentUserId = null;
    writeState(state);
  },

  async getCurrentUser(): Promise<UserProfile | null> {
    const state = readState();
    return getActiveUserFromState(state);
  },

  async switchRole(role: UserRole): Promise<UserProfile> {
    const user = MOCK_USERS[role];
    if (!user) {
      throw new Error("نقش کاربری نامعتبر است.");
    }
    const state = readState();
    state.currentUserId = user.id;
    writeState(state);
    return user;
  },

  async listEvents(filters?: EventFilters): Promise<FarmEvent[]> {
    const state = readState();
    let list = [...state.events];

    if (filters?.kind) {
      list = list.filter((ev) => ev.kind === filters.kind);
    }
    if (filters?.model) {
      list = list.filter((ev) => ev.model === filters.model);
    }
    if (filters?.payment) {
      list = list.filter((ev) => ev.payment === filters.payment);
    }
    if (filters?.fromDay) {
      const fromDay = filters.fromDay;
      list = list.filter((ev) => ev.day >= fromDay);
    }
    if (filters?.toDay) {
      const toDay = filters.toDay;
      list = list.filter((ev) => ev.day <= toDay);
    }
    if (filters?.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      list = list.filter(
        (ev) =>
          ev.model.toLowerCase().includes(q) ||
          (ev.customer?.toLowerCase().includes(q) ?? false) ||
          (ev.seller?.toLowerCase().includes(q) ?? false) ||
          (ev.note?.toLowerCase().includes(q) ?? false)
      );
    }

    return list.sort((a, b) => {
      if (a.day !== b.day) {
        return b.day.localeCompare(a.day);
      }
      return (b.seq ?? 0) - (a.seq ?? 0);
    });
  },

  async listCultivars(): Promise<string[]> {
    const state = readState();
    return getCultivarList(state.events);
  },

  async createEvent(input: CreateEventInput): Promise<FarmEvent> {
    const state = readState();
    const user = getActiveUserFromState(state);
    if (!user) {
      throw new Error("ابتدا وارد حساب کاربری شوید.");
    }
    if (!canPerformOperation(user.role, input.kind)) {
      throw new Error("نقش کاربری شما مجوز ثبت این عملیات را ندارد.");
    }

    const todayIso = getTehranTodayIso();
    const validation = validateNewEvent(input, state.events, todayIso);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    let resolvedModel = input.model?.trim() ?? "";
    if (input.kind === "plant" || input.kind === "harvest") {
      const expectedKind = input.kind === "plant" ? "transfer" : "plant";
      const source = state.events.find(
        (ev) =>
          ev.kind === expectedKind &&
          (ev.id === String(input.batch) || String(ev.seq) === String(input.batch))
      );
      if (source) {
        resolvedModel = source.model;
      }
    }

    const seq = state.nextSeq;
    const isSale = input.kind === "sale";
    const newEvent: FarmEvent = {
      id: `mock-${seq}-${Date.now()}`,
      seq,
      kind: input.kind,
      model: resolvedModel,
      qty: input.qty,
      day: input.day,
      batch: input.batch ?? null,
      note: input.note?.trim() || null,
      customer: isSale ? (input.customer?.trim() ?? null) : null,
      customer_type: isSale ? (input.customer_type ?? null) : null,
      seller: isSale ? (input.seller?.trim() ?? null) : null,
      seller_user_id: isSale ? (input.seller_user_id ?? user.id) : null,
      payment: isSale ? (input.payment ?? null) : null,
      price: isSale ? (input.price ?? null) : null,
      cheque:
        isSale && input.payment === "credit" ? (input.cheque ?? null) : null,
      due_day:
        isSale && input.payment === "credit" ? (input.due_day ?? null) : null,
      settled_day: isSale && input.payment === "cash" ? input.day : null,
      withdrawn_day: null,
      created_by: user.id,
      created: new Date().toISOString(),
    };

    state.events.push(newEvent);
    state.nextSeq = seq + 1;
    writeState(state);
    return newEvent;
  },

  async settleSale(eventId: string, settleDay: string): Promise<FarmEvent> {
    const state = readState();
    const user = getActiveUserFromState(state);
    if (!user) {
      throw new Error("ابتدا وارد حساب کاربری شوید.");
    }
    if (!canSettleInvoice(user.role)) {
      throw new Error("نقش کاربری شما مجوز تسویه فاکتور را ندارد.");
    }

    const index = state.events.findIndex((ev) => ev.id === eventId);
    if (index === -1) {
      throw new Error("فاکتور مورد نظر یافت نشد.");
    }

    const target = state.events[index];
    const validation = validateSettlement(target, settleDay, getTehranTodayIso());
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const updated: FarmEvent = {
      ...target,
      settled_day: settleDay,
      updated: new Date().toISOString(),
    };
    state.events[index] = updated;
    writeState(state);
    return updated;
  },

  async withdrawCommission(
    eventId: string,
    withdrawDay: string
  ): Promise<FarmEvent> {
    const state = readState();
    const user = getActiveUserFromState(state);
    if (!user) {
      throw new Error("ابتدا وارد حساب کاربری شوید.");
    }
    if (!canWithdrawCommission(user.role)) {
      throw new Error("فقط مدیر مجاز به ثبت برداشت پورسانت است.");
    }

    const index = state.events.findIndex((ev) => ev.id === eventId);
    if (index === -1) {
      throw new Error("فاکتور مورد نظر یافت نشد.");
    }

    const target = state.events[index];
    const validation = validateCommissionWithdrawal(
      target,
      withdrawDay,
      getTehranTodayIso()
    );
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const updated: FarmEvent = {
      ...target,
      withdrawn_day: withdrawDay,
      updated: new Date().toISOString(),
    };
    state.events[index] = updated;
    writeState(state);
    return updated;
  },

  async getClimateReadings(): Promise<ClimateReading[]> {
    // Phase 2 IoT placeholder: empty list triggers "در انتظار اتصال حسگرها"
    return [];
  },
};
