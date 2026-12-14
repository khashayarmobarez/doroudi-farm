import type { EventKind, UserRole } from "@/lib/domain/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  manager: "مدیر",
  cold_storage: "مسئول سردخانه",
  greenhouse: "مسئول گلخانه",
  distribution: "مسئول توزیع",
  sales: "فروشنده",
};

interface RolePermissionConfig {
  routes: readonly string[];
  operations: readonly EventKind[];
  settleInvoice: boolean;
  withdrawCommission: boolean;
  exportReports: boolean;
}

const ROLE_PERMISSIONS: Record<UserRole, RolePermissionConfig> = {
  manager: {
    routes: [
      "/",
      "/cold-storage",
      "/greenhouse",
      "/distribution",
      "/sales",
      "/reports",
    ],
    operations: [
      "receive",
      "transfer",
      "plant",
      "harvest",
      "dispatch",
      "sale",
    ],
    settleInvoice: true,
    withdrawCommission: true,
    exportReports: true,
  },
  cold_storage: {
    routes: ["/", "/cold-storage"],
    operations: ["receive", "transfer"],
    settleInvoice: false,
    withdrawCommission: false,
    exportReports: false,
  },
  greenhouse: {
    routes: ["/", "/greenhouse"],
    operations: ["plant", "harvest"],
    settleInvoice: false,
    withdrawCommission: false,
    exportReports: false,
  },
  distribution: {
    routes: ["/", "/distribution"],
    operations: ["dispatch"],
    settleInvoice: false,
    withdrawCommission: false,
    exportReports: false,
  },
  sales: {
    routes: ["/", "/sales", "/reports"],
    operations: ["sale"],
    settleInvoice: true,
    withdrawCommission: false,
    exportReports: true,
  },
};

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
}

export function canAccessRoute(
  role: UserRole | null | undefined,
  path: string
): boolean {
  const normalized = normalizePath(path);
  if (normalized === "/login") {
    return true;
  }
  if (!role) {
    return false;
  }
  const config = ROLE_PERMISSIONS[role];
  if (!config) {
    return false;
  }

  return config.routes.some((allowed) => {
    if (allowed === "/") {
      return normalized === "/";
    }
    return normalized === allowed || normalized.startsWith(`${allowed}/`);
  });
}

export function getAllowedOperations(
  role: UserRole | null | undefined
): EventKind[] {
  if (!role) {
    return [];
  }
  return [...(ROLE_PERMISSIONS[role]?.operations ?? [])];
}

export function canPerformOperation(
  role: UserRole | null | undefined,
  kind: EventKind
): boolean {
  return getAllowedOperations(role).includes(kind);
}

export function canSettleInvoice(role: UserRole | null | undefined): boolean {
  if (!role) {
    return false;
  }
  return ROLE_PERMISSIONS[role]?.settleInvoice ?? false;
}

export function canWithdrawCommission(
  role: UserRole | null | undefined
): boolean {
  if (!role) {
    return false;
  }
  return ROLE_PERMISSIONS[role]?.withdrawCommission ?? false;
}

export function canExportReports(role: UserRole | null | undefined): boolean {
  if (!role) {
    return false;
  }
  return ROLE_PERMISSIONS[role]?.exportReports ?? false;
}
