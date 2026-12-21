"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboard, getStaffLeaderboard } from "@/services/apiService";
import type {
  DashboardParams,
  DashboardResponse,
  StaffLeaderboardResponse,
} from "@/types/dashboard";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  filtered: (params: DashboardParams) => [...dashboardKeys.all, params] as const,
  staffLeaderboard: (date?: string) =>
    [...dashboardKeys.all, "staff-leaderboard", date] as const,
};

export function useDashboard(params: DashboardParams = {}) {
  return useQuery<DashboardResponse>({
    queryKey: dashboardKeys.filtered(params),
    queryFn: () => getDashboard(params),
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useStaffLeaderboard(date?: string) {
  return useQuery<StaffLeaderboardResponse>({
    queryKey: dashboardKeys.staffLeaderboard(date),
    queryFn: () => getStaffLeaderboard(date ? { date } : undefined),
    staleTime: 0,
    refetchOnMount: "always",
  });
}
