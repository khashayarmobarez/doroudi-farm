import PocketBase, { ClientResponseError } from "pocketbase";
import { getCultivarList } from "@/lib/domain/ledger";
import type {
  ChequeStatus,
  ClimateReading,
  ClimateZone,
  CreateEventInput,
  CustomerType,
  EventKind,
  FarmEvent,
  PaymentType,
  UserProfile,
  UserRole,
} from "@/lib/domain/types";
import type { EventFilters, FarmApiAdapter } from "./types";

const VALID_ROLES = new Set<UserRole>([
  "manager",
  "cold_storage",
  "greenhouse",
  "distribution",
  "sales",
]);

function getPocketBaseClient(): PocketBase {
  const baseUrl =
    process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://127.0.0.1:8090";
  return new PocketBase(baseUrl);
}

let pbSingleton: PocketBase | null = null;

function pb(): PocketBase {
  if (typeof window === "undefined") {
    return getPocketBaseClient();
  }
  if (!pbSingleton) {
    pbSingleton = getPocketBaseClient();
  }
  return pbSingleton;
}

function handleUnauthorized(): never {
  pb().authStore.clear();
  if (
    typeof window !== "undefined" &&
    !window.location.pathname.startsWith("/login")
  ) {
    window.location.replace("/login");
  }
  throw new Error("نشست کاربری شما منقضی شده است. لطفاً دوباره وارد شوید.");
}

function translatePocketBaseError(error: unknown, fallback: string): Error {
  if (error instanceof ClientResponseError) {
    if (error.status === 401) {
      handleUnauthorized();
    }
    if (error.status === 403) {
      return new Error("شما مجوز انجام این عملیات را ندارید.");
    }
    if (error.status === 404) {
      return new Error("اطلاعات مورد نظر در سرور یافت نشد.");
    }
    if (error.status === 0 || error.isAbort) {
      return new Error("امکان برقراری ارتباط با سرور وجود ندارد.");
    }

    const fieldErrors = error.response?.data as
      | Record<string, { message?: string }>
      | undefined;
    if (fieldErrors && typeof fieldErrors === "object") {
      const firstKey = Object.keys(fieldErrors)[0];
      const firstMsg = firstKey ? fieldErrors[firstKey]?.message : undefined;
      if (firstMsg) {
        return new Error(`خطای اعتبارسنجی (${firstKey}): ${firstMsg}`);
      }
    }

    if (error.response?.message) {
      return new Error(error.response.message);
    }

    if (error.status === 400) {
      return new Error("اطلاعات واردشده معتبر نیست.");
    }
  }

  if (error instanceof Error) {
    return error;
  }
  return new Error(fallback);
}

function mapUserRecord(record: Record<string, unknown>): UserProfile {
  const rawRole = String(record.role ?? "sales") as UserRole;
  const role: UserRole = VALID_ROLES.has(rawRole) ? rawRole : "sales";
  return {
    id: String(record.id ?? ""),
    email: String(record.email ?? ""),
    name: String(record.name ?? record.email ?? "کاربر"),
    role,
    active: record.active === undefined ? true : Boolean(record.active),
    phone: record.phone ? String(record.phone) : undefined,
    avatar: record.avatar ? String(record.avatar) : undefined,
  };
}

function mapEventRecord(record: Record<string, unknown>): FarmEvent {
  return {
    id: String(record.id ?? ""),
    seq: typeof record.seq === "number" ? record.seq : undefined,
    kind: String(record.kind ?? "receive") as EventKind,
    model: String(record.model ?? record.variety_name ?? ""),
    qty: Number(record.qty ?? 0),
    day: String(record.day ?? ""),
    batch:
      (record.batch as string | number | null | undefined) ??
      (record.source_event as string | null | undefined) ??
      null,
    note: record.note ? String(record.note) : null,
    customer: record.customer ? String(record.customer) : null,
    customer_type: record.customer_type
      ? (String(record.customer_type) as CustomerType)
      : null,
    seller:
      record.seller || record.seller_name
        ? String(record.seller ?? record.seller_name)
        : null,
    seller_user_id: record.seller_user
      ? String(record.seller_user)
      : record.seller_user_id
        ? String(record.seller_user_id)
        : null,
    payment: record.payment ? (String(record.payment) as PaymentType) : null,
    price:
      typeof record.price === "number" && record.price > 0
        ? record.price
        : null,
    cheque: record.cheque ? (String(record.cheque) as ChequeStatus) : null,
    due_day: record.due_day ? String(record.due_day) : null,
    settled_day: record.settled_day ? String(record.settled_day) : null,
    withdrawn_day: record.withdrawn_day ? String(record.withdrawn_day) : null,
    created_by: record.created_by ? String(record.created_by) : null,
    created: record.created ? String(record.created) : undefined,
    updated: record.updated ? String(record.updated) : undefined,
  };
}

function mapClimateRecord(record: Record<string, unknown>): ClimateReading {
  const zone: ClimateZone =
    record.zone === "greenhouse" ? "greenhouse" : "cold_storage";
  const tempRaw = record.temperature_c ?? record.temp_c ?? 0;
  const humidityRaw = record.humidity_pct ?? record.humidity ?? null;

  return {
    id: record.id ? String(record.id) : undefined,
    zone,
    temperature_c: Number(tempRaw),
    humidity_pct: humidityRaw !== null ? Number(humidityRaw) : null,
    recorded_at: String(record.recorded_at ?? record.created ?? ""),
  };
}

function escapePbFilterValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function buildEventsFilter(filters?: EventFilters): string {
  if (!filters) {
    return "";
  }
  const clauses: string[] = [];

  if (filters.kind) {
    clauses.push(`kind = "${escapePbFilterValue(filters.kind)}"`);
  }
  if (filters.model) {
    clauses.push(`model = "${escapePbFilterValue(filters.model)}"`);
  }
  if (filters.payment) {
    clauses.push(`payment = "${escapePbFilterValue(filters.payment)}"`);
  }
  if (filters.fromDay) {
    clauses.push(`day >= "${escapePbFilterValue(filters.fromDay)}"`);
  }
  if (filters.toDay) {
    clauses.push(`day <= "${escapePbFilterValue(filters.toDay)}"`);
  }
  if (filters.query?.trim()) {
    const q = escapePbFilterValue(filters.query.trim());
    clauses.push(
      `(model ~ "${q}" || customer ~ "${q}" || seller ~ "${q}" || note ~ "${q}")`
    );
  }

  return clauses.join(" && ");
}

export const pocketbaseAdapter: FarmApiAdapter = {
  async login(email: string, password: string): Promise<UserProfile> {
    try {
      const client = pb();
      const authData = await client
        .collection("users")
        .authWithPassword(email.trim(), password);
      return mapUserRecord(authData.record as unknown as Record<string, unknown>);
    } catch (error) {
      if (error instanceof ClientResponseError && error.status === 400) {
        throw new Error("ایمیل یا رمز عبور اشتباه است.");
      }
      throw translatePocketBaseError(error, "خطا در ورود به سیستم.");
    }
  },

  async logout(): Promise<void> {
    pb().authStore.clear();
  },

  async getCurrentUser(): Promise<UserProfile | null> {
    const client = pb();
    if (!client.authStore.isValid || !client.authStore.record) {
      if (client.authStore.token) {
        client.authStore.clear();
      }
      return null;
    }
    return mapUserRecord(
      client.authStore.record as unknown as Record<string, unknown>
    );
  },

  async listEvents(filters?: EventFilters): Promise<FarmEvent[]> {
    try {
      const client = pb();
      const filter = buildEventsFilter(filters);
      const records = await client.collection("events").getFullList({
        sort: "-day,-created",
        ...(filter ? { filter } : {}),
      });
      return records.map((r) =>
        mapEventRecord(r as unknown as Record<string, unknown>)
      );
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در دریافت لیست عملیات.");
    }
  },

  async listCultivars(): Promise<string[]> {
    const client = pb();
    try {
      const records = await client.collection("cultivars").getFullList({
        filter: "active = true",
        sort: "name",
      });
      const names = records
        .map((r) => String((r as Record<string, unknown>).name ?? "").trim())
        .filter(Boolean);
      return names.length > 0 ? names : getCultivarList([]);
    } catch (error) {
      if (error instanceof ClientResponseError && error.status === 404) {
        return getCultivarList([]);
      }
      throw translatePocketBaseError(error, "خطا در دریافت ارقام لیلیوم.");
    }
  },

  async createEvent(input: CreateEventInput): Promise<FarmEvent> {
    try {
      const client = pb();
      const payload: Record<string, unknown> = {
        kind: input.kind,
        model: input.model?.trim() ?? "",
        qty: input.qty,
        day: input.day,
        batch: input.batch ?? null,
        note: input.note?.trim() ?? "",
      };

      if (input.kind === "sale") {
        payload.customer = input.customer?.trim() ?? "";
        payload.customer_type = input.customer_type ?? null;
        payload.seller = input.seller?.trim() ?? "";
        payload.payment = input.payment ?? null;
        payload.price = input.price ?? null;
        payload.cheque =
          input.payment === "credit" ? (input.cheque ?? null) : null;
        payload.due_day =
          input.payment === "credit" ? (input.due_day ?? null) : null;
        payload.settled_day = input.payment === "cash" ? input.day : null;
      }

      const created = await client.collection("events").create(payload);
      return mapEventRecord(created as unknown as Record<string, unknown>);
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در ثبت عملیات.");
    }
  },

  async settleSale(eventId: string, settleDay: string): Promise<FarmEvent> {
    try {
      const updated = await pb()
        .collection("events")
        .update(eventId, { settled_day: settleDay });
      return mapEventRecord(updated as unknown as Record<string, unknown>);
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در ثبت تسویه فاکتور.");
    }
  },

  async withdrawCommission(
    eventId: string,
    withdrawDay: string
  ): Promise<FarmEvent> {
    try {
      const updated = await pb()
        .collection("events")
        .update(eventId, { withdrawn_day: withdrawDay });
      return mapEventRecord(updated as unknown as Record<string, unknown>);
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در ثبت برداشت پورسانت.");
    }
  },

  async getClimateReadings(): Promise<ClimateReading[]> {
    try {
      const records = await pb().collection("climate_readings").getFullList({
        sort: "-recorded_at",
      });
      if (!records || records.length === 0) {
        return [];
      }
      return records.map((r) =>
        mapClimateRecord(r as unknown as Record<string, unknown>)
      );
    } catch (error) {
      if (error instanceof ClientResponseError && error.status === 401) {
        handleUnauthorized();
      }
      return [];
    }
  },
};
