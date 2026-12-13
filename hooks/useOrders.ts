"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOrder,
  getOrderFilters,
  getOrderList,
} from "@/services/apiService";
import type {
  CreateOrderPayload,
  OrderFiltersData,
  OrderListParams,
  OrderListResponse,
} from "@/types/order";

export const orderKeys = {
  all: ["orders"] as const,
  filters: ["order-filters"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params: OrderListParams) => [...orderKeys.lists(), params] as const,
};

export function useOrderFilters() {
  return useQuery<OrderFiltersData>({
    queryKey: orderKeys.filters,
    queryFn: getOrderFilters,
    staleTime: 5 * 60 * 1000,
  });
}

export function useOrderList(params: OrderListParams) {
  return useQuery<OrderListResponse>({
    queryKey: orderKeys.list(params),
    queryFn: () => getOrderList(params),
    placeholderData: (previousData) => previousData,
    staleTime: 60 * 1000,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
