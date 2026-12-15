import type {
  ClimateReading,
  CreateEventInput,
  EventKind,
  FarmEvent,
  PaymentType,
  UserProfile,
  UserRole,
} from "@/lib/domain/types";

export interface EventFilters {
  kind?: EventKind;
  model?: string;
  payment?: PaymentType;
  fromDay?: string;
  toDay?: string;
  query?: string;
}

export interface FarmApiAdapter {
  login(email: string, password: string): Promise<UserProfile>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<UserProfile | null>;
  listEvents(filters?: EventFilters): Promise<FarmEvent[]>;
  listCultivars(): Promise<string[]>;
  createEvent(input: CreateEventInput): Promise<FarmEvent>;
  settleSale(eventId: string, settleDay: string): Promise<FarmEvent>;
  withdrawCommission(eventId: string, withdrawDay: string): Promise<FarmEvent>;
  getClimateReadings(): Promise<ClimateReading[]>;
  subscribeToClimateUpdates?(onUpdate: () => void): () => void;
  switchRole?(role: UserRole): Promise<UserProfile>;
}
