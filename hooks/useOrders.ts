"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOrder,
  deleteOrder,
  getOrderFilters,
  getOrderList,
  updateOrder,
  updateOrderStatus,
  viewOrder,
} from "@/services/apiService";
import type {
  CreateOrderPayload,
  OrderFiltersData,
  OrderListParams,
  OrderListResponse,
  UpdateOrderPayload,
  UpdateOrderStatusPayload,
  ViewOrderData,
} from "@/types/order";

export const orderKeys = {
  all: ["orders"] as const,
  filters: ["order-filters"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params: OrderListParams) => [...orderKeys.lists(), params] as const,
  view: (id: string | number) =>
    [...orderKeys.all, "view", id.toString()] as const,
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
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useViewOrder(id: string | number) {
  return useQuery<ViewOrderData>({
    queryKey: orderKeys.view(id),
    queryFn: () => viewOrder(id),
    enabled: !!id,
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

export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateOrderPayload) => updateOrder(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.view(variables.id),
        });
      }
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateOrderStatusPayload) =>
      updateOrderStatus(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      if (variables?.order_id) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.view(variables.order_id),
        });
      }
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => deleteOrder(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.removeQueries({ queryKey: orderKeys.view(deletedId) });
    },
  });
}
