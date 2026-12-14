"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { farmApi, type EventFilters } from "@/lib/api";
import type { CreateEventInput } from "@/lib/domain/types";

export const farmQueryKeys = {
  all: ["farm"] as const,
  events: (filters?: EventFilters) => ["farm", "events", filters ?? {}] as const,
  cultivars: () => ["farm", "cultivars"] as const,
  climate: () => ["farm", "climate"] as const,
};

export function useFarmEvents(filters?: EventFilters) {
  return useQuery({
    queryKey: farmQueryKeys.events(filters),
    queryFn: () => farmApi.listEvents(filters),
  });
}

export function useCultivars() {
  return useQuery({
    queryKey: farmQueryKeys.cultivars(),
    queryFn: () => farmApi.listCultivars(),
  });
}

export function useClimateReadings() {
  return useQuery({
    queryKey: farmQueryKeys.climate(),
    queryFn: () => farmApi.getClimateReadings(),
  });
}

export function useCreateFarmEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEventInput) => farmApi.createEvent(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: farmQueryKeys.all });
    },
  });
}

export function useSettleSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      settleDay,
    }: {
      eventId: string;
      settleDay: string;
    }) => farmApi.settleSale(eventId, settleDay),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: farmQueryKeys.all });
    },
  });
}

export function useWithdrawCommission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      withdrawDay,
    }: {
      eventId: string;
      withdrawDay: string;
    }) => farmApi.withdrawCommission(eventId, withdrawDay),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: farmQueryKeys.all });
    },
  });
}
