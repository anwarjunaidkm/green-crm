"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCustomerList,
  updateCustomer,
  viewCustomer,
} from "@/services/apiService";
import type {
  CustomerListParams,
  CustomerListResponse,
  UpdateCustomerPayload,
  ViewCustomerData,
} from "@/types/customer";

export const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  list: (params: CustomerListParams) =>
    [...customerKeys.lists(), params] as const,
  view: (id: string | number) =>
    [...customerKeys.all, "view", id.toString()] as const,
};

export function useCustomerList(params: CustomerListParams) {
  return useQuery<CustomerListResponse>({
    queryKey: customerKeys.list(params),
    queryFn: () => getCustomerList(params),
    placeholderData: (previousData) => previousData,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useViewCustomer(id: string | number) {
  return useQuery<ViewCustomerData>({
    queryKey: customerKeys.view(id),
    queryFn: () => viewCustomer(id),
    enabled: !!id,
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCustomerPayload) => updateCustomer(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: customerKeys.view(variables.id),
        });
      }
    },
  });
}
