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
  if (typeof window !== "undefined") {
    return new PocketBase(window.location.origin);
  }
  const baseUrl =
    process.env.POCKETBASE_URL ||
    process.env.NEXT_PUBLIC_POCKETBASE_URL ||
    "http://127.0.0.1:8090";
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
  const sourceId = record.source_event_id ?? record.source_event;
  const batchSeq = record.batch;
  const resolvedBatch = sourceId
    ? String(sourceId)
    : batchSeq !== null && batchSeq !== undefined && batchSeq !== ""
      ? (batchSeq as string | number)
      : null;

  return {
    id: String(record.id ?? ""),
    seq: typeof record.seq === "number" ? record.seq : undefined,
    kind: String(record.kind ?? "receive") as EventKind,
    model: String(record.model ?? record.variety_name ?? ""),
    qty: Number(record.qty ?? 0),
    day: String(record.day ?? ""),
    batch: resolvedBatch,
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

interface BackendZoneSensor {
  id?: string;
  name?: string;
  last_temp_c?: number | null;
  last_humidity?: number | null;
  last_seen_at?: string;
  alert_active?: boolean;
  online?: boolean;
}

interface BackendZoneSummary {
  zone?: string;
  connected?: boolean;
  avg_temp_c?: number | null;
  alert_count?: number;
  sensors?: BackendZoneSensor[];
}

interface BackendClimateStatusResponse {
  cold_storage?: BackendZoneSummary;
  greenhouse?: BackendZoneSummary;
}

function mapZoneSummaryToReading(
  zone: ClimateZone,
  summary?: BackendZoneSummary
): ClimateReading | null {
  if (!summary || !summary.connected) {
    return null;
  }

  const primarySensor =
    summary.sensors?.find((s) => s.online) ?? summary.sensors?.[0];
  const tempValue =
    summary.avg_temp_c ?? primarySensor?.last_temp_c ?? null;

  if (tempValue === null || !Number.isFinite(tempValue)) {
    return null;
  }

  return {
    id: primarySensor?.id,
    zone,
    temperature_c: Number(tempValue),
    humidity_pct:
      primarySensor?.last_humidity !== null &&
      primarySensor?.last_humidity !== undefined
        ? Number(primarySensor.last_humidity)
        : null,
    recorded_at: primarySensor?.last_seen_at ?? "",
    sensor_name: primarySensor?.name,
    online: primarySensor?.online ?? summary.connected,
    alert_active:
      primarySensor?.alert_active ?? (summary.alert_count ?? 0) > 0,
  };
}

function buildEventsQuery(filters?: EventFilters, page = 1): Record<string, string | number> {
  const query: Record<string, string | number> = {
    page,
    per_page: 500,
  };
  if (!filters) {
    return query;
  }
  if (filters.kind) {
    query.kind = filters.kind;
  }
  if (filters.model) {
    query.variety = filters.model;
  }
  if (filters.payment) {
    query.payment = filters.payment;
  }
  if (filters.fromDay) {
    query.from = filters.fromDay;
  }
  if (filters.toDay) {
    query.to = filters.toDay;
  }
  if (filters.query?.trim()) {
    query.q = filters.query.trim();
  }
  return query;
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
      const allItems: FarmEvent[] = [];
      let page = 1;
      let totalPages = 1;

      do {
        const res = await client.send<{
          items?: Record<string, unknown>[];
          total_pages?: number;
        }>("/api/farm/events", {
          method: "GET",
          query: buildEventsQuery(filters, page),
        });
        const items = res.items ?? [];
        for (const item of items) {
          allItems.push(mapEventRecord(item));
        }
        totalPages = res.total_pages ?? 1;
        page += 1;
      } while (page <= totalPages);

      return allItems;
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در دریافت لیست عملیات.");
    }
  },

  async listCultivars(): Promise<string[]> {
    const client = pb();
    try {
      const res = await client.send<{
        items?: { name?: string }[];
      }>("/api/farm/varieties", {
        method: "GET",
        query: { active: "true" },
      });
      const names = (res.items ?? [])
        .map((r) => String(r.name ?? "").trim())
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
        note: input.note?.trim() ?? "",
      };

      if (input.batch !== null && input.batch !== undefined && input.batch !== "") {
        if (typeof input.batch === "number") {
          payload.batch = input.batch;
        } else {
          const trimmedBatch = String(input.batch).trim();
          if (/^\d+$/.test(trimmedBatch)) {
            payload.batch = Number(trimmedBatch);
          } else {
            payload.source_event_id = trimmedBatch;
          }
        }
      }

      if (input.kind === "sale") {
        payload.customer = input.customer?.trim() ?? "";
        payload.customer_type = input.customer_type ?? null;
        payload.seller = input.seller?.trim() ?? "";
        if (input.seller_user_id) {
          payload.seller_user_id = input.seller_user_id;
        }
        payload.payment = input.payment ?? null;
        payload.price = input.price ?? null;
        if (input.payment === "credit") {
          payload.cheque = input.cheque ?? null;
          payload.due_day = input.due_day ?? null;
        }
      }

      const created = await client.send<Record<string, unknown>>(
        "/api/farm/events",
        {
          method: "POST",
          body: payload,
        }
      );
      return mapEventRecord(created);
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در ثبت عملیات.");
    }
  },

  async settleSale(eventId: string, settleDay: string): Promise<FarmEvent> {
    try {
      const updated = await pb().send<Record<string, unknown>>(
        `/api/farm/sales/${encodeURIComponent(eventId)}/settle`,
        {
          method: "POST",
          body: { day: settleDay },
        }
      );
      return mapEventRecord(updated);
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در ثبت تسویه فاکتور.");
    }
  },

  async withdrawCommission(
    eventId: string,
    withdrawDay: string
  ): Promise<FarmEvent> {
    try {
      const updated = await pb().send<Record<string, unknown>>(
        `/api/farm/sales/${encodeURIComponent(eventId)}/withdraw`,
        {
          method: "POST",
          body: { day: withdrawDay },
        }
      );
      return mapEventRecord(updated);
    } catch (error) {
      throw translatePocketBaseError(error, "خطا در ثبت برداشت پورسانت.");
    }
  },

  async getClimateReadings(): Promise<ClimateReading[]> {
    try {
      const res = await pb().send<BackendClimateStatusResponse>(
        "/api/climate/status",
        { method: "GET" }
      );
      const readings: ClimateReading[] = [];
      const cold = mapZoneSummaryToReading("cold_storage", res.cold_storage);
      if (cold) {
        readings.push(cold);
      }
      const greenhouse = mapZoneSummaryToReading("greenhouse", res.greenhouse);
      if (greenhouse) {
        readings.push(greenhouse);
      }
      return readings;
    } catch (error) {
      if (error instanceof ClientResponseError && error.status === 401) {
        handleUnauthorized();
      }
      return [];
    }
  },

  subscribeToClimateUpdates(onUpdate: () => void): () => void {
    if (typeof window === "undefined") {
      return () => {};
    }
    const client = pb();
    if (!client.authStore.isValid) {
      return () => {};
    }

    let disposed = false;
    let unsubscribeFn: (() => Promise<void> | void) | null = null;

    client
      .collection("climate_sensors")
      .subscribe("*", () => {
        if (!disposed) {
          onUpdate();
        }
      })
      .then((unsub) => {
        if (disposed) {
          void Promise.resolve(unsub()).catch(() => {});
          return;
        }
        unsubscribeFn = unsub;
      })
      .catch(() => {
        // Realtime SSE may be unavailable if sensors/rules are not ready; 60s polling remains active.
      });

    return () => {
      disposed = true;
      if (unsubscribeFn) {
        const fn = unsubscribeFn;
        unsubscribeFn = null;
        void Promise.resolve(fn()).catch(() => {});
      }
    };
  },
};
