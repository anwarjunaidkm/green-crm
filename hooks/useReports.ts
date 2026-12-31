"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getEmployeePerformanceList,
  getEmployeePerformanceView,
} from "@/services/apiService";
import type {
  EmployeePerformanceListParams,
  EmployeePerformanceListResponse,
  EmployeePerformanceViewParams,
  EmployeePerformanceViewResponse,
} from "@/types/report";

export const reportKeys = {
  all: ["reports"] as const,
  employeeList: (params: EmployeePerformanceListParams) =>
    [...reportKeys.all, "employee-performance", "list", params] as const,
  employeeView: (id: string | number, params: EmployeePerformanceViewParams) =>
    [...reportKeys.all, "employee-performance", "view", String(id), params] as const,
};

export function useEmployeePerformanceList(
  params: EmployeePerformanceListParams = {},
) {
  return useQuery<EmployeePerformanceListResponse>({
    queryKey: reportKeys.employeeList(params),
    queryFn: () => getEmployeePerformanceList(params),
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useEmployeePerformanceView(
  id: string | number,
  params: EmployeePerformanceViewParams = {},
) {
  return useQuery<EmployeePerformanceViewResponse>({
    queryKey: reportKeys.employeeView(id, params),
    queryFn: () => getEmployeePerformanceView(id, params),
    enabled: !!id,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
